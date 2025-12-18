# Design Guidelines: Hearthstone-Style Card Game

## Design Approach

**Reference-Based Approach**: Drawing inspiration from successful digital card games including Hearthstone, Magic: The Gathering Arena, and Legends of Runeterra. The design prioritizes immediate readability, tactile interaction feedback, and rich fantasy theming while maintaining competitive gameplay clarity.

**Core Design Principle**: Every UI element should support split-second decision-making during gameplay while creating an immersive fantasy card battle experience.

---

## Typography System

### Primary Font Stack
- **Display/Card Names**: Fantasy-style serif (via Google Fonts: "Cinzel" or "Spectral")
- **Stats/Numbers**: Bold sans-serif for instant readability ("Barlow Semi Condensed" Bold)
- **UI Text**: Clean sans-serif ("Inter" or "Roboto")

### Hierarchy
- **Card Names**: text-lg to text-xl, font-bold, tracking-tight
- **Card Stats** (Attack/Defense/Cost): text-2xl to text-4xl, font-black (extremely bold for instant recognition)
- **Hero Health**: text-5xl, font-black
- **Gold/Mana Counter**: text-3xl, font-bold
- **UI Labels**: text-sm, font-medium
- **Button Text**: text-base, font-semibold

---

## Layout System

### Spacing Units
Use Tailwind units: **2, 3, 4, 6, 8, 12, 16** for consistent rhythm across the interface.

### Game Board Structure
```
Top Player Area (Opponent):
- Hero portrait + health (h-20 to h-24)
- Minion battlefield row (h-48 to h-56 per card)
- Hand cards (partially visible, h-32)
- Resources display (h-12)

Center Battlefield:
- Combat zone with clear attack lines/indicators
- Generous spacing between player zones (py-8 to py-12)

Bottom Player Area (Active Player):
- Minion battlefield row (h-48 to h-56 per card)
- Hand cards (fully visible, h-64 to h-72)
- Hero portrait + health (h-20 to h-24)
- Resources + end turn button (h-16)
```

### Card Dimensions
- **In Hand**: w-48 to w-56, h-64 to h-72
- **On Battlefield**: w-36 to w-40, h-48 to h-56 (slightly smaller for space efficiency)
- **Hover/Selected State**: Scale up 5-10% (transform scale-105 to scale-110)

---

## Component Library

### Card Component Structure
1. **Card Frame**: Rounded corners (rounded-xl), thick border (border-4), subtle shadow (shadow-xl)
2. **Tribal Banner**: Top section (h-8 to h-10) with tribe icon and name
3. **Card Art Area**: Central focal point (h-32 to h-40), contains minion illustration
4. **Stats Container**: Bottom section organized as:
   - Cost crystal (top-left corner, absolute positioned, w-10 h-10)
   - Attack value (bottom-left, w-12 h-12 circle/shield)
   - Defense value (bottom-right, w-12 h-12 circle/shield)
5. **Card Name**: Overlaid on art or in dedicated band (px-3, py-1)

### Game Board Components

**Hero Portrait**:
- Circular or hexagonal frame (w-20 h-20 to w-24 h-24)
- Large health number overlay (absolute positioning)
- Subtle pulse animation when taking damage (minimal, 200ms)

**Resource Display**:
- Horizontal gem/crystal row showing current/max mana
- Large number display (text-3xl) with icon
- Visual fill/progress indicator (w-full, flex gap-2)

**Battlefield Slots**:
- 7 horizontal slots for minions (grid-cols-7)
- Empty slots indicated with subtle outline (border-2, border-dashed)
- Gap between cards: gap-3 to gap-4

**Action Buttons**:
- End Turn: Large, prominent (px-8 py-4, text-lg)
- Pass/Concede: Secondary styling (px-6 py-3, text-base)
- Positioned bottom-right for easy thumb access

### Hand Interface
- Horizontal scrollable row (flex overflow-x-auto)
- Cards overlap slightly when 5+ cards (ml-[-1rem] stacking)
- Selected card lifts up (transform translateY(-4))
- Drag-and-drop zones with clear visual feedback

---

## Tribal Visual Differentiation

**Aliens**: Geometric patterns, crystalline accents, angular card frame details
**Forest Creatures**: Organic curves, leaf/vine decorative elements, natural textures
**Robots**: Industrial edges, circuit patterns, mechanical corner details

Each tribe uses distinct border styling, icon sets, and decorative flourishes while maintaining consistent card layout structure.

---

## Interaction Patterns

### Card States
1. **Default**: Base size, neutral position
2. **Hover**: Slight lift (shadow-2xl), scale up 5%
3. **Selected**: Highlighted border, larger scale (110%), raised z-index
4. **Dragging**: Semi-transparent (opacity-80), follows cursor
5. **Disabled** (insufficient mana): Reduced opacity (opacity-50), grayscale filter
6. **Can Attack**: Subtle glow pulse (2s interval), ready indicator

### Attack Targeting
- Click attacking minion, then valid targets highlight
- Arrow/line drawn from attacker to target on hover
- Invalid targets indicated with disabled state
- Clear visual confirmation before attack executes

---

## Game State Communication

**Turn Indicator**: 
- Large banner at top center (h-16, px-8)
- "Your Turn" vs "Opponent's Turn" with timer

**Combat Feedback**:
- Damage numbers briefly appear over targets (text-4xl, absolute positioned, fade out 800ms)
- Death animation: Card fade + scale down (400ms)
- No complex particle effects - keep performance smooth

**Win/Loss Overlay**:
- Full-screen modal with semi-transparent backdrop (backdrop-blur-md)
- Large result text (text-6xl to text-8xl)
- Play Again + Return to Menu buttons (centered, mt-12)

---

## Responsive Considerations

**Desktop (Primary)**: Full battlefield visibility, 7 minion slots visible
**Tablet**: Reduce to 5-6 visible slots, smaller cards
**Mobile**: Stack vertically, 3-4 slots visible with horizontal scroll, simplified stat displays

---

## Images

### Card Illustrations
Each of the 15 minions requires custom artwork:
- **Aliens** (5 cards): Sci-fi creatures with bioluminescent features, cosmic backgrounds
- **Forest Creatures** (5 cards): Mystical woodland beings, natural environments  
- **Robots** (5 cards): Mechanical warriors, tech-themed backgrounds

Style: Stylized digital painting, fantasy game art aesthetic, consistent lighting and composition across tribes.

### Hero Portraits
Two hero portraits needed (Player 1 & Player 2) - can be generic fantasy warriors or tribe leaders.

### Battlefield Background
Single full-screen background: Fantasy battle arena with subtle texture, non-distracting, provides depth without competing with cards.

**No hero section needed** - this is a game interface, not a landing page.