im# Implementation Plan: HumanLearn Premium UI

## Overview

Complete frontend overhaul of the HumanLearn React SPA for hackathon demo-readiness. The approach prioritizes a working end-to-end flow first (paste → simplify → results → questions → score), then layers in premium components (StrokeText, LineSidebar, TiltCard), and finishes with polish and accessibility. The existing monolithic App.jsx is decomposed into modular sections and reusable components while removing heavy WebGL dependencies (ogl/AcidSquares).

## Tasks

- [x] 1. Foundation: Project configuration and base infrastructure
  - [x] 1.1 Update Tailwind config with design tokens and remove ogl dependency
    - Extend `tailwind.config.js` with brand colors (primary #A855F7, secondary #8B5CF6, accent #06B6D4), surface colors, text colors, and font families (Inter, Outfit)
    - Run `npm uninstall ogl` to remove the WebGL dependency
    - _Requirements: 9.1, 9.3, 9.4_

  - [x] 1.2 Update index.css with refined glassmorphism and design system styles
    - Update `.glass-card` background to `rgba(255,255,255,0.04)` per requirement 9.2
    - Add responsive typography clamp rules for headings (24px-64px) and body (14px-18px)
    - Keep existing scrollbar, float animations, and blur blob styles
    - Add `prefers-reduced-motion` media query to disable all animations globally
    - _Requirements: 9.1, 9.2, 10.5, 11.1_

  - [x] 1.3 Create API client module (`src/api/client.js`)
    - Implement `simplifyText(text, level)`, `generateQuestions(simplifiedText)`, `evaluateAnswers(simplifiedText, questions, studentAnswers)`
    - Add 30-second timeout via AbortController on all requests
    - Strip sensitive data from error messages before propagating
    - Throw descriptive errors with user-friendly messages
    - _Requirements: 14.1, 14.2, 12.2, 12.4_

  - [x] 1.4 Create GlassCard reusable component (`src/components/GlassCard/GlassCard.jsx`)
    - Accept `variant` prop: "default", "elevated", "highlighted"
    - Accept `className`, `as` (polymorphic element), and `children`
    - Apply glassmorphism styles matching requirement 9.2 spec
    - _Requirements: 9.2_

  - [x] 1.5 Create ActionButton component (`src/components/ActionButton/ActionButton.jsx`)
    - Accept `onClick`, `disabled`, `loading`, `loadingMessages`, `messageCycleMs`, `children`
    - Show spinning icon + cycling messages when loading
    - Disable button during loading to prevent duplicate submissions
    - _Requirements: 12.1, 5.7_

  - [x] 1.6 Create useLoadingMessages hook (`src/hooks/useLoadingMessages.js`)
    - Accept array of messages and cycle interval (default 3000ms)
    - Return current message string
    - Cycle through messages while active, reset on deactivation
    - _Requirements: 5.7, 12.1_

- [x] 2. Checkpoint - Verify foundation builds
  - Ensure `npm run build` succeeds with no errors, ask the user if questions arise.

- [x] 3. Core Flow: Workspace input section
  - [x] 3.1 Create WorkspaceSection component (`src/sections/WorkspaceSection.jsx`)
    - Render GlassCard with textarea, character count (current/5000), "Try Example" and "Clear" buttons
    - Implement focus-triggered border glow animation on textarea
    - Enforce 5000-character maximum (prevent input beyond limit, show warning color)
    - Reject submission if fewer than 10 non-whitespace characters
    - Placeholder text: "Paste AI-generated or difficult content here..."
    - _Requirements: 5.1, 5.2, 5.8, 5.9_

  - [x] 3.2 Create LevelSelector component within WorkspaceSection
    - Render three interactive cards: Beginner, Student (default), Technical with descriptions
    - Highlight selected card with purple glow border and pulse indicator
    - Remove highlighting from previously selected card on change
    - _Requirements: 5.3, 5.4_

  - [x] 3.3 Wire WorkspaceSection to App state and API
    - Integrate ActionButton with "Make It Simple →" text
    - Call `simplifyText` via API client on valid submission
    - Show loading state with cycling messages ("Reading your content...", "Simplifying complex ideas...", "Making it easier to understand...") rotating every 3 seconds
    - On success, transition to `simplified` state and scroll to results
    - On failure, revert to `idle`, preserve input, show error
    - _Requirements: 5.5, 5.6, 5.7, 12.1, 12.3_

- [x] 4. Core Flow: Results display section
  - [x] 4.1 Create ResultsSection component (`src/sections/ResultsSection.jsx`)
    - Render two side-by-side cards: "Original AI-Generated" (muted) and "HumanLearn Version" (purple glow, elevated shadow)
    - Display full text in each card
    - Stack vertically on <768px with HumanLearn Version first
    - _Requirements: 6.1, 6.6_

  - [x] 4.2 Create ChangeChip component and "What Changed?" section
    - Create `src/components/ChangeChip/ChangeChip.jsx` — animated pill element
    - Render up to 20 Change_Chips with staggered reveal animation (100ms per chip)
    - Display within ResultsSection below comparison cards
    - _Requirements: 6.2_

  - [x] 4.3 Implement copy-to-clipboard functionality
    - Add copy button on HumanLearn card
    - On click, copy simplified text to clipboard
    - Show "Copied!" confirmation auto-dismissing after 2 seconds
    - Handle clipboard API unavailable: show error indication
    - _Requirements: 6.3, 6.4, 6.5_

  - [x] 4.4 Add "Check My Understanding" CTA panel within ResultsSection
    - Display "But do you actually understand it?" heading
    - Add "Check My Understanding" button below simplified results
    - On click, call `generateQuestions` API with simplifiedText
    - Show loading indicator; handle 30-second timeout
    - On failure, display error message with "Try Again" button
    - _Requirements: 7.1, 7.2, 7.3_

- [x] 5. Core Flow: Questions carousel section
  - [x] 5.1 Create QuestionsSection component (`src/sections/QuestionsSection.jsx`)
    - Display questions one at a time in carousel format
    - Add Previous/Next navigation buttons and dot indicators
    - Show progress indicator "01 / 03" format
    - _Requirements: 7.4, 7.5_

  - [x] 5.2 Implement answer textareas and navigation state
    - Render textarea per question with 1000-character max and animated focus states (purple border glow, ring expansion)
    - Preserve entered text when navigating between questions
    - Enable submit button only when all three textareas have non-whitespace content
    - Disable submit button when any answer is empty/whitespace
    - _Requirements: 7.6, 7.7, 7.8, 7.9_

  - [x] 5.3 Wire evaluation submission
    - On submit, call `evaluateAnswers` API with simplifiedText, questions, and studentAnswers
    - Show loading state with cycling messages ("Analyzing your understanding...", "Reviewing your answers...", "Formatting support guidelines...")
    - On success, transition to `score` state and scroll to score section
    - On failure, revert to `questions` state, preserve answers, show error
    - _Requirements: 12.1, 12.3_

- [x] 6. Core Flow: Score and evaluation section
  - [x] 6.1 Create ScoreRing component (`src/components/ScoreRing/ScoreRing.jsx`)
    - Render animated SVG circular progress indicator
    - Count up from 0 to actual score over 1-2 seconds
    - Color coding: green (#10B981) for >=80, amber (#F59E0B) for 50-79, red (#EF4444) for <50
    - _Requirements: 8.1, 8.2_

  - [x] 6.2 Create ScoreSection component (`src/sections/ScoreSection.jsx`)
    - Display ScoreRing with animated count-up
    - Render "Strong Areas" card (green-themed, 1-3 items)
    - Render "Needs Improvement" card (amber-themed, 1-3 items)
    - Render "Recommendation" card with specific suggestion
    - Display simplified text as read-only reference below evaluation
    - _Requirements: 8.3, 8.4, 8.5, 8.7_

  - [x] 6.3 Implement "Start Over" and error handling in ScoreSection
    - "Start Over" clears all data and returns to empty Workspace
    - If evaluation fails, show error with retry option
    - _Requirements: 8.6, 8.8_

- [x] 7. Checkpoint - End-to-end flow works
  - Ensure the complete demo flow (workspace → results → questions → score) functions with the backend API, ask the user if questions arise.

- [x] 8. Restructure App.jsx as orchestrator
  - [x] 8.1 Refactor App.jsx to use section components and API client
    - Replace inline sections with imported section components
    - Move API logic to use `api/client.js`
    - Remove old component imports (AcidSquares, ParticleText, MaskedHeading, AccordionGallery)
    - Maintain state at App level, pass props/callbacks to sections
    - Add smooth-scroll between sections (300-800ms)
    - Wire section transitions per design data flow
    - _Requirements: 13.1, 13.2_

  - [x] 8.2 Create useActiveSection hook (`src/hooks/useActiveSection.js`)
    - Use IntersectionObserver on section elements
    - Track which section has most recently crossed viewport top
    - Return `activeSection` string for navigation components
    - _Requirements: 1.4_

- [x] 9. Premium Components: LineSidebar navigation
  - [x] 9.1 Create LineSidebar component (`src/components/LineSidebar/LineSidebar.jsx`)
    - Fixed vertical navigation on left side (>768px viewport)
    - Display numbered items (01, 02, 03, 04) with section names
    - Purple (#A855F7) active marker on current section
    - Animate active marker position on section change (200-300ms)
    - On click, smooth-scroll to corresponding section
    - _Requirements: 1.1, 1.3, 1.4, 1.6_

  - [x] 9.2 Implement proximity-based cursor interaction on LineSidebar
    - Track mouse position via `mousemove` on document
    - When cursor within 120px of an item, shift item horizontally toward cursor (max 12px)
    - Apply transition duration 150-300ms
    - _Requirements: 1.2_

  - [x] 9.3 Create MobileNav component (`src/components/MobileNav/MobileNav.jsx`)
    - Display horizontal top navigation bar (<768px, max 64px height)
    - Provide access to same four sections (Overview, Simplify, Understand, Results)
    - Hide LineSidebar below 768px, show MobileNav instead
    - _Requirements: 1.5, 10.1_

- [x] 10. Premium Components: StrokeText
  - [x] 10.1 Create StrokeText component (`src/components/StrokeText/StrokeText.jsx`)
    - Render SVG text with stroke-drawing animation via GSAP
    - Accept props: text/children, strokeColor, fillColor, strokeWidth (0.5-10, default 2), drawDuration (default 2s), fillDelay (default 0.3s), stagger (default 0.1s per char), fillMode ("fade"/"none")
    - Animate stroke from 0% to 100% using strokeDashoffset technique
    - After stroke completes, transition fill opacity 0→1 over 0.4s (after fillDelay)
    - Respect `prefers-reduced-motion`: display final state immediately
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 11. Premium Components: TiltCard and scroll reveals
  - [x] 11.1 Create useTilt hook (`src/hooks/useTilt.js`)
    - Calculate rotateX/rotateY based on mouse position relative to element center
    - Apply CSS perspective transform with configurable maxTilt (default 8deg)
    - Reset on mouseleave
    - Disable at <768px or prefers-reduced-motion
    - _Requirements: 9.5, 10.3, 11.1_

  - [x] 11.2 Create TiltCard component (`src/components/TiltCard/TiltCard.jsx`)
    - Wrap children with 3D perspective tilt on hover
    - Accept maxTilt, scale, speed, disabled props
    - Use useTilt hook internally
    - _Requirements: 9.5, 4.2_

  - [x] 11.3 Create useScrollReveal hook (`src/hooks/useScrollReveal.js`)
    - Register GSAP ScrollTrigger on mount
    - Animate: opacity 0→1, y 30→0, scale 0.95→1, duration 400-800ms
    - Trigger when element 50% in viewport
    - Support stagger option for card grids
    - Skip if prefers-reduced-motion
    - _Requirements: 9.6, 4.3, 11.1_

- [x] 12. Hero Section
  - [x] 12.1 Create HeroSection component (`src/sections/HeroSection.jsx`)
    - Display heading "Don't just use AI." + StrokeText "Understand it."
    - Display supporting text explaining app purpose
    - Solid dark background (#050507) with CSS gradient glows only — no WebGL
    - Two CTA buttons: "Start Learning" (primary gradient) and "Try Example" (glass style)
    - "Start Learning" scrolls to Workspace within 800ms
    - "Try Example" populates textarea with sample text and scrolls to Workspace
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7_

  - [x] 12.2 Add floating Glass Cards and thematic message to HeroSection
    - Three floating Glass_Cards: "SIMPLIFY", "UNDERSTAND", "IMPROVE" with subtle 3D tilt on hover (max 8 degrees)
    - Display "Generation is not learning." transitioning to "Understanding is." (within 1.5s)
    - StrokeText animation completes within 2.5 seconds of mount
    - Complete hero entry animation within 2.5 seconds
    - _Requirements: 2.6, 2.8, 13.3, 13.4_

- [x] 13. How It Works Section
  - [x] 13.1 Create HowItWorksSection component (`src/sections/HowItWorksSection.jsx`)
    - Display 4 interactive cards: Paste, Simplify, Understand, Improve
    - Gradient borders (1px), icon animations on hover, 3D tilt via TiltCard (max 8 degrees)
    - Staggered GSAP scroll reveal: fade, slide up 30px, scale 0.95→1, 100ms stagger, 600ms total
    - Stack vertically at <768px, disable 3D tilt
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 14. Checkpoint - Full UI renders with animations
  - Ensure all sections render, animations play, and the app builds without errors, ask the user if questions arise.

- [x] 15. Responsive design and accessibility
  - [x] 15.1 Implement responsive layout behaviors
    - Verify no horizontal overflow from 320px to 1920px
    - Ensure all card grids stack vertically at <768px
    - Verify 3D tilt disabled at <768px
    - Apply clamp-based responsive typography throughout
    - _Requirements: 10.2, 10.3, 10.4, 10.5_

  - [x] 15.2 Implement accessibility features
    - Verify prefers-reduced-motion disables all GSAP animations, tilt, and CSS transitions
    - Add visible focus indicators (2px purple ring, 2px offset) on all interactive elements
    - Verify semantic heading hierarchy (single h1, proper h2-h4 nesting)
    - Add ARIA labels on icon-only buttons and navigation elements
    - _Requirements: 11.1, 11.2, 11.3, 11.4_

- [x] 16. Error states and edge cases
  - [x] 16.1 Implement comprehensive error handling UI
    - Verify error notification renders as red-themed glass card with descriptive message
    - Ensure state reverts to pre-request state on any API failure
    - Ensure user input is never cleared on error
    - Verify no raw error objects, stack traces, or API keys shown in UI
    - _Requirements: 12.2, 12.3, 12.4, 14.2_

- [x] 17. Demo flow optimization and final polish
  - [x] 17.1 Verify complete demo flow timing and smooth scrolling
    - Ensure full flow completable within 120 seconds (assuming 5s API responses)
    - Verify smooth-scroll between all section transitions (within 800ms)
    - Verify score animated count-up completes within 1.5 seconds
    - Ensure no page reloads in full flow
    - _Requirements: 13.1, 13.2, 13.5_

  - [x] 17.2 Remove old components and clean up
    - Delete `src/components/AcidSquares/` directory
    - Delete `src/components/ParticleText/` directory
    - Delete `src/components/MaskedHeading/` directory
    - Delete `src/components/AccordionGallery/` directory
    - Delete `src/App.css` if no longer referenced
    - Verify build succeeds with no dead imports
    - _Requirements: 2.7, 9.1_

- [x] 18. Final checkpoint - Demo-ready verification
  - Ensure all tests pass, the full demo flow works end-to-end with backend, and the build produces no errors or warnings. Ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP — none are marked optional in this plan since all are needed for demo-readiness
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Priority ordering: core flow first (tasks 3-7), premium polish second (tasks 9-13)
- The backend (Express + OpenRouter) is complete and unchanged — only `/api/simplify`, `/api/questions`, `/api/evaluate` are called
- GSAP is already installed — use it for StrokeText, ScrollTrigger, and score animations
- Tailwind is already configured — extend config rather than replace

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6"] },
    { "id": 1, "tasks": ["3.1", "3.2", "6.1"] },
    { "id": 2, "tasks": ["3.3", "4.1", "5.1", "6.2"] },
    { "id": 3, "tasks": ["4.2", "4.3", "4.4", "5.2", "6.3"] },
    { "id": 4, "tasks": ["5.3", "8.1", "8.2"] },
    { "id": 5, "tasks": ["9.1", "10.1", "11.1", "11.3"] },
    { "id": 6, "tasks": ["9.2", "9.3", "11.2"] },
    { "id": 7, "tasks": ["12.1"] },
    { "id": 8, "tasks": ["12.2", "13.1"] },
    { "id": 9, "tasks": ["15.1", "15.2", "16.1"] },
    { "id": 10, "tasks": ["17.1", "17.2"] }
  ]
}
```
