import Foundation

public enum WAVEncoder {
    /// Encode mono 16-bit PCM samples as a RIFF/WAVE file.
    public static func encode(samples: [Int16], sampleRate: Int = 16_000) -> Data {
        let dataSize = samples.count * 2
        var d = Data(capacity: 44 + dataSize)
        func u32(_ v: UInt32) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 4)) }
        func u16(_ v: UInt16) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 2)) }
        d.append(contentsOf: Array("RIFF".utf8)); u32(UInt32(36 + dataSize))
        d.append(contentsOf: Array("WAVE".utf8))
        d.append(contentsOf: Array("fmt ".utf8)); u32(16)
        u16(1)                              // PCM
        u16(1)                              // mono
        u32(UInt32(sampleRate))
        u32(UInt32(sampleRate * 2))         // byte rate
        u16(2)                              // block align
        u16(16)                             // bits per sample
        d.append(contentsOf: Array("data".utf8)); u32(UInt32(dataSize))
        samples.withUnsafeBufferPointer { buf in
            for s in buf {
                var x = s.littleEndian
                d.append(Data(bytes: &x, count: 2))
            }
        }
        return d
    }
}
