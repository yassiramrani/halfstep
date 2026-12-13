# Halfstep

**Why did both students choose 3/8 over 2/3?** A score alone can’t tell a teacher which example to give next. Halfstep asks a question that makes competing explanations disagree, then builds a small visual lesson around the evidence.

**Status as of December 13, 2026** · Pre-event prototype for the AI + Education track. Everything in this folder predates ForgeHacks December. The proposed live classroom version is still future work. See [event plan and disclosure](docs/EVENT.md).

![The two simulated students, Pip and Bo, both choose three eighths.](docs/class-demo.png)

## Run it

Double-click [index.html](index.html) in a modern browser. No sign-in, server, package installation, API key or internet connection is needed. Keep the source folders next to the HTML file. You can also generate a single portable file with `npm run bundle`.

1. Open **See the reasoning**. The top and bottom number rules both predict the same initial choice. Switch to **1/4 or 2/5** in the comparison selector. Both rules still predict 2/5.
2. Return to the model’s choice, **1/3 or 1/2**. Close the panel and select **Ask a follow-up**. Pip says equal, Bo picks 1/3 and the correct answer is 1/2. One question separates three responses.
3. Run the extra checks. Inspect each student’s answers in the panel, then compare their fraction strips.
4. Choose **Try it yourself**. Use the buttons or keys 1, 2 and 3. Skips consume a question without changing the model. Undo is available while answering. Try consistently choosing the larger numerator and choose Equal for a tie.
5. Select **Match the pieces** to redivide the strips without changing either amount. Try a new pair without visual help, then inspect, print or export the session. To see the fallback for weak evidence, skip all eight questions in a new session.

The simulated students follow fixed rules. The inference engine receives their answers only. Individual practice uses actual button choices. Refresh to clear in-memory state. Exported JSON and printouts remain wherever you save them.

## Architecture

```mermaid
flowchart LR
    A[Choice or skip] --> B[Bayesian update]
    B --> C{Enough evidence?}
    C -->|No, under eight prompts| D[Score unused pairs by information gain]
    D --> A
    C -->|Yes| E[Counterexample for leading rule]
    C -->|No, limit reached| F[General comparison lesson]
    E --> G[Fraction strips and equal units]
    F --> G
    G --> H[Unseen comparison]
    H --> I[Review, JSON or print]
    B --> J[Inspect weights and alternatives]
```

- [Model](src/model.js) generates all 990 pairs of distinct written proper fractions with denominators 2 through 10. It compares by exact integer products and keeps equivalent fractions as real options.
- [Interface](src/app.js) handles the two simulated students, individual sessions, interactive unit strips, fresh comparisons and local reports. [Art](src/art.js) supplies the original vector characters.
- [Evaluation](scripts/evaluate.js) runs a seeded comparison against uniformly random question selection. [Model notes](docs/MODEL.md) explain the assumptions, failure modes and exact counts.
- [Tests](tests) cover inference, prompt selection, withholding feedback, abstention and the browser flow.

## Evidence

In 5,000 simulated sessions per method with a fixed rule and a 12% chance of answering differently, adaptive selection recovered the simulated rule in **77.02%** of sessions. Random follow-ups recovered it in **64.72%**. Inconclusive outcomes count as misses. The adaptive version asked 6.40 questions on average. It also assigned a rule to 31 of 1,000 simulated uniform guessers. These figures measure the algorithm on generated responses. No real learners have been studied.

## Reproduce

The core scripts only need Node.js 20 or newer. Tested with Node.js 24.

```sh
npm test
npm run evaluate
npm run bundle
```

The optional browser checks use a local installation of Chrome and Playwright Core. The app itself has no runtime dependencies.

```sh
npm install --no-save --no-package-lock playwright-core
npm run test:browser
node tests/browser.cjs Halfstep.html
```

[Raw evaluation results](docs/evaluation.json) are included. The test harness runs the real UI with the browser offline at 320, 390, 768 and 1440 pixels wide. It checks the model panel, demonstration, keyboard practice, skips, undo, visual lesson, independent check and export.

## Limits and credits

This is a conversation aid. Learners can change strategies, reason in unmodeled ways or guess. The model makes no claims about a child’s ability and should never determine grades or placement. There is no student database or classroom server in this prototype. The app is currently in English.

The project was developed with OpenAI Codex assistance. The product AI is a local Bayesian inference and active question selection algorithm. No external AI service runs at inference time. All examples and synthetic responses were generated locally. The included Latin font subsets of Bricolage Grotesque, Nunito and Kalam come from Fontsource. Each font’s license is in [assets](assets). See [model notes](docs/MODEL.md) for educational references.
