// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "Blurt",
    platforms: [.macOS(.v14)],
    products: [
        .executable(name: "Blurt", targets: ["Blurt"]),
        .library(name: "BlurtCore", targets: ["BlurtCore"]),
    ],
    targets: [
        // Pure, UI-free logic (prompts, usage tracking, hotkey state machine, WAV, multipart).
        .target(name: "BlurtCore"),
        // The menu-bar app.
        .executableTarget(name: "Blurt", dependencies: ["BlurtCore"]),
        .testTarget(name: "BlurtCoreTests", dependencies: ["BlurtCore"]),
    ]
)
