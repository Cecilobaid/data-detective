# Testing — Data Detective v2.5

## Automated regression checks

Run `node RELEASE-TEST.cjs` from this directory with Node.js. The tests exercise a mocked DOM; they are not a substitute for a real browser.

Verified during development:

- Seven page destinations and the permanent Detective title.
- Independent mastery checks, free navigation across all six stages, and no early submission.
- All ten cases and weighted rewards, promotions, and 20,000 XP; no duplicate XP on replay.
- Simulated inbox arrival, unread and deferred state, and restored state on reload.
- 32 generated Case 001 data seeds and preserved historical mastery.
- Intelligence report construction, automatic case details, prepared-by name and date.
- Native Excel workbook structure and numeric/text data were independently checked during Preview 8 development.

## Manual pre-publication checks

On the local release and again at the public HTTPS address, confirm:

- [ ] Headquarters, all seven views, and the v2.5 footer load.
- [ ] Case 001 is available to a new player; other cases remain locked.
- [ ] Navigate freely among six stages; early submission is disabled.
- [ ] Check and master scored stages; finish a case and confirm the appropriate reward and next case.
- [ ] Reload and confirm saved draft, case variation and inbox.
- [ ] Try Review Later, inbox reads and credibility notes.
- [ ] Export filtered evidence as Excel and CSV; open files in Excel.
- [ ] Print an evidence report to PDF.
- [ ] Print an Intelligence Report with two charts and verify recipient DG Cecil, date and content.
- [ ] Test keyboard, touch, narrow screens, and reduced motion.
- [ ] Verify the public site in an incognito window as a first-time player.
- [ ] Confirm no private data or credentials are in the repository.

The v2.5 owner reviewed preview screenshots. Full browser-based regression and actual PDF rendering were not independently verified in the development environment for v2.5. The app remains a client-side educational simulation, not a secure examination or competitive ranking service. Progress is local to each browser/origin, not synchronized.
