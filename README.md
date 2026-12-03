# HYDRA Accounting

A new, independent Next.js starter for a Cambridge O Level Accounting practice website. It does not modify the previous ATLAS project.

## Included in this first build
- HYDRA light-blue / charcoal / white interface
- Dashboard and navigation
- Topic map for all 28 learning objectives in the Cambridge 7707 2027–2029 syllabus
- Searchable syllabus divisions
- A first interactive sole-trader income statement practice template
- Live arithmetic calculations in the browser (no AI API and no paid API credits)
- Past-paper archive landing page with links to Cambridge's official resource pages
- Notes/revision section placeholder

## Important scope notes
This is the first working foundation, not the finished full platform. The other statement formats (partnership, limited company, manufacturing, clubs/societies and incomplete records), detailed topic notes, original topical question bank, ledger/journal practice and comprehensive paper metadata still need to be built and verified.

The past-paper page links to official Cambridge sources. Cambridge papers and mark schemes are copyrighted; do not bulk-copy or republish them without permission. Public Cambridge pages provide only a selection; school resources may require School Support Hub access.

## Run locally
Requires Node.js 18.17 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel
1. Create a new GitHub repository named `hydra-accounting`.
2. Upload the contents of this folder to the repository root (not the enclosing folder).
3. In Vercel, choose **Add New → Project**, import `hydra-accounting`, and deploy.
4. Framework preset: Next.js. Build command: `npm run build` (default). No environment variables are needed.
5. In Vercel project settings, add `hydra-accounting.vercel.app` if that deployment name is available. Vercel controls availability.

## Syllabus source
Cambridge International, O Level Accounting (7707), 2027–2029 syllabus:
https://www.cambridgeinternational.org/Images/718213-2027-2029-syllabus.pdf

Official subject page and past papers:
https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-accounting-7707/
https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-o-level-accounting-7707/past-papers/
