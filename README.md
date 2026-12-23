# Data Detective

**Data Intelligence Bureau — Investigate. Analyze. Uncover the Truth.**

Data Detective is a browser-based educational game that combines detective storytelling with applied data analytics and statistics. It is designed for students and professionals who want to practice evidence-based business problem-solving.

**Release: v2.5 — Bureau Intelligence**

## Play the game

Play online: [Data Detective](https://cecilobaid.github.io/data-detective/) (the hosted version updates when this release is deployed).

Or run locally:

1. Clone or download this repository.
2. Open `index.html` in a modern web browser.
3. Select Case files and start the first investigation.

No package installation, backend server, or API key is needed for this version.

## What you can investigate

| Difficulty | Case | Analytical focus |
| --- | --- | --- |
| Beginner | The Revenue Puzzle | Revenue trends and conversion rates |
| Beginner | The Missing Guests | Hotel occupancy and cancellation analysis |
| Beginner | The Inventory Discrepancy | Inventory reconciliation and data quality |
| Intermediate | The Customer Exodus | Customer churn, segmentation and relative risk |
| Intermediate | The Marketing Mystery | Attribution, experimental evidence and profitability |
| Intermediate | The Suspicious Transactions | Outliers, z-scores and screening performance |
| Advanced | The Forecast Failure | Forecast evaluation, bias and error metrics |
| Advanced | The Pricing Puzzle | Regression, correlation and residual analysis |
| Advanced | The Misleading Experiment | Hypothesis testing, confidence intervals and selection bias |
| Expert | The Corporate Mystery | Integrated financial, operational and statistical investigation |

Each case contains six investigation stages and ten scored analytical challenges. Players examine fictional datasets, compare evidence, develop hypotheses, write findings and submit the investigation. All six stages are open within an investigation; players may move backward and forward freely. To submit and unlock the next case, every scored stage must be mastered. The total career reward is 20,000 XP: Beginner 500 per case, Intermediate 1,000, Advanced 3,000, and Expert 6,500. Repeat mastery does not grant duplicate XP.

## Features

- Dynamic fictional evidence variations with consistent relationships across tables.
- Interactive data tables, filters, charts, and analytical questions.
- Evidence notes, hypothesis lab, and printable intelligence reports addressed to DG Cecil, Director General, with selectable charts and evidence tables.
- Filtered evidence exports to Excel (.xlsx), CSV, and print/save as PDF.
- Simulated intelligence dispatches, credibility assessment and scripted Director General guidance.
- Case-linked field notebook and personalized Detective profile.
- Sequential case unlocking, rank progression and clearance levels.
- Animated mission invitations with mouse, keyboard, touch and reduced-motion support.
- Browser-based progress persistence using localStorage.

## Technologies

HTML, CSS, JavaScript, Git and GitHub.

This application is intentionally frontend-only. Scoring and evidence generation run in the browser, and progress is saved locally to the browser's storage. It does not use a shared database, accounts, real email, or server-side score validation. Reports are not transmitted to anyone. Players can inspect or alter client-side state; this version is suitable for educational practice, not secure assessment or competitive rankings. Moving to a hosted website creates a different storage context from the local file, so existing local progress will not automatically transfer.

All game datasets and business scenarios are fictional. The game is not intended to process private or employer-owned data.

## Mobile roadmap

The website uses a responsive layout. Installable web-app packaging (PWA) and native iOS/Android store distribution are planned future work, not part of this release.

## Repository guide

- [Architecture](ARCHITECTURE.md)
- [Changelog](CHANGELOG.md)
- [Testing guide](TESTING.md)

## About the project

Designed and developed by **Cecil Obaid**, B.S. Data Science student at Arizona State University, with an MBA and a B.S. in Mathematics & Statistics.

The project combines Cecil's business-domain knowledge, product requirements, visual design decisions, iterative functional testing and AI-assisted code implementation. It is part of his portfolio of applied data science and operational analytics applications.
