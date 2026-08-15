# Design Document: HumanLearn Premium UI

## Overview

This design covers a complete frontend overhaul of the HumanLearn React SPA to make it demo-ready for a hackathon presentation. The scope is exclusively the presentation layer: replacing the existing heavy components (AcidSquares, ParticleText, MaskedHeading, AccordionGallery) with lighter, purpose-built alternatives (StrokeText, LineSidebar, Glass Cards with 3D tilt), implementing a polished dark-mode glassmorphism design system, and restructuring the single-file App.jsx into a modular component architecture.

The backend (Express + OpenRouter) is complete and unchanged. The frontend communicates with three endpoints: `/api/simplify`, `/api/questions`, `/api/evaluate`.

**Key Design Decisions:**
- No external state management library — React hooks + prop drilling suffice for this single-page flow
- GSAP for animations (already installed) — ScrollTrigger plugin for reveals, timeline for StrokeText
- Tailwind CSS for utility styling + minimal custom CSS for glassmorphism and keyframes
- Remove heavy dependencies (ogl for AcidSquares) in favor of CSS gradient glows
- Single-page scroll-based flow — no router needed

## Architecture

```mermaid
graph TD
    App[App.jsx - State Container]
    App --> LineSidebar[LineSidebar]
    App --> MobileNav[MobileNav]
    App --> HeroSection[HeroSection]
    App --> HowItWorks[HowItWorksSection]
    App --> Workspace[WorkspaceSection]
    App --> Results[ResultsSection]
    App --> Questions[QuestionsSection]
    App --> Score[ScoreSection]

    HeroSection --> StrokeText[StrokeText]
    HeroSection --> GlassCard[GlassCard]
    HeroSection --> CTAButtons[CTA Buttons]

    HowItWorks --> StepCard[StepCard x4]
    StepCard --> TiltCard[useTilt hook]

    Workspace --> TextInput[TextInput]
    Workspace --> LevelSelector[LevelSelector]
    Workspace --> ActionButton[ActionButton]

    Results --> ComparisonCards[ComparisonCards]
    Results --> ChangeChips[ChangeChips]
    Results --> CTAPanel[CTA Panel]

    Questions --> QuestionCarousel[QuestionCarousel]
    Questions --> AnswerInput[AnswerTextarea]

    Score --> ScoreRing[ScoreRing]
    Score --> FeedbackCards[FeedbackCards]
```

**Data Flow:**

```mermaid
sequenceDiagram
    participant User
    participant App as App State
    participant API as Backend /api

    User->>App: Paste text + select level
    App->>API: POST /api/simplify {text, level}
    API-->>App: {simplifiedText, changes[]}
    App->>User: Show Results (scroll)

    User->>App: Click "Check My Understanding"
    App->>API: POST /api/questions {simplifiedText}
    API-->>App: {questions[3]}
    App->>User: Show Question Carousel

    User->>App: Submit answers
    App->>API: POST /api/evaluate {simplifiedText, questions, studentAnswers}
    API-->>App: {score, strengths[], weakAreas[], recommendation}
    App->>User: Show Score Section
```

## Components and Interfaces

### Component Tree & Props

```
src/
├── App.jsx                    # Root state container, section orchestrator
├── api/
│   └── client.js              # API helper (fetch wrapper with error handling)
├── components/
│   ├── LineSidebar/
│   │   └── LineSidebar.jsx    # Fixed left nav with proximity interaction
│   ├── MobileNav/
│   │   └── MobileNav.jsx      # <768px horizontal top nav
│   ├── StrokeText/
│   │   └── StrokeText.jsx     # GSAP SVG stroke-draw animation
│   ├── GlassCard/
│   │   └── GlassCard.jsx      # Reusable glassmorphism container
│   ├── TiltCard/
│   │   └── TiltCard.jsx       # 3D perspective tilt wrapper
│   ├── ScoreRing/
│   │   └── ScoreRing.jsx      # Animated SVG circular progress
│   ├── ActionButton/
│   │   └── ActionButton.jsx   # Primary CTA with loading states
│   └── ChangeChip/
│       └── ChangeChip.jsx     # Animated pill for text changes
├── sections/
│   ├── HeroSection.jsx        # Landing with StrokeText + floating cards
│   ├── HowItWorksSection.jsx  # 4-step interactive cards
│   ├── WorkspaceSection.jsx   # Input + level select + simplify trigger
│   ├── ResultsSection.jsx     # Side-by-side comparison + changes
│   ├── QuestionsSection.jsx   # Carousel Q&A interface
│   └── ScoreSection.jsx       # Score ring + feedback cards
├── hooks/
│   ├── useTilt.js             # Mouse-based 3D transform hook
│   ├── useScrollReveal.js     # GSAP ScrollTrigger reveal hook
│   ├── useActiveSection.js    # IntersectionObserver for nav state
│   └── useLoadingMessages.js  # Cycling status text hook
├── index.css                  # Tailwind directives + custom CSS
└── main.jsx                   # Entry point
```

### Key Component Interfaces

**StrokeText**
```jsx
// Renders animated SVG text with stroke-drawing effect
<StrokeText
  text="Understand it."       // or use children
  strokeColor="#A855F7"       // default: currentColor
  fillColor="#F8FAFC"         // default: currentColor
  strokeWidth={2}             // range: 0.5-10, default: 2
  drawDuration={2}            // seconds, default: 2
  fillDelay={0.3}             // seconds after draw completes
  stagger={0.1}              // per-character stagger
  fillMode="fade"            // "fade" | "none"
  className=""               // passthrough for sizing
/>
```

**LineSidebar**
```jsx
// Fixed vertical nav with proximity-based cursor interaction
<LineSidebar
  sections={[
    { id: "hero", label: "01", name: "Overview" },
    { id: "workspace-section", label: "02", name: "Simplify" },
    { id: "questions-section", label: "03", name: "Understand" },
    { id: "score-section", label: "04", name: "Results" },
  ]}
  activeSection="hero"       // controlled from App via useActiveSection
/>
```

**TiltCard**
```jsx
// Wraps children with 3D perspective tilt on hover
<TiltCard
  maxTilt={8}               // max degrees, default: 8
  scale={1.02}              // hover scale, default: 1.02
  speed={300}               // transition ms, default: 300
  disabled={false}          // disable at <768px
>
  {children}
</TiltCard>
```

**ScoreRing**
```jsx
<ScoreRing
  score={85}                // 0-100
  duration={1500}           // count-up ms
  size={176}                // px diameter
/>
```

**ActionButton**
```jsx
<ActionButton
  onClick={handler}
  disabled={false}
  loading={false}
  loadingMessages={["Reading...", "Simplifying..."]}
  messageCycleMs={3000}
>
  Make It Simple →
</ActionButton>
```

**GlassCard**
```jsx
<GlassCard
  variant="default"         // "default" | "elevated" | "highlighted"
  className=""
  as="div"                  // polymorphic element
>
  {children}
</GlassCard>
```

## Data Models

### Application State (React hooks in App.jsx)

```typescript
// Core flow state machine
type AppState = 'idle' | 'simplifying' | 'simplified' | 'generating_questions' | 'questions' | 'evaluating' | 'score';

// State shape managed via individual useState hooks
interface AppStateShape {
  appState: AppState;
  text: string;                    // user input (max 5000 chars)
  level: 'Beginner' | 'Student' | 'Technical';
  error: string | null;
  
  // API response data
  simplifiedData: {
    simplifiedText: string;
    changes: string[];
  } | null;
  
  questionsData: {
    questions: string[];           // always 3
  } | null;
  
  answers: [string, string, string];
  
  scoreData: {
    score: number;                 // 0-100
    strengths: string[];           // 1-3 items
    weakAreas: string[];           // 1-3 items
    recommendation: string;
  } | null;
  
  // UI state
  activeSection: string;           // tracked via IntersectionObserver
  currentQuestionIndex: 0 | 1 | 2;
}
```

### API Client Interface

```javascript
// api/client.js — thin fetch wrapper
const API_URL = 'http://localhost:5000/api';

export async function simplifyText(text, level) → { simplifiedText, changes[] }
export async function generateQuestions(simplifiedText) → { questions[] }
export async function evaluateAnswers(simplifiedText, questions, studentAnswers) → { score, strengths[], weakAreas[], recommendation }

// All functions:
// - Throw descriptive Error on failure (network, non-2xx, timeout)
// - Strip any sensitive data from error messages before propagating
// - 30-second timeout via AbortController
```

### Section Scroll Targets

| Section | DOM id | LineSidebar Label |
|---------|--------|-------------------|
| Hero | `hero` | 01 - Overview |
| Workspace | `workspace-section` | 02 - Simplify |
| Questions | `questions-section` | 03 - Understand |
| Score | `score-section` | 04 - Results |

## Error Handling

### Strategy

All error handling lives at the App level. Sections report errors upward; App renders a single error notification component.

**Error Flow:**
1. API client throws on failure (non-2xx, timeout, network error)
2. Section handler catches, sets `error` state with user-friendly message
3. App reverts `appState` to the previous valid state
4. User input is preserved (never cleared on error)
5. Error notification auto-renders at top of workspace with dismiss option

**Error Message Rules:**
- Never expose raw error objects, stack traces, or API keys
- Messages describe what failed + suggest retry: "Something went wrong while simplifying your content. Please try again."
- Red-themed glass notification card with AlertCircle icon

**Specific Error Cases:**
| Scenario | Behavior |
|----------|----------|
| `/api/simplify` fails | Revert to `idle`, preserve text input |
| `/api/questions` fails | Revert to `simplified`, show retry button |
| `/api/evaluate` fails | Revert to `questions`, preserve answers |
| Clipboard API denied | Show inline "Could not copy" message on copy button |
| Network timeout (30s) | Same as request failure |

## Testing Strategy

### Why Property-Based Testing Does Not Apply

This feature is a UI presentation layer. It involves:
- React component rendering and CSS styling
- GSAP animation orchestration
- DOM event handling (mouse proximity, scroll, click)
- API call sequencing with loading/error states

None of these have universal properties that vary meaningfully across a wide input space. There are no parsers, serializers, data transformations, or algorithms. The "inputs" are user interactions and API responses with fixed, known shapes.

### Testing Approach

**Unit Tests (Vitest + React Testing Library):**
- Component rendering: verify each section renders expected elements
- State transitions: `idle → simplifying → simplified → questions → score`
- Error handling: verify error messages appear and state reverts correctly
- Input validation: character limit enforcement, empty text rejection
- Accessibility: verify ARIA labels, focus management, heading hierarchy

**Integration Tests:**
- Full flow: mock API, simulate paste → simplify → questions → evaluate → score
- Verify smooth-scroll calls triggered at correct transitions
- Verify loading messages cycle correctly during API calls

**Visual/Manual Tests (for hackathon, no automation):**
- GSAP animations play correctly (StrokeText, scroll reveals, score ring)
- LineSidebar proximity interaction feels responsive
- 3D tilt cards respond to mouse position
- Responsive layout at 320px, 768px, 1024px, 1920px
- `prefers-reduced-motion` disables all animation

**Snapshot Tests:**
- GlassCard variants render consistent markup
- ScoreRing SVG renders correctly for green/amber/red thresholds

### Test Configuration
- Runner: Vitest (already in Vite ecosystem)
- DOM: jsdom or happy-dom
- Assertion library: Vitest built-in + @testing-library/react
- No watch mode in CI — use `vitest --run`

---

## Implementation Details

### StrokeText Component — Implementation Approach

**Technique:** SVG `<text>` with per-character `<tspan>` elements, animated via GSAP `strokeDashoffset`.

**Steps:**
1. Render SVG with `<text>` element, split into per-character `<tspan>` elements
2. On mount, measure each character's path length using `getTotalLength()` on a hidden `<textPath>` or calculate from font metrics
3. Set `stroke-dasharray` and `stroke-dashoffset` equal to total length (fully hidden)
4. Use `gsap.timeline()`:
   - Stagger-animate `strokeDashoffset` → 0 per character (draw effect)
   - After draw completes + `fillDelay`, animate `fill-opacity` from 0 → 1
5. Respect `prefers-reduced-motion`: if enabled, skip timeline, render final state immediately

**Alternative (simpler for hackathon):** Use `<path>` elements from a web font converted to SVG outlines. For time constraint, use the `<text>` approach with `stroke-dasharray` on the overall text element rather than per-character — still looks premium with less complexity.

**GSAP Timeline:**
```javascript
const tl = gsap.timeline();
tl.fromTo(chars, 
  { strokeDashoffset: (i, el) => el.getTotalLength() },
  { strokeDashoffset: 0, duration: drawDuration, stagger, ease: "power2.inOut" }
)
.to(textRef, { fillOpacity: 1, duration: 0.4 }, `>+${fillDelay}`);
```

### LineSidebar — Implementation Approach

**Proximity Interaction:**
1. Track mouse position via `mousemove` listener on `document`
2. For each nav item, calculate distance from cursor to item center
3. If distance < 120px, compute horizontal offset: `translateX(lerp(0, 12, 1 - distance/120)px)`
4. Apply transform with CSS transition (200ms ease-out)

**Active Section Tracking:**
- `useActiveSection` hook uses IntersectionObserver on section elements
- Threshold: 0.3 (30% visible triggers active)
- Updates `activeSection` state in App, passed down to LineSidebar

**Active Marker Animation:**
- Purple dot/line indicator positioned absolutely
- On activeSection change, animate `top` position with CSS transition (250ms)

**Responsive:**
- `window.matchMedia('(min-width: 768px)')` listener
- Below 768px: LineSidebar unmounts, MobileNav mounts instead
- MobileNav: fixed top bar, 56px height, hamburger toggle for section links

### 3D Card Tilt System — `useTilt` Hook

```javascript
function useTilt(ref, { maxTilt = 8, speed = 300, scale = 1.02 }) {
  // On mousemove over element:
  // 1. Get mouse position relative to element center
  // 2. Calculate rotateX = (y - centerY) / height * maxTilt * -1
  // 3. Calculate rotateY = (x - centerX) / width * maxTilt
  // 4. Apply: transform: perspective(1000px) rotateX(Xdeg) rotateY(Ydeg) scale(scale)
  // On mouseleave: reset to identity transform
  // Disabled when matchMedia < 768px or prefers-reduced-motion
}
```

Applied to: HowItWorks step cards, Hero floating Glass Cards, Level Selector cards.

### GSAP Scroll Animations — `useScrollReveal` Hook

```javascript
function useScrollReveal(ref, options = {}) {
  // Registers GSAP ScrollTrigger on mount
  // Default animation: { opacity: 0→1, y: 30→0, scale: 0.95→1, duration: 0.6 }
  // Trigger: when element is 50% in viewport (start: "top 80%")
  // Stagger children option for card grids
  // Respects prefers-reduced-motion (skip registration)
}
```

**Usage:** Applied to each section wrapper and card grids.

**ScrollTrigger Registration:**
- Register GSAP ScrollTrigger plugin once in App.jsx `useEffect` on mount
- Each section uses `useScrollReveal` with appropriate config

### CSS/Styling Architecture

**Layers:**
1. **Tailwind utilities** — all layout, spacing, typography, colors
2. **Custom CSS (index.css)** — glassmorphism classes, keyframe animations, scrollbar
3. **Component-scoped styles** — none needed (Tailwind + CSS classes suffice)

**Design Tokens (Tailwind extend):**
```javascript
// tailwind.config.js additions
colors: {
  brand: { primary: '#A855F7', secondary: '#8B5CF6', accent: '#06B6D4' },
  surface: { base: '#050507', card: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.06)' },
  text: { primary: '#F8FAFC', muted: '#94A3B8' }
}
fontFamily: {
  sans: ['Inter', 'sans-serif'],
  heading: ['Outfit', 'sans-serif']
}
```

**Glass Card CSS (kept in index.css):**
```css
.glass-card {
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
```

### Responsive Breakpoint Strategy

| Breakpoint | Behavior |
|-----------|----------|
| < 768px (mobile) | LineSidebar hidden → MobileNav shown. Cards stack vertically. 3D tilt disabled. Typography min clamp sizes. |
| 768px-1024px (tablet) | LineSidebar visible. 2-column grids where applicable. Reduced tilt (5deg max). |
| > 1024px (desktop) | Full layout. All animations active. Side-by-side comparison cards. |

**Typography Scaling:**
```css
/* Headings */
font-size: clamp(1.5rem, 4vw, 4rem);   /* h1: 24px → 64px */
/* Body */
font-size: clamp(0.875rem, 1.2vw, 1.125rem); /* 14px → 18px */
```

**No horizontal overflow:** All sections use `max-w-4xl mx-auto px-6` with `overflow-x: hidden` on body.

### Dependencies to Remove

| Package | Reason |
|---------|--------|
| `ogl` | Only used by AcidSquares (WebGL). Replace with CSS gradient glows. |

### Dependencies to Keep

| Package | Usage |
|---------|-------|
| `gsap` | StrokeText animation, ScrollTrigger reveals, score ring |
| `lucide-react` | Icons throughout UI |
| `react`, `react-dom` | Core framework |

### Dependencies to Add

| Package | Usage |
|---------|-------|
| `@testing-library/react` | Component testing |
| `jsdom` | Vitest DOM environment |

---

## Migration Plan (from current App.jsx)

1. Extract API calls → `api/client.js`
2. Extract custom hooks → `hooks/` directory
3. Break App.jsx into section components (preserve state at App level)
4. Replace AcidSquares with CSS gradient background
5. Replace ParticleText with StrokeText
6. Remove MaskedHeading and AccordionGallery, replace with simpler implementations
7. Add LineSidebar + MobileNav
8. Add TiltCard wrapper to interactive cards
9. Wire up GSAP ScrollTrigger reveals
10. Remove `ogl` from package.json
