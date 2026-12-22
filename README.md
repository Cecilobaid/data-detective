# Data Detective

**Data Intelligence Bureau — Investigate. Analyze. Uncover the Truth.**

Data Detective is a browser-based educational game that combines detective storytelling with applied data analytics and statistics. It is designed for students and professionals who want to practice evidence-based business problem-solving.

**Current baseline:** v2.4 — Intelligence Transmission

## Play the game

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

Each case contains six investigation stages and ten scored analytical challenges. Players examine fictional datasets, compare evidence, develop hypotheses, write findings and submit the investigation. Mastery of each scored stage is required before advancing; a mastered case earns 500 experience points (XP), up to 5,000 XP across all ten cases.

## Features

- Dynamic fictional evidence variations with consistent relationships across tables.
- Interactive data tables, filters, charts, and analytical questions.
- Evidence notes, hypothesis lab, and printable investigation reports.
- Sequential case unlocking, rank progression and clearance levels.
- Animated mission invitations with mouse, keyboard, touch and reduced-motion support.
- Browser-based progress persistence using localStorage.

## Technologies

HTML, CSS, JavaScript, Git and GitHub.

This application is intentionally frontend-only. Scoring and evidence generation run in the browser, and progress is saved locally to the browser's storage. It does not use a shared database, accounts, or server-side score validation. Players can inspect or alter client-side state; this version is suitable for educational practice, not secure assessment or competitive rankings. Moving to a hosted website creates a different storage context from the local file, so existing local progress will not automatically transfer.

All game datasets and business scenarios are fictional. The game is not intended to process private or employer-owned data.

## Repository guide

- [Architecture](ARCHITECTURE.md)
- [Changelog](CHANGELOG.md)
- [Testing guide](TESTING.md)

## About the project

Designed and developed by **Cecil Obaid**, B.S. Data Science student at Arizona State University, with an MBA and a B.S. in Mathematics & Statistics.

The project combines Cecil's business-domain knowledge, product requirements, visual design decisions, iterative functional testing and AI-assisted code implementation. It is part of his portfolio of applied data science and operational analytics applications.
