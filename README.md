# HYDRA Accounting — functional rebuild

This rebuild replaces the original placeholder pages with a working browser-based practice application.

## Implemented in this version
- 7 divisions and 28 learning objectives, each with concise topic notes, an example and an original practice prompt.
- Topical question bank with original practice questions, marks, suggested answers and explanations.
- Paper-style statement workspace with configurable organisation/account type: sole trader, partnership, limited company, manufacturing, club/society and incomplete records; separate SOFP templates for sole traders, partnerships and companies.
- Partnership partner names and profit-sharing ratio controls.\n- Custom adjustment rows with editable descriptions, amounts and treatment (other income, expense, cost of sales or expense reduction) that feed into the profit calculation.
- Live calculations for gross profit, profit, partnership residual profit and profit shares, manufacturing cost of production, club surplus/deficit and incomplete-records profit.
- General journal entry builder with debit/credit totals and balancing difference.
- Ledger movement builder with debit/credit totals and balance.
- Trial balance builder with debit/credit totals and balancing difference.
- Past-paper search filters for year, session, syllabus and paper type. The filter is a search aid and does not falsely claim a specific PDF is available.
- Topic progress list (browser session only; no accounts/database required).
- Responsive light-blue, white and charcoal design. No spreadsheet grid interface.

## Important accounting limitation
The statement workspace is a guided practice calculator, not an examiner-grade accounting judgement engine. The student selects and enters the figures from the question. Calculated totals are transparent arithmetic checks. A balanced journal/trial balance does not prove every accounting entry is correct. Review each question's instructions and adjustment treatment.

## Run locally
Node.js 18.17+:
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Deploy
Push the project files to the root of the GitHub repository and let Vercel redeploy. Framework: Next.js. Build command: `npm run build`. No environment variables or paid AI API credits are required.

## Past papers and copyright
The past-paper finder links to Cambridge's authorised public archive. It does not download, mirror or republish copyrighted Cambridge PDFs. Public availability varies; some resources may require school access. Topical questions in this app are original HYDRA practice material, not copied Cambridge questions.

## Syllabus note
The topic map follows the 7707 2027–2029 syllabus structure represented in the project's syllabus data. Historical papers from 7110 and earlier 7707 versions should be treated as historical practice and checked against the current syllabus.


## What this rebuild does not claim
- The topical bank currently contains original HYDRA-written practice questions with worked answers. It is not a complete catalogue of verbatim Cambridge topical past-paper questions.
- The past-paper filter is a catalogue/search aid. It does not host the copyrighted paper PDFs or guarantee that each selected year/session/variant is available through Cambridge's public site.
- The workspace currently provides guided calculation templates and basic debit/credit arithmetic checks. It is not a complete automated examiner or a substitute for checking the question's accounting treatment.
- Student progress is in React state for this release and resets when the page is refreshed. Persistent accounts and shared progress need a database/authentication layer, which is intentionally not added to avoid paid services.

## External archive links included in the app
- 7110 yearly archive: https://pastpapers.papacambridge.com/papers/caie/o-level-principles-of-accounts-7110
- 7707 yearly archive: https://accountingbytak.com/caie/o-level
- 7707 topical archive: https://cambridgeassistant.com/topicalpastpapers/7707
- Additional free topical archive: https://www.papersdaddy.com/cambridge/free-topical-past-papers/o-level/accounting-7707
- Cambridge official public selection: https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-accounting-7707/past-papers/
