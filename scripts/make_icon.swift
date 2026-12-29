// Usage: swift scripts/make_icon.swift Resources/icon-source.png Resources/AppIcon.icns
// Crops the supplied squircle artwork, makes the corners transparent, fits it to Apple's
// 1024 icon grid (824 pt artwork) and writes an .icns via iconutil.
import AppKit

let args = CommandLine.arguments
guard args.count == 3, let src = NSImage(contentsOfFile: args[1]),
      let cg = src.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    FileHandle.standardError.write(Data("usage: make_icon.swift <source.png> <out.icns>\n".utf8)); exit(1)
}

// The artwork is a squircle inset ~0.6% from the canvas with a ~22% corner radius.
let inset = CGFloat(cg.width) * 0.006
let crop = CGRect(x: inset, y: inset, width: CGFloat(cg.width) - 2 * inset, height: CGFloat(cg.height) - 2 * inset)
guard let art = cg.cropping(to: crop) else { exit(1) }

func render(size: Int) -> Data {
    let space = CGColorSpace(name: CGColorSpace.sRGB)!
    let ctx = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0, space: space,
                        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.interpolationQuality = .high
    let s = CGFloat(size)
    let side = s * 824 / 1024
    let rect = CGRect(x: (s - side) / 2, y: (s - side) / 2, width: side, height: side)
    let radius = side * 0.2225
    ctx.addPath(CGPath(roundedRect: rect.insetBy(dx: 0.5, dy: 0.5), cornerWidth: radius, cornerHeight: radius, transform: nil))
    ctx.clip()
    ctx.draw(art, in: rect)
    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    return rep.representation(using: .png, properties: [:])!
}

let tmp = NSTemporaryDirectory() + "AppIcon.iconset"
try? FileManager.default.removeItem(atPath: tmp)
try FileManager.default.createDirectory(atPath: tmp, withIntermediateDirectories: true)
for base in [16, 32, 128, 256, 512] {
    try render(size: base).write(to: URL(fileURLWithPath: "\(tmp)/icon_\(base)x\(base).png"))
    try render(size: base * 2).write(to: URL(fileURLWithPath: "\(tmp)/icon_\(base)x\(base)@2x.png"))
}
let p = Process()
p.executableURL = URL(fileURLWithPath: "/usr/bin/iconutil")
p.arguments = ["-c", "icns", tmp, "-o", args[2]]
try p.run(); p.waitUntilExit()
exit(p.terminationStatus)
