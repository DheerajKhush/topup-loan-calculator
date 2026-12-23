<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0D1117,100:6C5CE7&height=180&section=header&text=Top-Up%20Loan%20Reality%20Checker&fontColor=ffffff&fontSize=40&desc=Is%20that%20top-up%20offer%20really%20saving%20you%20money%3F&descAlignY=68" alt="Top-Up Loan Reality Checker banner" />

[![React](https://img.shields.io/badge/React_18-6C5CE7?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite_5-6C5CE7?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Recharts](https://img.shields.io/badge/Recharts-6C5CE7?style=flat-square&logoColor=white)](https://recharts.org/)
[![Vitest](https://img.shields.io/badge/tested_with-Vitest-6C5CE7?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

[![License: MIT](https://img.shields.io/badge/license-MIT-6C5CE7?style=flat-square)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/DheerajKhush/topup-loan-calculator/ci.yml?style=flat-square&label=CI&color=6C5CE7)](https://github.com/DheerajKhush/topup-loan-calculator/actions/workflows/ci.yml)
[![Last commit](https://img.shields.io/github/last-commit/DheerajKhush/topup-loan-calculator?style=flat-square&color=6C5CE7)](https://github.com/DheerajKhush/topup-loan-calculator/commits)

**A browser-only calculator that compares keeping your existing loans against rolling them into one top-up loan.**

</div>

## Why

Banks often pitch a top-up loan as a way to lower your monthly EMI. A lower EMI usually means a longer tenure, and the total you pay can go up. This tool puts the numbers side by side: current EMIs and outflow versus one or two top-up tenures, including the processing fee, so the trade-off is visible before you sign.

## Features

- Add any number of existing loans (monthly EMI, months left, pre-closure amount).
- Configure the top-up: interest rate, processing fee, extra cash, and two tenures to compare.
- Side-by-side EMI, total outflow and extra cost versus status quo.
- Charts: outflow comparison, EMI comparison and a month-by-month payment timeline (Recharts).
- SIP what-if: if the EMI saved each month were invested at a chosen return rate, what would it grow to.
- No backend and no tracking. All math runs in the browser.

<!-- > Screenshots are a TODO, see [docs/SCREENSHOT-TODO.md](docs/SCREENSHOT-TODO.md). -->

## Tech stack

React 18, React Router 6, Recharts, Vite 5, Vitest for unit tests. Plain CSS.

## Architecture

```mermaid
%%{init: {'theme':'dark','themeVariables':{'primaryColor':'#6C5CE7','primaryTextColor':'#fff','lineColor':'#6C5CE7'}}}%%
flowchart LR
    M[main.jsx] --> A[App.jsx router]
    A --> L[LandingPage]
    A --> C[CalculatorPage]
    C --> K[Calculator.jsx]
    K --> U[utils/calculations.js]
    K --> R[Recharts charts]
    T[calculations.test.js] -.-> U
```

## Getting started

Prerequisite: Node.js 18 or newer.

```bash
git clone https://github.com/DheerajKhush/topup-loan-calculator.git
cd topup-loan-calculator
npm install
npm run dev
```

The dev server opens at http://localhost:3000.

### The math

```text
EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)     r = annual rate / 1200, n = months
New loan principal = total pre-closure amounts + processing fee + extra cash
Total outflow = EMI * months
SIP future value = C * (((1 + i)^n - 1) / i) * (1 + i)     i = annual return / 1200
```

Unit tests in `src/utils/calculations.test.js` check these against hand-computed values, for example 100,000 at 12% over 12 months gives an EMI of 8,884.88.

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the Vite dev server on port 3000 |
| `npm test` | Run unit tests once with Vitest |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

## Deployment

The app is a static single-page app. `vercel.json` rewrites all routes to `index.html` so `/calculator` works on refresh.

- Vercel: import the repo, framework preset Vite, build `npm run build`, output `dist`.
- GitHub Pages: deployed automatically from `main` by `.github/workflows/deploy.yml`. `vite.config.js` sets `base: '/topup-loan-calculator/'`, the router uses `basename={import.meta.env.BASE_URL}`, and the workflow copies `index.html` to `404.html` so deep links such as `/calculator` work.

**Live:** https://dheerajkhush.github.io/topup-loan-calculator/

## Roadmap

- [x] Multi-loan input and two-tenure comparison
- [x] Outflow, EMI and timeline charts
- [x] SIP what-if on the saved EMI
- [x] Unit tests for the calculation helpers
- [ ] Use the shared `calculations.js` EMI helper inside `Calculator.jsx` (it has its own copy)
- [ ] Live deployment and screenshots
- [ ] Persist inputs in localStorage

## Disclaimer

Figures are indicative estimates, not financial advice. Real offers depend on lender policy, eligibility and other charges. Confirm with your lender.

## License

[MIT](LICENSE)

---
Built by [Dheeraj Khushalani](https://github.com/DheerajKhush) · [LinkedIn](https://www.linkedin.com/in/dheeraj-khushalani) · [Medium](https://medium.com/@dheerajkhushalani2000)
