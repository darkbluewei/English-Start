// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "EnglishPlanetKit",
    defaultLocalization: "zh-Hans",
    platforms: [
        .macOS(.v14)
    ],
    products: [
        .library(name: "DomainCore", targets: ["DomainCore"]),
        .library(name: "PersistenceKit", targets: ["PersistenceKit"]),
        .library(name: "NetworkKit", targets: ["NetworkKit"]),
        .library(name: "AudioSpeechKit", targets: ["AudioSpeechKit"]),
        .library(name: "EnglishPlanetUI", targets: ["EnglishPlanetUI"]),
    ],
    targets: [
        .target(
            name: "DomainCore",
            resources: [
                .copy("Resources/Curriculum")
            ],
            swiftSettings: [
                .swiftLanguageMode(.v6)
            ]
        ),
        .target(
            name: "PersistenceKit",
            dependencies: ["DomainCore"],
            swiftSettings: [
                .swiftLanguageMode(.v6)
            ]
        ),
        .target(
            name: "NetworkKit",
            dependencies: ["DomainCore"],
            swiftSettings: [
                .swiftLanguageMode(.v6)
            ]
        ),
        .target(
            name: "AudioSpeechKit",
            dependencies: ["DomainCore"],
            swiftSettings: [
                .swiftLanguageMode(.v6)
            ]
        ),
        .target(
            name: "EnglishPlanetUI",
            dependencies: [
                "DomainCore",
                "PersistenceKit",
                "NetworkKit",
                "AudioSpeechKit",
            ],
            swiftSettings: [
                .swiftLanguageMode(.v6)
            ]
        ),
        .testTarget(
            name: "DomainCoreTests",
            dependencies: [
                "DomainCore",
                "PersistenceKit",
                "NetworkKit",
            ],
            swiftSettings: [
                .swiftLanguageMode(.v6)
            ]
        ),
    ]
)
