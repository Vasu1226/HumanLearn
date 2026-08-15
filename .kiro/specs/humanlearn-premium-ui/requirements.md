# Requirements Document

## Introduction

HumanLearn is a hackathon application with the tagline "Don't just use AI. Understand it." The app simplifies complex AI-generated text into student-friendly language, then verifies comprehension through AI-generated questions and scoring. This feature covers a complete premium UI/UX overhaul to make the app demo-ready within a 4-hour hackathon constraint. The backend is complete; this spec focuses exclusively on the frontend presentation layer, interaction design, and two new custom components (StrokeText and LineSidebar).

## Glossary

- **App**: The HumanLearn React single-page application running in the browser
- **Hero_Section**: The full-viewport landing area displayed when the App first loads
- **Workspace**: The main interactive area where users paste text and select simplification level
- **Results_Display**: The side-by-side comparison view showing original text vs simplified text
- **Understanding_Check**: The question carousel section where students answer comprehension questions
- **Score_Section**: The evaluation results area showing score ring, strengths, weak areas, and recommendation
- **LineSidebar**: A fixed vertical navigation component with proximity-based cursor interaction
- **StrokeText**: A GSAP-powered SVG text component with animated stroke drawing and fill transitions
- **Glass_Card**: A UI card element using glassmorphism styling (semi-transparent background, backdrop blur, subtle border)
- **Demo_Flow**: The end-to-end user journey from landing to score display, designed to complete within 2 minutes
- **Level_Selector**: The interactive card group allowing selection of simplification level (Beginner, Student, Technical)
- **Score_Ring**: An animated circular SVG progress indicator displaying the comprehension score
- **Change_Chip**: An animated pill element displaying a single simplification change made to the text

## Requirements

### Requirement 1: LineSidebar Navigation

**User Story:** As a user, I want a fixed sidebar navigation with proximity-based interaction, so that I can smoothly navigate between app sections with a premium feel.

#### Acceptance Criteria

1. WHILE the viewport is wider than 768px, THE LineSidebar SHALL render as a fixed-position vertical navigation on the left side of the viewport
2. WHEN the user's cursor moves within 120px of a LineSidebar item, THE LineSidebar SHALL shift that item horizontally toward the cursor by a maximum of 12px with a transition duration between 150ms and 300ms
3. WHEN the user clicks a LineSidebar item, THE App SHALL smooth-scroll to the corresponding section (Overview, Simplify, Understand, Results) within 300ms to 800ms
4. THE LineSidebar SHALL display numbered items (01, 02, 03, 04) with a purple (#A855F7) active marker indicating the section whose top edge is closest to or has most recently crossed the top of the viewport
5. WHILE the viewport is narrower than 768px, THE LineSidebar SHALL be hidden and a horizontal top navigation bar of no more than 64px in height SHALL be displayed, providing access to the same four sections
6. WHEN the active section changes due to scrolling, THE LineSidebar SHALL animate the active marker from the previous item position to the new item position within 200ms to 300ms

### Requirement 2: Hero Section

**User Story:** As a user landing on the app, I want a visually striking hero section with animated typography, so that I immediately understand the app's purpose and feel drawn to explore.

#### Acceptance Criteria

1. THE Hero_Section SHALL display the heading "Don't just use AI." followed by a StrokeText element rendering "Understand it." with animated stroke drawing
2. THE Hero_Section SHALL display supporting text explaining the app's purpose below the heading
3. THE Hero_Section SHALL render two CTA buttons: "Start Learning" (primary gradient) and "Try Example" (glass style)
4. WHEN the user clicks "Start Learning", THE App SHALL smooth-scroll to the Workspace section within 800ms
5. WHEN the user clicks "Try Example", THE App SHALL populate the Workspace textarea with sample AI-generated text and scroll to the Workspace within 800ms
6. THE Hero_Section SHALL display three floating Glass_Cards labeled "SIMPLIFY", "UNDERSTAND", and "IMPROVE" with subtle 3D tilt on hover (maximum 8 degrees)
7. THE Hero_Section SHALL use a solid dark background (#050507) with subtle gradient glows only — no WebGL, no heavy particle systems, no AcidSquares component
8. WHEN the Hero_Section mounts, THE StrokeText SHALL animate its stroke drawing followed by a fill transition using GSAP, completing within 2.5 seconds

### Requirement 3: StrokeText Component

**User Story:** As a developer, I want a reusable animated SVG text component, so that I can display premium stroke-drawing typography effects in the Hero section.

#### Acceptance Criteria

1. THE StrokeText SHALL render SVG text with an animated stroke-drawing effect using GSAP, accepting a text string via a `text` prop or `children`
2. THE StrokeText SHALL accept configurable props: strokeColor (default: current color), fillColor (default: current color), strokeWidth (default: 2, range 0.5 to 10), drawDuration (default: 2 seconds), fillDelay (default: 0.3 seconds), stagger (default: 0.1 seconds, applied per character), and fillMode (either "fade" for opacity transition or "none" for no fill)
3. WHEN the StrokeText mounts, THE StrokeText SHALL animate the stroke path from 0% to 100% drawn over the configured drawDuration using GSAP's strokeDashoffset technique, staggering each character by the configured stagger value
4. WHEN the stroke drawing completes, THE StrokeText SHALL transition the fill opacity from 0 to 1 over 0.4 seconds after the configured fillDelay, unless fillMode is set to "none"
5. WHILE the user has prefers-reduced-motion enabled, THE StrokeText SHALL display the final state immediately without animation, showing the stroke fully drawn and fill at full opacity

### Requirement 4: How It Works Section

**User Story:** As a new user, I want to see a visual workflow breakdown, so that I understand the 4-step learning process before starting.

#### Acceptance Criteria

1. THE App SHALL display a "How It Works" section with 4 interactive cards representing: Paste, Simplify, Understand, and Improve
2. THE cards SHALL have gradient borders (1px), icon animations on hover, and 3D tilt on hover (maximum 8 degrees rotation using CSS perspective transform)
3. WHEN the cards scroll into the viewport (50% visible), THE App SHALL reveal them with staggered GSAP animations (fade from 0 to 1, slide up 30px, scale from 0.95 to 1) with 100ms stagger between cards, completing within 600ms total
4. WHILE the viewport is narrower than 768px, THE cards SHALL stack vertically in a single column and 3D tilt effects SHALL be disabled

### Requirement 5: Workspace Input

**User Story:** As a student, I want a premium text input workspace, so that I can paste complex content, select a simplification level, and trigger simplification.

#### Acceptance Criteria

1. THE Workspace SHALL display a Glass_Card containing a textarea with a focus-triggered border glow animation and placeholder text "Paste AI-generated or difficult content here..."
2. THE Workspace SHALL display a character count (showing current characters out of a 5000-character maximum), a "Try Example" button, and a "Clear" button below the textarea
3. THE Workspace SHALL display a Level_Selector with three interactive cards: Beginner ("Explain it like I'm new"), Student ("Clear college-level explanation"), and Technical ("Keep important technical terms"), with "Student" selected by default
4. WHEN the user selects a Level_Selector card, THE App SHALL visually highlight the selected card with a purple glow border and a pulse indicator, and remove highlighting from the previously selected card
5. THE Workspace SHALL display a "Make It Simple →" primary action button below the Level_Selector
6. WHEN the user clicks "Make It Simple →" with valid text input (at least 10 non-whitespace characters and no more than 5000 characters), THE App SHALL send a POST request to /api/simplify with the text and selected level, and display a loading state
7. WHILE the simplification request is in progress, THE button SHALL show a spinning icon and cycling status messages ("Reading your content...", "Simplifying complex ideas...", "Making it easier to understand...") rotating every 3 seconds
8. IF the textarea content contains fewer than 10 non-whitespace characters when "Make It Simple →" is clicked, THEN THE button SHALL remain disabled and no request SHALL be sent
9. IF the character count exceeds 5000 characters, THEN THE Workspace SHALL prevent further text entry and display the character count in a warning color

### Requirement 6: Results Display

**User Story:** As a student, I want to see a clear side-by-side comparison of original and simplified text, so that I can understand what changed and verify the simplification quality.

#### Acceptance Criteria

1. WHEN simplification completes successfully, THE Results_Display SHALL show two cards side-by-side: "Original AI-Generated" (muted styling) and "HumanLearn Version" (prominent purple glow, elevated shadow), each displaying the full text of the respective version
2. THE Results_Display SHALL include a "What Changed?" section displaying up to 20 Change_Chips, where each chip represents one distinct wording or structural difference, revealed with a staggered animation at intervals of 100ms per chip
3. THE Results_Display SHALL include a copy button on the HumanLearn card that copies the full simplified text to the clipboard
4. WHEN the copy button is clicked, THE App SHALL show a brief "Copied!" confirmation that auto-dismisses after 2 seconds
5. IF the clipboard API is unavailable or permission is denied when the copy button is clicked, THEN THE App SHALL display an error indication informing the user that the text could not be copied
6. WHILE the viewport is narrower than 768px, THE two comparison cards SHALL stack vertically with the "HumanLearn Version" card appearing first

### Requirement 7: Understanding Check Flow

**User Story:** As a student, I want to test my comprehension with AI-generated questions presented one at a time, so that I can focus on each question without feeling overwhelmed.

#### Acceptance Criteria

1. WHEN the Results_Display is visible, THE App SHALL display a CTA section with the text "But do you actually understand it?" and a "Check My Understanding" button below the simplified results
2. WHEN the user clicks "Check My Understanding", THE App SHALL send a POST request to /api/questions with the current simplifiedText in the request body and display a loading indicator until a response is received or a timeout of 30 seconds elapses
3. IF the POST request to /api/questions fails or times out, THEN THE App SHALL display an error message indicating that questions could not be generated and provide a "Try Again" button to retry the request
4. WHEN questions are received, THE Understanding_Check SHALL display questions one at a time in a carousel with Previous and Next navigation buttons and dot indicators showing total question count
5. WHILE the Understanding_Check carousel is displayed, THE Understanding_Check SHALL display a progress indicator showing current question number out of total in the format "01 / 03"
6. WHILE the Understanding_Check carousel is displayed, THE Understanding_Check SHALL provide a textarea for each question with a maximum input length of 1000 characters and animated focus states (purple border glow, ring expansion)
7. WHEN the user navigates between questions using Previous or Next, THE Understanding_Check SHALL preserve any text already entered in the answer textareas
8. WHEN all three answer textareas contain at least one non-whitespace character, THE App SHALL enable the "Check My Understanding" submit button
9. IF any answer textarea is empty or contains only whitespace, THEN THE submit button SHALL remain disabled

### Requirement 8: Score and Evaluation Display

**User Story:** As a student, I want to see my comprehension score with visual feedback and actionable recommendations, so that I feel motivated and know how to improve.

#### Acceptance Criteria

1. WHEN evaluation completes successfully, THE Score_Section SHALL display an animated Score_Ring that counts up from 0 to the actual score percentage over a duration of 1 to 2 seconds
2. THE Score_Ring SHALL use color coding: green (#10B981) for scores 80 and above, amber (#F59E0B) for scores 50-79, red (#EF4444) for scores below 50
3. WHEN evaluation completes successfully, THE Score_Section SHALL display a "Strong Areas" card (green-themed) listing between 1 and 3 topic areas where the student demonstrated correct comprehension
4. WHEN evaluation completes successfully, THE Score_Section SHALL display a "Needs Improvement" card (amber-themed) listing between 1 and 3 topic areas where the student answered incorrectly or incompletely
5. WHEN evaluation completes successfully, THE Score_Section SHALL display a "Recommendation" card containing a single specific suggestion that references one of the weak areas identified and proposes a concrete next step for the student
6. WHEN the student activates the "Start Over" button, THE Score_Section SHALL clear all evaluation results, score data, and simplified text, and return the user to the Workspace in its initial empty state
7. THE Score_Section SHALL display the simplified text as a read-only reference below the evaluation cards
8. IF evaluation fails to complete, THEN THE Score_Section SHALL display an error message indicating that scoring could not be completed and provide the option to retry the evaluation

### Requirement 9: Design System and Visual Identity

**User Story:** As a user, I want a cohesive dark-mode design with consistent glassmorphism and motion, so that the app feels premium and polished throughout the demo.

#### Acceptance Criteria

1. THE App SHALL use background color #050507 for the page body with no heavy background graphics (no WebGL, no full-page canvas animations, no animated shaders)
2. THE App SHALL style all Glass_Cards with background rgba(255,255,255,0.04), backdrop-filter blur(16px), and a 1px border at rgba(255,255,255,0.06)
3. THE App SHALL use the color palette: primary #A855F7, secondary #8B5CF6, accent #06B6D4, text #F8FAFC, muted text #94A3B8
4. THE App SHALL use Inter font for body text and Outfit font for headings with letter-spacing -0.02em
5. THE App SHALL apply hover 3D tilt (maximum 5-8 degrees) to interactive cards using CSS perspective and transform, with a transition duration of 200ms to 400ms
6. THE App SHALL use GSAP ScrollTrigger for scroll-based reveal animations (fade from opacity 0 to 1, slide up 20-40px, scale from 0.95 to 1) with durations between 400ms and 800ms on section entries

### Requirement 10: Responsive Design

**User Story:** As a mobile user, I want the app to be fully usable on smaller screens, so that I can demo or use HumanLearn on any device.

#### Acceptance Criteria

1. WHILE the viewport is narrower than 768px, THE App SHALL hide the LineSidebar and display a compact horizontal top navigation bar with a hamburger menu toggle providing access to the same four sections
2. WHILE the viewport is narrower than 768px, THE App SHALL stack side-by-side card layouts vertically in a single column
3. WHILE the viewport is narrower than 768px, THE App SHALL disable 3D tilt hover effects on cards
4. THE App SHALL produce no horizontal overflow at any viewport width from 320px to 1920px
5. THE App SHALL use responsive typography scaling (clamp-based) for headings (minimum 24px, maximum 64px) and body text (minimum 14px, maximum 18px)

### Requirement 11: Accessibility

**User Story:** As a user with accessibility needs, I want the app to respect my motion preferences and support keyboard navigation, so that I can use the app comfortably.

#### Acceptance Criteria

1. WHILE the user has prefers-reduced-motion enabled, THE App SHALL disable all GSAP animations, 3D tilt effects, and CSS transition animations, displaying final states immediately with content visible
2. THE App SHALL support full keyboard navigation with visible focus indicators (2px purple ring with 2px offset) on all interactive elements, following logical reading order
3. THE App SHALL use semantic HTML headings (h1-h4) in proper hierarchy throughout the page with exactly one h1 element
4. THE App SHALL provide ARIA labels on all icon-only buttons and navigation elements that lack visible text labels

### Requirement 12: Error and Loading States

**User Story:** As a user, I want clear feedback when operations are loading or when errors occur, so that I never feel confused or stuck.

#### Acceptance Criteria

1. WHILE an API request is in progress, THE App SHALL display a spinning icon and cycling message text within the triggering button, cycling to the next message every 2 seconds, and SHALL disable the button to prevent duplicate submissions
2. IF an API request fails, THEN THE App SHALL display a descriptive error message (stating what operation failed and that the user can retry) in a red-themed glass notification card, without exposing internal error details or API keys
3. IF an API request fails, THEN THE App SHALL revert the application to the state immediately before the failed request was initiated and SHALL preserve all user-entered input data so the user can retry without re-entering content
4. THE App SHALL never render raw error objects, stack traces, or API key values in the UI

### Requirement 13: Hackathon Demo Optimization

**User Story:** As a hackathon presenter, I want the full demo flow to complete smoothly within 2 minutes, so that I can showcase the app effectively within judging time limits.

#### Acceptance Criteria

1. THE App SHALL support a complete Demo_Flow from hero landing through score display without page reloads or navigation away from the single page, where all user-initiated steps are completable within 120 seconds assuming API responses return within 5 seconds each
2. WHEN transitioning between sections (workspace → results → questions → score), THE App SHALL smooth-scroll to the target section within 800 milliseconds using animated scrolling
3. THE Hero_Section SHALL complete its entry animation (StrokeText draw + floating cards appear) within 2.5 seconds of page load
4. THE App SHALL display the thematic message "Generation is not learning." transitioning to "Understanding is." as a text element visible in the Hero_Section at a minimum font size of 16px, with the transition completing within 1.5 seconds
5. WHEN the Demo_Flow reaches the score-section, THE App SHALL display the final score with an animated count-up that completes within 1.5 seconds

### Requirement 14: Security Constraint

**User Story:** As a developer, I want to ensure no sensitive configuration is exposed to the browser, so that API keys remain secure.

#### Acceptance Criteria

1. THE App SHALL make all LLM API calls exclusively through the backend endpoints (/api/simplify, /api/questions, /api/evaluate) and SHALL NOT send API keys, secret tokens, or backend-only environment variables in any response body, response header, or frontend source code delivered to the browser
2. IF an error response from the backend contains sensitive information (API keys, secret tokens, internal server paths, or stack traces), THEN THE App SHALL replace the sensitive content with a generic error message indicating the failure category before displaying it to the user
3. WHEN the frontend application is built or served, THE App SHALL exclude all server-side secret values from the bundled frontend assets such that no API key or secret token appears in any file served to the browser
