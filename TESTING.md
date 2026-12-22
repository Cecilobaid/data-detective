# Testing — Data Detective v2.4

## Development verification completed

During development, Chromium browser automation exercised the v2.4 package against the v2.3 baseline.

- Compared generated case configurations for 40 case/seed combinations (ten cases and four test seeds); no evidence or challenge configuration differences.
- Completed all ten cases using automated correct-answer inputs and confirmed 5,000 XP after reloading.
- Verified that each mission question was unique and that hover reveals did not change case-card height.
- Verified mouse hover, keyboard focus, Enter, Escape, and touchscreen tap interactions.
- Checked case-list horizontal overflow at viewport widths 390, 560, 760, 900, 1100 and 1366 pixels and title alignment at desktop widths.
- Confirmed that prefers-reduced-motion disables the mission reveal animation.

These checks are regression tests of functionality, not proof of comprehensive accessibility, statistical validation, security or cross-browser compatibility. The owner separately reviewed the local Windows presentation and approved the v2.4 visual identity.

## Manual pre-release checklist

Run these checks on a fresh browser profile and again on the published site.

- [ ] Headquarters loads without errors; navigation links open the correct screens.
- [ ] Case 001 is available and remaining cases are initially locked.
- [ ] Hover over case titles; check that the transmission is readable and dismisses correctly.
- [ ] Navigate by Tab; test Enter and Escape.
- [ ] Test tap interactions on a phone.
- [ ] Start the first case, filter evidence, compare metrics and enter draft notes.
- [ ] Submit an incorrect stage answer and verify that progression remains locked.
- [ ] Submit all correct stage answers and verify the next stage unlocks.
- [ ] Reload and verify that the same evidence, stage and saved draft are retained.
- [ ] Start a new variation and confirm that the attempt resets, data changes, and earned XP is retained.
- [ ] Finish and submit a case; confirm that 500 XP is credited once and the next case unlocks.
- [ ] Re-master a completed case and verify that duplicate XP is not awarded.
- [ ] Print or save an investigation report to PDF and check its formatting.
- [ ] Check browser console for errors.
- [ ] Test the hosted app in regular browsing, reload and then close/reopen the browser to verify persistence.
- [ ] Test incognito separately as a new player; do not expect progress to remain after all private windows close.

## Publication review

Before public deployment, verify the repository contains only intended application files and documentation. Confirm fictional sample datasets, absence of private information and credentials, and accurate project/version information. After publishing, test the actual HTTPS URL before adding it to the public portfolio.

## Known limitations

This is a frontend-only educational game. Browser state and grading are not authoritative; client-side values can be modified. Authentication, centralized progress, secure grading and shared leaderboards are outside the v2.4 baseline.
