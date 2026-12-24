import Foundation

public struct NormalizedPoint: Sendable, Hashable {
    public let x: Double
    public let y: Double

    public init(x: Double, y: Double) {
        self.x = x
        self.y = y
    }
}

public enum SVGPathCommand: Sendable, Hashable {
    case moveTo(NormalizedPoint)
    case lineTo(NormalizedPoint)
    case cubicTo(control1: NormalizedPoint, control2: NormalizedPoint, end: NormalizedPoint)
}

/// Pure Foundation parser for M / L / C commands inside the 0...100 x 0...100 alphabet SVG coordinate box.
public enum SVGPathParser {
    public static func parse(_ pathData: String) -> [SVGPathCommand] {
        let tokens = tokenize(pathData)
        var commands: [SVGPathCommand] = []
        var i = 0
        var activeCommand: String = ""

        func nextDouble() -> Double? {
            guard i < tokens.count, let v = Double(tokens[i]) else { return nil }
            i += 1
            return v
        }

        while i < tokens.count {
            let tok = tokens[i]
            if tok == "M" || tok == "L" || tok == "C" {
                activeCommand = tok
                i += 1
            }

            switch activeCommand {
            case "M":
                guard let x = nextDouble(), let y = nextDouble() else { break }
                commands.append(.moveTo(NormalizedPoint(x: x, y: y)))
                activeCommand = "L" // SVG spec treats subsequent pairs after M as implicit L
            case "L":
                guard let x = nextDouble(), let y = nextDouble() else { break }
                commands.append(.lineTo(NormalizedPoint(x: x, y: y)))
            case "C":
                guard let c1x = nextDouble(), let c1y = nextDouble(),
                      let c2x = nextDouble(), let c2y = nextDouble(),
                      let ex = nextDouble(), let ey = nextDouble() else { break }
                commands.append(
                    .cubicTo(
                        control1: NormalizedPoint(x: c1x, y: c1y),
                        control2: NormalizedPoint(x: c2x, y: c2y),
                        end: NormalizedPoint(x: ex, y: ey)
                    )
                )
            default:
                i += 1
            }
        }
        return commands
    }

    /// Returns evenly sampled points along the stroke guide (0...100 space) for hit-coverage scoring.
    public static func samplePoints(_ pathData: String, stepsPerSegment: Int = 12) -> [NormalizedPoint] {
        let cmds = parse(pathData)
        var samples: [NormalizedPoint] = []
        var current = NormalizedPoint(x: 0, y: 0)
        let steps = max(4, stepsPerSegment)

        for cmd in cmds {
            switch cmd {
            case let .moveTo(pt):
                current = pt
                samples.append(pt)
            case let .lineTo(end):
                for s in 1...steps {
                    let t = Double(s) / Double(steps)
                    samples.append(NormalizedPoint(
                        x: current.x + (end.x - current.x) * t,
                        y: current.y + (end.y - current.y) * t
                    ))
                }
                current = end
            case let .cubicTo(c1, c2, end):
                for s in 1...steps {
                    let t = Double(s) / Double(steps)
                    let u = 1.0 - t
                    let x = u*u*u*current.x + 3*u*u*t*c1.x + 3*u*t*t*c2.x + t*t*t*end.x
                    let y = u*u*u*current.y + 3*u*u*t*c1.y + 3*u*t*t*c2.y + t*t*t*end.y
                    samples.append(NormalizedPoint(x: x, y: y))
                }
                current = end
            }
        }
        return samples
    }

    public static func coveragePercent(
        guideSamples: [NormalizedPoint],
        userPoints: [NormalizedPoint],
        tolerance: Double = 11.5
    ) -> Int {
        guard !guideSamples.isEmpty, !userPoints.isEmpty else { return 0 }
        let tolSq = tolerance * tolerance
        var hitCount = 0
        for g in guideSamples {
            let covered = userPoints.contains { u in
                let dx = g.x - u.x
                let dy = g.y - u.y
                return dx * dx + dy * dy <= tolSq
            }
            if covered { hitCount += 1 }
        }
        return Int((Double(hitCount) / Double(guideSamples.count) * 100.0).rounded())
    }

    private static func tokenize(_ raw: String) -> [String] {
        var tokens: [String] = []
        var buf = ""
        for ch in raw {
            if ch == " " || ch == "," || ch == "\t" || ch == "\n" {
                if !buf.isEmpty { tokens.append(buf); buf.removeAll(keepingCapacity: true) }
            } else if ch == "M" || ch == "L" || ch == "C" {
                if !buf.isEmpty { tokens.append(buf); buf.removeAll(keepingCapacity: true) }
                tokens.append(String(ch))
            } else {
                buf.append(ch)
            }
        }
        if !buf.isEmpty { tokens.append(buf) }
        return tokens
    }
}
