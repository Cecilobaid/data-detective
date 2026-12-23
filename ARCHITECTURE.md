# Architecture — Data Detective v2.5

## Overview

The baseline is a static, single-page web application. It can run from a local file or a static hosting service. It has no external runtime dependency.

| File | Responsibility |
| --- | --- |
| `index.html` | Navigation, case cards, workspace, evidence and report interfaces |
| `style.css` | Responsive layout, brand tokens, title disclosures, animation and print presentation |
| `script.js` | Case configuration, generated evidence, challenge grading, progression, persistence and UI rendering |
| `fonts/` | Bundled Inter and Space Grotesk fonts and license texts |
| `RELEASE-TEST.cjs` | Node-based mock-DOM regression tests |

## Application flow

```mermaid
flowchart TD
    A[Headquarters] --> B[Case files]
    B --> C[Mission briefing]
    C --> D[Evidence collection]
    D --> E[Data exploration]
    E --> F[Hypothesis testing]
    F --> G[Investigation findings]
    G --> H[Mission debrief]
    H --> I[Case-specific XP and next case unlock]
    D <--> J[Browser state]
    E <--> J
    F <--> J
    G <--> J
    H <--> J
```

## Evidence and scoring

Case-specific generation functions construct synthetic evidence and corresponding challenge answers. A stored 32-bit seed reproduces the same evidence variation and shuffled answer options when the player resumes an attempt.

Each case has ten auto-graded questions worth 50 points each. Numeric questions use defined tolerances. Choice questions compare the selected answer to the generated answer key. Independent stage mastery checks require correct responses to all scored questions in each stage. Stage navigation is unrestricted within the current case; final submission still requires 100% mastery of every scored stage. Written notes, hypotheses and reports are educational records, not automatically graded text.

Submitting a perfect case unlocks the next investigation. Case rewards are 500, 1,000, 3,000 and 6,500 XP by tier, totaling 20,000 XP. Replaying a previously mastered case does not earn duplicate XP. Starting a new variation resets the current attempt while retaining the historical best and rank.

## Data persistence

The application stores player state as JSON in browser localStorage using the key `data-detective-v01`. Saved state includes the profile, case seeds, stage checks, responses, notes, reports, intelligence receipts and mastery history. Storage failures fall back to session-only behavior.

The storage is tied to the browser and origin. Private browsing and clearing site data can remove progress; switching devices or moving from local files to an HTTPS site does not synchronize it.

## Security model and limitations

- All logic and answer keys are delivered to the browser and can be inspected.
- Browser storage and client-side scoring are not tamper-resistant.
- There is no login system, cloud database, shared leaderboard or server-side validation.
- The application uses synthetic evidence. Users should avoid entering sensitive or identifying information into notes.
- Printable evidence and intelligence reports use the browser's print dialog; the player can save to PDF. Excel and CSV are generated locally from the selected data.
- Intel receipts, credibility assessments and field notes are persisted locally. Director General dispatches and advice are simulated, not network communications.
- Report generation dates reflect the local browser date; reports are addressed to the fictional Director General but are not transmitted.

## Future architecture (proposed, not implemented)

A future backend could use authentication, a database (for example Firestore), and server-side APIs for authoritative attempt generation, answer validation, XP and progression. Answer keys should remain server-side. Database access must be scoped to the authenticated user, and server-side rules should prevent duplicate awards and unauthorized state changes.

Cloud deployment should include usage monitoring, cost controls, access rules, testing and a privacy review before collecting real user data.

## Visual identity

The controlled palette is Midnight Navy (#080F1C), Deep Navy Slate (#172337), Steel Blue (#465973), Intelligence Amber (#F59E0B), Analytical Teal (#14B8A6) and Pure White (#FFFFFF). Secondary text uses white opacity. The mission transmission uses a brief pulse, teal scan and a centered reveal; motion is disabled when reduced motion is requested.
