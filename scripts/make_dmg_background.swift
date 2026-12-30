// Usage: swift scripts/make_dmg_background.swift Resources/dmg-background.tiff
// Draws the DMG install window (1x + 2x in one HiDPI TIFF). Icon positions must match
// scripts/dmg_settings.py: Blurt at (165, 215), Applications at (495, 215), 128 pt icons.
import AppKit

guard CommandLine.arguments.count == 2 else {
    FileHandle.standardError.write(Data("usage: make_dmg_background.swift <out.tiff>\n".utf8)); exit(1)
}
let size = CGSize(width: 660, height: 440)       // what the window shows
let canvas = CGSize(width: 2000, height: 1300)   // Finder leaves white around the picture in bigger windows
let app = CGPoint(x: 165, y: 215), folder = CGPoint(x: 495, y: 215)

func rgb(_ hex: UInt32, _ a: CGFloat = 1) -> NSColor {
    NSColor(srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: a)
}
let emerald: UInt32 = 0x10B981

func glow(_ c: CGPoint, _ r: CGFloat, _ color: NSColor) {
    NSGradient(starting: color, ending: color.withAlphaComponent(0))!
        .draw(fromCenter: c, radius: 0, toCenter: c, radius: r, options: [])
}

func rounded(_ r: CGRect, _ radius: CGFloat) -> NSBezierPath { NSBezierPath(roundedRect: r, xRadius: radius, yRadius: radius) }

func text(_ s: String, y: CGFloat, font: NSFont, color: NSColor, kern: CGFloat = 0, accent: String? = nil) {
    let a = NSMutableAttributedString(string: s, attributes: [.font: font, .foregroundColor: color, .kern: kern])
    if let accent { a.addAttribute(.foregroundColor, value: rgb(emerald), range: (s as NSString).range(of: accent)) }
    a.draw(at: CGPoint(x: (size.width - a.size().width) / 2, y: y))
}

func withShadow(_ color: NSColor, _ blur: CGFloat, scale: CGFloat, _ body: () -> Void) {
    NSGraphicsContext.saveGraphicsState()
    let s = NSShadow(); s.shadowColor = color; s.shadowBlurRadius = blur * scale; s.shadowOffset = .zero; s.set()
    body()
    NSGraphicsContext.restoreGraphicsState()
}

func draw(scale: CGFloat) {
    rgb(0x0A0C10).setFill(); NSBezierPath(rect: CGRect(origin: .zero, size: canvas)).fill()

    // Fine dot grid, as on the website.
    rgb(0xFFFFFF, 0.035).setFill()
    for x in stride(from: CGFloat(15), to: canvas.width, by: 22) {
        for y in stride(from: CGFloat(11), to: canvas.height, by: 22) {
            NSBezierPath(ovalIn: CGRect(x: x, y: y, width: 1.2, height: 1.2)).fill()
        }
    }
    glow(app, 190, rgb(emerald, 0.16))
    glow(folder, 190, rgb(emerald, 0.20))

    let title = NSFont.systemFont(ofSize: 30, weight: .bold)
    let rounded30 = title.fontDescriptor.withDesign(.rounded).flatMap { NSFont(descriptor: $0, size: 30) } ?? title
    text("Drag. Drop. Blurt it out.", y: 38, font: rounded30, color: rgb(0xF8FAFC), kern: -0.5, accent: "Blurt it out.")
    text("Drop Blurt into Applications to install it", y: 80, font: .systemFont(ofSize: 13.5), color: rgb(0x94A3B8))

    // Applications sits in an empty key slot, lit from inside.
    let slot = CGRect(x: folder.x - 80, y: folder.y - 74, width: 160, height: 142)
    withShadow(rgb(emerald, 0.55), 18, scale: scale) { rgb(0x0A0C10).setFill(); rounded(slot, 30).fill() }
    NSGradient(starting: rgb(0x07080A), ending: rgb(0x0D2A20))!.draw(in: rounded(slot, 30), angle: 90)
    let rim = rounded(slot.insetBy(dx: 0.75, dy: 0.75), 29.5); rim.lineWidth = 1.5
    rim.setLineDash([7, 6], count: 2, phase: 0); rgb(emerald, 0.75).setStroke(); rim.stroke()

    // Your voice: a waveform that leaves the key and settles into an arrow.
    let heights: [CGFloat] = [12, 26, 44, 60, 40, 52, 30, 18, 10]
    let x0: CGFloat = 256, step: CGFloat = 11
    withShadow(rgb(emerald, 0.8), 9, scale: scale) {
        for (i, h) in heights.enumerated() {
            rgb(0x34D399, 0.45 + 0.55 * CGFloat(i) / CGFloat(heights.count - 1)).setFill()
            rounded(CGRect(x: x0 + CGFloat(i) * step, y: app.y - h / 2, width: 5, height: h), 2.5).fill()
        }
        let start = x0 + CGFloat(heights.count) * step, tip: CGFloat = 401
        let p = NSBezierPath(); p.lineWidth = 5; p.lineCapStyle = .round; p.lineJoinStyle = .round
        p.move(to: CGPoint(x: start + 2, y: app.y)); p.line(to: CGPoint(x: tip, y: app.y))
        p.move(to: CGPoint(x: tip - 14, y: app.y - 14)); p.line(to: CGPoint(x: tip, y: app.y)); p.line(to: CGPoint(x: tip - 14, y: app.y + 14))
        rgb(0x34D399).setStroke(); p.stroke()
    }

    // Finder draws the names in black or white depending on the Mac's appearance, so they sit
    // on mid-tone plates that keep both readable.
    for (c, w) in [(app, CGFloat(64)), (folder, CGFloat(104))] {
        rgb(0x4C8C75).setFill()
        rounded(CGRect(x: c.x - w / 2, y: c.y + 73, width: w, height: 22), 11).fill()
    }

    let note = CGRect(x: 80, y: 354, width: 500, height: 38)
    rgb(0xFFFFFF, 0.04).setFill(); rounded(note, 12).fill()
    rgb(0xFFFFFF, 0.09).setStroke(); let nb = rounded(note.insetBy(dx: 0.5, dy: 0.5), 11.5); nb.lineWidth = 1; nb.stroke()
    text("First launch blocked?  System Settings → Privacy & Security → Open Anyway", y: 365,
         font: .systemFont(ofSize: 12), color: rgb(0xA9B6C8), accent: "Open Anyway")
}

func image(scale: CGFloat) throws -> URL {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(canvas.width * scale), pixelsHigh: Int(canvas.height * scale),
                               bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                               colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
        .retagging(with: .sRGB)!
    let cg = NSGraphicsContext(bitmapImageRep: rep)!.cgContext
    cg.translateBy(x: 0, y: canvas.height * scale); cg.scaleBy(x: scale, y: -scale)   // top-left origin, like Finder
    NSGraphicsContext.current = NSGraphicsContext(cgContext: cg, flipped: true)
    draw(scale: scale)
    rep.size = canvas
    let url = FileManager.default.temporaryDirectory.appendingPathComponent("dmg-background@\(Int(scale))x.tiff")
    try rep.representation(using: .tiff, properties: [.compressionMethod: NSBitmapImageRep.TIFFCompression.lzw.rawValue])!.write(to: url)
    return url
}

let p = Process()
p.executableURL = URL(fileURLWithPath: "/usr/bin/tiffutil")
p.arguments = ["-cathidpicheck", try image(scale: 1).path, try image(scale: 2).path, "-out", CommandLine.arguments[1]]
try p.run(); p.waitUntilExit()
exit(p.terminationStatus)
