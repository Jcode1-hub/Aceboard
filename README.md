<img src="public/icon.png" alt="" width="72" />

# AceBoard

AceBoard helps students in Nigeria connect exam preparation with university applications. A student can check entry requirements, choose subjects, work through a lesson, and use practice results to decide what to study next.

**[Explore exams](https://aceboardhq.vercel.app/?page=exams) · [Browse Nigerian universities](https://aceboardhq.vercel.app/?page=college-guide&country=Nigeria) · [Open the student workspace](https://aceboardhq.vercel.app/?app)**

## Try it

1. Open the [JAMB guide](https://aceboardhq.vercel.app/?page=JAMB) and try the sample question. The public guides work without an account.
2. In the university guide, open a school's entry policy and check which subjects your intended course requires.
3. Sign in with Google to use the student workspace. Pick an exam, open a lesson, and try a practice set. Review the explanations and revisit missed questions.

AceBoard has guides for JAMB, WAEC, NECO, IGCSE, SAT, ACT and IELTS. Available lessons, practice sets and mock exams vary by track. Practice results are estimates for study purposes. Check the exam provider or university for official scores and current requirements.

## How it works

The React client uses Vite to load the [public website](src/website/) and [student workspace](src/App.jsx) separately. Firebase Authentication handles Google sign-in. Cloud Firestore stores profiles, bookmarks and progress for signed-in students.

| Design question | Implementation |
| --- | --- |
| When is a JAMB mock complete? | The [paper builder](src/jamb/engine.js) requires 60 English questions and 40 in each of three other subjects from the same year. It skips duplicates and rejects incomplete sets. |
| What happens when a student pauses? | The timer shifts the deadline by the pause duration. A [regression test](scripts/test-jamb-room.js) checks that five seconds of work, a 50-second pause and four more seconds of work count as nine seconds. |
| What does a square on the progress calendar mean? | The [activity history](src/App.jsx) groups attempts and correct answers by date. The streak calculation includes yesterday if the student has yet to practise today. |
| How do questions reach students? | The [content pipeline](src/content/) tracks source, review status and publication eligibility. Read the [content review rules](docs/content-governance.md) before adding material. |

The [exam registry](src/exams/registry.js) defines exam-specific subjects and scoring conventions. The [lesson catalogue](src/learning/catalog.js) organises study material by topic. See the [project walkthrough](docs/maker-portfolio.md) for more detail.

## Run locally

Use Node.js and npm. The project has been tested with Node.js 24.

```sh
git clone https://github.com/Jcode1-hub/Aceboard.git
cd Aceboard
npm ci
npm run dev
```

Open the local URL printed by Vite. Append `?page=exams` for the guides or `?app` for the student workspace.

### Connected services

- **Firebase** — The client reads [firebaseConfig.js](src/firebaseConfig.js). For development with test accounts, use your own Firebase project, enable Google sign-in, authorise the local hostname and configure Firestore with the [project rules](firestore.rules). The defaults can connect to a live backend.
- **Server features** — Vite starts the web client. The [Vercel API routes](api/) and Firebase functions run separately. Keep provider credentials such as `GEMINI_API_KEY` in the server environment. Never put them in client code or a `VITE_` variable.

## Test and build

Run these checks from the repository root.

```sh
npm run test:public-pages
npm run test:public-exams
npm run test:guest-setup
npm run test:content-governance
node scripts/test-jamb-room.js
npm run build
npm run preview
```

The build writes the web client to `dist/`. Preview serves that build locally. These checks cover local behaviour. Google sign-in, cross-device saves and server-backed features need separate testing with configured services.

## Project credits

Judah Kayode designed the study workflows, developed and tested the app, and used Claude and Codex for coding and debugging assistance. Brendan, AceBoard’s co-founder, focuses on outreach.
