import AVFoundation
import CoreAudio
import BlurtCore

struct AudioInputDevice: Identifiable, Hashable {
    let id: AudioDeviceID
    let uid: String
    let name: String
}

enum AudioDevices {
    static func inputDevices() -> [AudioInputDevice] {
        var addr = AudioObjectPropertyAddress(mSelector: kAudioHardwarePropertyDevices,
                                              mScope: kAudioObjectPropertyScopeGlobal,
                                              mElement: kAudioObjectPropertyElementMain)
        var size: UInt32 = 0
        guard AudioObjectGetPropertyDataSize(AudioObjectID(kAudioObjectSystemObject), &addr, 0, nil, &size) == noErr else { return [] }
        var ids = [AudioDeviceID](repeating: 0, count: Int(size) / MemoryLayout<AudioDeviceID>.size)
        guard AudioObjectGetPropertyData(AudioObjectID(kAudioObjectSystemObject), &addr, 0, nil, &size, &ids) == noErr else { return [] }
        return ids.compactMap { id in
            guard inputChannelCount(id) > 0,
                  let uid = stringProperty(id, kAudioDevicePropertyDeviceUID),
                  let name = stringProperty(id, kAudioDevicePropertyDeviceNameCFString) else { return nil }
            return AudioInputDevice(id: id, uid: uid, name: name)
        }
    }

    static func deviceID(forUID uid: String) -> AudioDeviceID? {
        inputDevices().first { $0.uid == uid }?.id
    }

    private static func inputChannelCount(_ id: AudioDeviceID) -> Int {
        var addr = AudioObjectPropertyAddress(mSelector: kAudioDevicePropertyStreamConfiguration,
                                              mScope: kAudioDevicePropertyScopeInput,
                                              mElement: kAudioObjectPropertyElementMain)
        var size: UInt32 = 0
        guard AudioObjectGetPropertyDataSize(id, &addr, 0, nil, &size) == noErr, size > 0 else { return 0 }
        let raw = UnsafeMutableRawPointer.allocate(byteCount: Int(size), alignment: MemoryLayout<AudioBufferList>.alignment)
        defer { raw.deallocate() }
        guard AudioObjectGetPropertyData(id, &addr, 0, nil, &size, raw) == noErr else { return 0 }
        let list = UnsafeMutableAudioBufferListPointer(raw.assumingMemoryBound(to: AudioBufferList.self))
        return list.reduce(0) { $0 + Int($1.mNumberChannels) }
    }

    private static func stringProperty(_ id: AudioDeviceID, _ selector: AudioObjectPropertySelector) -> String? {
        var addr = AudioObjectPropertyAddress(mSelector: selector,
                                              mScope: kAudioObjectPropertyScopeGlobal,
                                              mElement: kAudioObjectPropertyElementMain)
        var ref: Unmanaged<CFString>?
        var size = UInt32(MemoryLayout<Unmanaged<CFString>?>.size)
        guard AudioObjectGetPropertyData(id, &addr, 0, nil, &size, &ref) == noErr, let ref else { return nil }
        return ref.takeRetainedValue() as String
    }
}

struct RecordingResult {
    let wav: Data
    let duration: TimeInterval
    let peakLevel: Float
}

enum RecorderError: LocalizedError {
    case noInput
    var errorDescription: String? { "No microphone input available." }
}

/// Captures the microphone with AVAudioEngine, converts to 16 kHz mono Int16 in memory,
/// and reports a normalized 0...1 level for the waveform.
final class AudioRecorder: @unchecked Sendable {
    static let sampleRate: Double = 16_000

    var onLevel: ((Float) -> Void)?

    private var engine: AVAudioEngine?
    private let lock = NSLock()
    private var samples: [Int16] = []
    private var peak: Float = 0

    var isRunning: Bool { engine != nil }

    func start(deviceUID: String?) throws {
        stopEngine()
        lock.lock(); samples.removeAll(keepingCapacity: true); peak = 0; lock.unlock()

        let engine = AVAudioEngine()
        let input = engine.inputNode

        if let uid = deviceUID, !uid.isEmpty, var devID = AudioDevices.deviceID(forUID: uid), let au = input.audioUnit {
            AudioUnitSetProperty(au, kAudioOutputUnitProperty_CurrentDevice, kAudioUnitScope_Global, 0,
                                 &devID, UInt32(MemoryLayout<AudioDeviceID>.size))
        }

        let inFormat = input.outputFormat(forBus: 0)
        guard inFormat.sampleRate > 0, inFormat.channelCount > 0,
              let outFormat = AVAudioFormat(commonFormat: .pcmFormatFloat32, sampleRate: Self.sampleRate, channels: 1, interleaved: false),
              let converter = AVAudioConverter(from: inFormat, to: outFormat) else { throw RecorderError.noInput }

        input.installTap(onBus: 0, bufferSize: 2048, format: inFormat) { [weak self] buffer, _ in
            self?.process(buffer, converter: converter, outFormat: outFormat)
        }
        engine.prepare()
        do { try engine.start() } catch {
            input.removeTap(onBus: 0)
            throw error
        }
        self.engine = engine
    }

    func stop() -> RecordingResult {
        stopEngine()
        lock.lock()
        let s = samples
        let p = peak
        samples = []
        lock.unlock()
        return RecordingResult(wav: WAVEncoder.encode(samples: s, sampleRate: Int(Self.sampleRate)),
                               duration: Double(s.count) / Self.sampleRate,
                               peakLevel: p)
    }

    func cancel() {
        stopEngine()
        lock.lock(); samples = []; lock.unlock()
    }

    private func stopEngine() {
        guard let engine else { return }
        engine.inputNode.removeTap(onBus: 0)
        engine.stop()
        self.engine = nil
    }

    private func process(_ buffer: AVAudioPCMBuffer, converter: AVAudioConverter, outFormat: AVAudioFormat) {
        let ratio = outFormat.sampleRate / buffer.format.sampleRate
        let capacity = AVAudioFrameCount(Double(buffer.frameLength) * ratio) + 32
        guard let out = AVAudioPCMBuffer(pcmFormat: outFormat, frameCapacity: capacity) else { return }
        var consumed = false
        var error: NSError?
        converter.convert(to: out, error: &error) { _, status in
            if consumed { status.pointee = .noDataNow; return nil }
            consumed = true
            status.pointee = .haveData
            return buffer
        }
        guard error == nil, let ch = out.floatChannelData?[0], out.frameLength > 0 else { return }
        let n = Int(out.frameLength)

        var sumSquares: Float = 0
        var ints = [Int16](repeating: 0, count: n)
        for i in 0..<n {
            let v = max(-1, min(1, ch[i]))
            sumSquares += v * v
            ints[i] = Int16(v * 32767)
        }
        let rms = (sumSquares / Float(n)).squareRoot()
        let db = 20 * log10(max(rms, 1e-6))
        let level = pow(max(0, min(1, (db + 62) / 40)), 0.9)   // -62 dB..-22 dB -> 0..1

        lock.lock()
        samples.append(contentsOf: ints)
        if level > peak { peak = level }
        lock.unlock()
        onLevel?(level)
    }
}
