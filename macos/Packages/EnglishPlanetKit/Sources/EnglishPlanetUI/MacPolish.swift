import AppKit
import AudioSpeechKit
import SwiftUI

@MainActor
public enum MacSoundFeedback {
    public static weak var active: SoundEffectsEngine?

    public static func hover() {
        active?.play(.hover)
    }

    public static func click() {
        active?.play(.tap)
    }
}

// MARK: - Leak-Safe macOS Pointing Hand Cursor

private struct HandCursorModifier: ViewModifier {
    @State private var isPushed: Bool = false

    @ViewBuilder
    func body(content: Content) -> some View {
        if #available(macOS 15.0, *) {
            content.pointerStyle(.link)
        } else {
            content
                .onHover { hovering in
                    if hovering && !isPushed {
                        NSCursor.pointingHand.push()
                        isPushed = true
                    } else if !hovering && isPushed {
                        NSCursor.pop()
                        isPushed = false
                    }
                }
                .onDisappear {
                    if isPushed {
                        NSCursor.pop()
                        isPushed = false
                    }
                }
        }
    }
}

public extension View {
    /// Displays the native macOS pointing-hand cursor while hovering an interactive element.
    func handCursor() -> some View {
        modifier(HandCursorModifier())
    }
}

private struct InteractiveListRowModifier: ViewModifier {
    let isSelected: Bool
    let tint: Color
    let cornerRadius: CGFloat
    @State private var isHovered: Bool = false

    func body(content: Content) -> some View {
        let baseFill: Color = isHovered ? tint.opacity(0.155) : tint.opacity(0.068)
        let strokeColor: Color = isSelected
            ? Color.white.opacity(0.28)
            : (isHovered ? tint.opacity(0.42) : tint.opacity(0.14))

        content
            .padding(.horizontal, 10)
            .padding(.vertical, 8)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(
                Group {
                    if isSelected {
                        RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                            .fill(
                                LinearGradient(
                                    colors: [tint, tint.opacity(0.84)],
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            )
                    } else {
                        RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                            .fill(baseFill)
                    }
                }
            )
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(strokeColor, lineWidth: isSelected ? 1.1 : 1)
                    .allowsHitTesting(false)
            )
            .shadow(
                color: isSelected ? tint.opacity(0.28) : Color.clear,
                radius: 8, x: 0, y: 3
            )
            .offset(x: isHovered && !isSelected ? 3 : 0)
            .contentShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .animation(.spring(response: 0.2, dampingFraction: 0.8), value: isHovered)
            .onHover { hovering in
                if hovering && !isHovered {
                    MacSoundFeedback.hover()
                }
                isHovered = hovering
            }
            .handCursor()
    }
}

public extension View {
    /// Gives secondary menu and list rows harmonious tinted saturation, responsive macOS hover lift, hover tick, and pointing-hand cursor.
    func interactiveListRow(isSelected: Bool, tint: Color = .accentColor, cornerRadius: CGFloat = 12) -> some View {
        modifier(InteractiveListRowModifier(isSelected: isSelected, tint: tint, cornerRadius: cornerRadius))
    }
}

/// Translucent frosted word/chip button that replaces stark opaque white macOS `.bordered` controls over glass backdrops.
public struct FrostedChipButtonStyle: ButtonStyle {
    var tint: Color = .orange
    var cornerRadius: CGFloat = 12

    public init(tint: Color = .orange, cornerRadius: CGFloat = 12) {
        self.tint = tint
        self.cornerRadius = cornerRadius
    }

    public func makeBody(configuration: Configuration) -> some View {
        FrostedChipButtonBody(configuration: configuration, tint: tint, cornerRadius: cornerRadius)
    }
}

private struct FrostedChipButtonBody: View {
    let configuration: ButtonStyleConfiguration
    let tint: Color
    let cornerRadius: CGFloat
    @State private var isHovered: Bool = false

    var body: some View {
        configuration.label
            .padding(.horizontal, 12)
            .padding(.vertical, 9)
            .background(
                ZStack {
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(.ultraThinMaterial)
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(tint.opacity(isHovered ? 0.16 : 0.085))
                }
            )
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(tint.opacity(isHovered ? 0.45 : 0.20), lineWidth: isHovered ? 1.3 : 1)
                    .allowsHitTesting(false)
            )
            .shadow(color: isHovered ? tint.opacity(0.16) : Color.black.opacity(0.03), radius: isHovered ? 8 : 3, y: 2)
            .scaleEffect(configuration.isPressed ? 0.96 : (isHovered ? 1.02 : 1.0))
            .animation(.spring(response: 0.2, dampingFraction: 0.72), value: isHovered)
            .animation(.spring(response: 0.12, dampingFraction: 0.75), value: configuration.isPressed)
            .onHover { hovering in
                if hovering && !isHovered {
                    MacSoundFeedback.hover()
                }
                isHovered = hovering
            }
            .onChange(of: configuration.isPressed) { _, pressed in
                if pressed {
                    MacSoundFeedback.click()
                }
            }
            .handCursor()
    }
}

// MARK: - Interactive Hover Card & Tactile Controls

private struct HoverCardModifier: ViewModifier {
    let cornerRadius: CGFloat
    let tint: Color
    let lift: CGFloat
    let scaleAmount: CGFloat
    @State private var isHovered: Bool = false

    func body(content: Content) -> some View {
        content
            .scaleEffect(isHovered ? scaleAmount : 1.0)
            .offset(y: isHovered ? -lift : 0)
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(
                        isHovered ? tint.opacity(0.55) : Color.primary.opacity(0.08),
                        lineWidth: isHovered ? 1.5 : 1
                    )
                    .allowsHitTesting(false)
            )
            .shadow(
                color: isHovered ? tint.opacity(0.20) : Color.black.opacity(0.07),
                radius: isHovered ? 18 : 8,
                x: 0,
                y: isHovered ? 10 : 4
            )
            .animation(.spring(response: 0.28, dampingFraction: 0.72), value: isHovered)
            .onHover { hovering in
                if hovering && !isHovered {
                    MacSoundFeedback.hover()
                }
                isHovered = hovering
            }
            .handCursor()
    }
}

public extension View {
    /// Adds smooth macOS spring hover elevation, accent rim glow, soft shadow, and pointing-hand cursor.
    func hoverCard(
        cornerRadius: CGFloat = 18,
        tint: Color = .accentColor,
        lift: CGFloat = 3,
        scale: CGFloat = 1.012
    ) -> some View {
        modifier(HoverCardModifier(cornerRadius: cornerRadius, tint: tint, lift: lift, scaleAmount: scale))
    }
}

public struct TactilePillButtonStyle: ButtonStyle {
    var tint: Color = .accentColor
    var prominent: Bool = false
    var large: Bool = false

    public init(tint: Color = .accentColor, prominent: Bool = false, large: Bool = false) {
        self.tint = tint
        self.prominent = prominent
        self.large = large
    }

    public func makeBody(configuration: Configuration) -> some View {
        TactilePillButtonBody(
            configuration: configuration,
            tint: tint,
            prominent: prominent,
            large: large
        )
    }
}

private struct TactilePillButtonBody: View {
    let configuration: ButtonStyleConfiguration
    let tint: Color
    let prominent: Bool
    let large: Bool
    @State private var isHovered: Bool = false

    private var labelFont: Font {
        let size: CGFloat = large ? 17 : 15.5
        return .system(size: size, weight: .semibold, design: .rounded)
    }

    private var hPadding: CGFloat { large ? 22 : 16 }
    private var vPadding: CGFloat { large ? 12 : 9 }

    private var fgColor: Color {
        if prominent { return .white }
        return isHovered ? tint : .primary
    }

    private var rimColor: Color {
        if prominent { return Color.white.opacity(0.26) }
        return isHovered ? tint.opacity(0.45) : Color.primary.opacity(0.11)
    }

    private var shadowColor: Color {
        if prominent {
            return tint.opacity(isHovered ? 0.36 : 0.22)
        }
        return Color.black.opacity(isHovered ? 0.09 : 0.03)
    }

    private var shadowRadius: CGFloat { isHovered ? 10 : 4 }
    private var shadowY: CGFloat { isHovered ? 5 : 2 }

    private var scaleValue: CGFloat {
        if configuration.isPressed { return 0.955 }
        return isHovered ? 1.028 : 1.0
    }

    @ViewBuilder
    private var pillBackground: some View {
        let shape = RoundedRectangle(cornerRadius: 12, style: .continuous)
        if prominent {
            let topColor: Color = tint.opacity(isHovered ? 0.96 : 0.90)
            let bottomColor: Color = tint.opacity(isHovered ? 1.0 : 0.78)
            shape.fill(
                LinearGradient(
                    colors: [topColor, bottomColor],
                    startPoint: .top,
                    endPoint: .bottom
                )
            )
        } else {
            let fill: Color = isHovered ? tint.opacity(0.13) : Color.primary.opacity(0.05)
            shape.fill(fill)
        }
    }

    var body: some View {
        configuration.label
            .font(labelFont)
            .padding(.horizontal, hPadding)
            .padding(.vertical, vPadding)
            .foregroundStyle(fgColor)
            .background(pillBackground)
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .strokeBorder(rimColor, lineWidth: 1)
                    .allowsHitTesting(false)
            )
            .shadow(color: shadowColor, radius: shadowRadius, x: 0, y: shadowY)
            .scaleEffect(scaleValue)
            .animation(.spring(response: 0.22, dampingFraction: 0.68), value: isHovered)
            .animation(.spring(response: 0.14, dampingFraction: 0.75), value: configuration.isPressed)
            .onHover { hovering in
                if hovering && !isHovered {
                    MacSoundFeedback.hover()
                }
                isHovered = hovering
            }
            .onChange(of: configuration.isPressed) { _, pressed in
                if pressed {
                    MacSoundFeedback.click()
                }
            }
            .handCursor()
    }
}

/// Interactive horizontal segmented tab bar that never clips text on compact macOS windows.
public struct MacSegmentedTabBar<T: Hashable & CaseIterable & RawRepresentable>: View where T.RawValue == String {
    let selection: Binding<T>
    @State private var hoveredItem: T?

    public init(selection: Binding<T>) {
        self.selection = selection
    }

    public var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 4) {
                ForEach(Array(T.allCases), id: \.self) { item in
                    let isSelected = selection.wrappedValue == item
                    let isHovered = hoveredItem == item
                    Button {
                        MacSoundFeedback.click()
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.78)) {
                            selection.wrappedValue = item
                        }
                    } label: {
                        Text(item.rawValue)
                            .font(.system(size: 15, weight: isSelected ? .semibold : .medium, design: .rounded))
                            .foregroundStyle(isSelected ? Color.white : (isHovered ? Color.primary : Color.secondary))
                            .padding(.horizontal, 14)
                            .padding(.vertical, 7)
                            .background(
                                RoundedRectangle(cornerRadius: 8, style: .continuous)
                                    .fill(
                                        isSelected
                                            ? Color.accentColor
                                            : (isHovered ? Color.primary.opacity(0.08) : Color.clear)
                                    )
                            )
                            .shadow(
                                color: isSelected ? Color.accentColor.opacity(0.28) : Color.clear,
                                radius: 5, x: 0, y: 2
                            )
                    }
                    .buttonStyle(.plain)
                    .onHover { hovering in
                        if hovering && hoveredItem != item {
                            MacSoundFeedback.hover()
                        }
                        hoveredItem = hovering ? item : (hoveredItem == item ? nil : hoveredItem)
                    }
                    .handCursor()
                }
            }
            .padding(3)
            .background(Color.primary.opacity(0.055), in: RoundedRectangle(cornerRadius: 11, style: .continuous))
        }
    }
}

// MARK: - True macOS AppKit Frosted Glass (NSVisualEffectView)

public struct FrostedGlassView: NSViewRepresentable {
    public var material: NSVisualEffectView.Material
    public var blendingMode: NSVisualEffectView.BlendingMode
    public var state: NSVisualEffectView.State

    public init(
        material: NSVisualEffectView.Material = .underWindowBackground,
        blendingMode: NSVisualEffectView.BlendingMode = .behindWindow,
        state: NSVisualEffectView.State = .active
    ) {
        self.material = material
        self.blendingMode = blendingMode
        self.state = state
    }

    public func makeNSView(context: Context) -> NSVisualEffectView {
        let view = NSVisualEffectView()
        view.material = material
        view.blendingMode = blendingMode
        view.state = state
        view.isEmphasized = true
        return view
    }

    public func updateNSView(_ nsView: NSVisualEffectView, context: Context) {
        nsView.material = material
        nsView.blendingMode = blendingMode
        nsView.state = state
    }
}

// MARK: - Ambient Soft Studio Canvas Background with Behind-Window Frosted Glass

public struct StudioBackdrop: View {
    var tint: Color = .blue
    @Environment(\.colorScheme) private var colorScheme

    public init(tint: Color = .blue) {
        self.tint = tint
    }

    public var body: some View {
        ZStack {
            // Real macOS frosted glass blurring whatever is behind the window
            FrostedGlassView(
                material: .underWindowBackground,
                blendingMode: .behindWindow,
                state: .active
            )

            LinearGradient(
                colors: colorScheme == .dark
                    ? [Color.black.opacity(0.18), tint.opacity(0.16), Color.purple.opacity(0.08)]
                    : [Color.white.opacity(0.32), tint.opacity(0.11), Color.orange.opacity(0.07)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            Circle()
                .fill(tint.opacity(colorScheme == .dark ? 0.24 : 0.18))
                .frame(width: 480, height: 480)
                .blur(radius: 95)
                .offset(x: -240, y: -180)
            Circle()
                .fill(Color.orange.opacity(colorScheme == .dark ? 0.14 : 0.13))
                .frame(width: 390, height: 390)
                .blur(radius: 85)
                .offset(x: 260, y: 185)
            Circle()
                .fill(Color.indigo.opacity(colorScheme == .dark ? 0.16 : 0.11))
                .frame(width: 340, height: 340)
                .blur(radius: 90)
                .offset(x: 120, y: -210)
        }
        .ignoresSafeArea()
        .allowsHitTesting(false)
    }
}

// MARK: - Real 3D Flip Card with Frosted Glass, Hover Sheen & Spring Physics

public struct FlipCard3D<Front: View, Back: View>: View {
    @Binding var isFlipped: Bool
    var height: CGFloat = 430
    var maxWidth: CGFloat = 680
    var cornerRadius: CGFloat = 28
    var frontTint: Color = .blue
    var backTint: Color = .indigo
    var onFlip: ((Bool) -> Void)? = nil
    @ViewBuilder let front: () -> Front
    @ViewBuilder let back: () -> Back

    @State private var isHovered: Bool = false
    @Environment(\.colorScheme) private var colorScheme

    public init(
        isFlipped: Binding<Bool>,
        height: CGFloat = 430,
        maxWidth: CGFloat = 680,
        cornerRadius: CGFloat = 28,
        frontTint: Color = .blue,
        backTint: Color = .indigo,
        onFlip: ((Bool) -> Void)? = nil,
        @ViewBuilder front: @escaping () -> Front,
        @ViewBuilder back: @escaping () -> Back
    ) {
        self._isFlipped = isFlipped
        self.height = height
        self.maxWidth = maxWidth
        self.cornerRadius = cornerRadius
        self.frontTint = frontTint
        self.backTint = backTint
        self.onFlip = onFlip
        self.front = front
        self.back = back
    }

    private func triggerFlip() {
        let next = !isFlipped
        withAnimation(.spring(response: 0.54, dampingFraction: 0.76)) {
            isFlipped = next
        }
        onFlip?(next)
    }

    public var body: some View {
        let activeTint = isFlipped ? backTint : frontTint
        ZStack {
            // Front Face
            cardSurface(tint: frontTint) {
                front()
            }
            .opacity(isFlipped ? 0 : 1)
            .accessibilityHidden(isFlipped)
            .allowsHitTesting(!isFlipped)

            // Back Face (pre-rotated 180 deg so text reads naturally when flipped)
            cardSurface(tint: backTint) {
                back()
            }
            .rotation3DEffect(.degrees(180), axis: (x: 0, y: 1, z: 0))
            .opacity(isFlipped ? 1 : 0)
            .accessibilityHidden(!isFlipped)
            .allowsHitTesting(isFlipped)
        }
        .frame(maxWidth: maxWidth)
        .frame(height: height)
        .contentShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
        .onTapGesture {
            triggerFlip()
        }
        .rotation3DEffect(
            .degrees(isFlipped ? 180 : 0),
            axis: (x: 0, y: 1, z: 0),
            perspective: 0.48
        )
        .scaleEffect(isHovered ? 1.012 : 1.0)
        .offset(y: isHovered ? -5 : 0)
        .shadow(
            color: activeTint.opacity(isHovered ? (colorScheme == .dark ? 0.34 : 0.22) : 0.10),
            radius: isHovered ? 28 : 16,
            x: 0,
            y: isHovered ? 18 : 10
        )
        .shadow(
            color: Color.black.opacity(isHovered ? 0.11 : 0.06),
            radius: 6, x: 0, y: 3
        )
        .animation(.spring(response: 0.34, dampingFraction: 0.78), value: height)
        .animation(.spring(response: 0.30, dampingFraction: 0.72), value: isHovered)
        .onHover { hovering in
            isHovered = hovering
        }
        .handCursor()
    }

    private func cardSurface<Content: View>(tint: Color, @ViewBuilder content: () -> Content) -> some View {
        ZStack {
            // Genuine translucent frosted glass material over blurred ambient backdrop
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .fill(.ultraThinMaterial)

            // Subtle crystal tint wash for high contrast & luminous macOS glass look
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .fill(
                    LinearGradient(
                        colors: colorScheme == .dark
                            ? [Color.white.opacity(0.08), tint.opacity(0.16)]
                            : [Color.white.opacity(0.56), tint.opacity(0.09)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )

            // Specular macOS glass rim
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                .strokeBorder(
                    LinearGradient(
                        colors: [
                            Color.white.opacity(colorScheme == .dark ? 0.24 : 0.92),
                            isHovered ? tint.opacity(0.45) : tint.opacity(0.18)
                        ],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    ),
                    lineWidth: isHovered ? 1.8 : 1.2
                )
                .allowsHitTesting(false)

            // Subtle top accent ribbon
            VStack {
                Capsule()
                    .fill(tint.opacity(0.42))
                    .frame(width: 54, height: 4)
                    .padding(.top, 10)
                Spacer()
            }
            .allowsHitTesting(false)

            content()
        }
    }
}

// MARK: - Joyful Emotional Celebration Toast & Sparkles

public struct CelebrationToast: View {
    public let message: String
    public let tint: Color
    public let triggerID: Int

    @State private var burst: Bool = false

    public init(message: String, tint: Color, triggerID: Int) {
        self.message = message
        self.tint = tint
        self.triggerID = triggerID
    }

    public var body: some View {
        ZStack {
            ForEach(0..<8, id: \.self) { idx in
                let angle = Double(idx) * (.pi / 4.0)
                Image(systemName: idx.isMultiple(of: 2) ? "sparkle" : "star.fill")
                    .font(.system(size: idx.isMultiple(of: 2) ? 14 : 10, weight: .bold))
                    .foregroundStyle(idx.isMultiple(of: 2) ? tint : Color.orange)
                    .offset(
                        x: burst ? cos(angle) * 92 : 0,
                        y: burst ? sin(angle) * 38 - 10 : 0
                    )
                    .opacity(burst ? 0 : 1)
                    .scaleEffect(burst ? 1.25 : 0.4)
            }

            HStack(spacing: 8) {
                Image(systemName: "sparkles")
                    .foregroundStyle(Color.yellow)
                Text(message)
                    .font(.system(size: 15, weight: .bold, design: .rounded))
                    .foregroundStyle(Color.white)
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 10)
            .background(
                Capsule()
                    .fill(
                        LinearGradient(
                            colors: [tint, tint.opacity(0.84)],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
            )
            .shadow(color: tint.opacity(0.38), radius: 14, x: 0, y: 6)
        }
        .onAppear {
            burst = false
            withAnimation(.easeOut(duration: 0.72)) {
                burst = true
            }
        }
        .id(triggerID)
        .allowsHitTesting(false)
    }
}

// MARK: - Expandable Detail Container for Flip Card Backs

public struct ExpandableDetailScroll<Content: View>: View {
    @Binding var isExpanded: Bool
    var tint: Color = .indigo
    var collapsedFadeHeight: CGFloat = 68
    @ViewBuilder let content: () -> Content
    @Environment(\.colorScheme) private var colorScheme
    @State private var measuredHeight: CGFloat = 0
    @State private var viewportHeight: CGFloat = 0

    public init(
        isExpanded: Binding<Bool>,
        tint: Color = .indigo,
        collapsedFadeHeight: CGFloat = 68,
        @ViewBuilder content: @escaping () -> Content
    ) {
        self._isExpanded = isExpanded
        self.tint = tint
        self.collapsedFadeHeight = collapsedFadeHeight
        self.content = content
    }

    private var needsExpand: Bool {
        measuredHeight > viewportHeight + 6 && viewportHeight > 40
    }

    public var body: some View {
        let fadeBase: Color = colorScheme == .dark
            ? Color(nsColor: .windowBackgroundColor).opacity(0.92)
            : Color.white.opacity(0.92)

        ZStack(alignment: .bottom) {
            ScrollView(showsIndicators: isExpanded) {
                content()
                    .background(
                        GeometryReader { geo in
                            Color.clear
                                .onAppear { measuredHeight = geo.size.height }
                                .onChange(of: geo.size.height) { _, h in
                                    measuredHeight = h
                                }
                        }
                    )
                    .padding(.bottom, isExpanded ? 54 : 18)
            }
            .scrollDisabled(!isExpanded && needsExpand)
            .background(
                GeometryReader { geo in
                    Color.clear
                        .onAppear { viewportHeight = geo.size.height }
                        .onChange(of: geo.size.height) { _, h in
                            viewportHeight = h
                        }
                }
            )

            if !isExpanded && needsExpand {
                LinearGradient(
                    colors: [fadeBase.opacity(0), fadeBase.opacity(0.82), fadeBase],
                    startPoint: .top,
                    endPoint: .bottom
                )
                .frame(height: collapsedFadeHeight)
                .allowsHitTesting(false)

                Button {
                    withAnimation(.spring(response: 0.36, dampingFraction: 0.80)) {
                        isExpanded = true
                    }
                } label: {
                    Label("显示更多 · 展开详解并滚动", systemImage: "chevron.down.circle.fill")
                }
                .buttonStyle(TactilePillButtonStyle(tint: tint, prominent: true))
                .padding(.bottom, 12)
            } else if isExpanded && needsExpand {
                HStack {
                    Spacer()
                    Button {
                        withAnimation(.spring(response: 0.34, dampingFraction: 0.82)) {
                            isExpanded = false
                        }
                    } label: {
                        Label("收起详解", systemImage: "chevron.up.circle.fill")
                    }
                    .buttonStyle(TactilePillButtonStyle(tint: tint))
                    .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                }
                .padding(.horizontal, 22)
                .padding(.bottom, 10)
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
    }
}
