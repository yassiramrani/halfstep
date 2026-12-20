# Halfstep Live

**Which fraction should the whole class see next?** Two learners vote for 3/8 over 2/3. One might compare top numbers. The other might compare bottom numbers. Ask about 1/3 and 1/2. Matching tops predict Equal, while bigger bottoms predict 1/3. Invite both learners to explain.

![Live classroom](docs/screens/home.png)

## Run it

Use Node.js 22 or newer. Tested with 24.19.0. From the Halfstep-Live directory, run `npm start` and open http://127.0.0.1:4190. No installs, API keys or external model calls are needed.

- **One screen** — Choose **Try a simulated class**. Start, play responses, review and ask Balanced. Repeat through five rounds. Expand an alias. Confirm groups, play responses at each step, then download the aggregate JSON. Simulation labels stay visible.
- **Three sessions** — Create a room. Open the same address in two fresh browser profiles or independent tabs opened directly. Duplicating a tab may copy its session. Join by code before the first question. Open **Projector** from the teacher view. Only project that tab. On the two learner screens, choose the larger top and larger bottom respectively, choosing Equal on ties. Keep asking Balanced. Review the evidence and confirm when ready.
- **Multiple devices** — On an isolated trusted network, use PowerShell `$env:HOST="0.0.0.0"` then `npm start`. Open http://HOST-IP:4190 on all devices, replacing HOST-IP with the computer's LAN IPv4 address. Use this address for the teacher too. Stop with Ctrl+C. Use loopback for a solo demonstration.
- **Lesson** — Each learner answers privately. One partner chooses a strip. The second matches the length using twice as many pieces. Try 2 sixths and then 4 sixths for 2 thirds. Ask what stayed constant. Complete a fresh check, discuss both answers, download if needed and erase the room.

![Architecture](docs/architecture.png)

## How a class chooses

[model.js](model.js) updates probabilities for five comparison rules and guessing. A predicted response has likelihood 0.88, each alternative 0.06 and a guess 1/3. Skips and absences contribute no evidence. The teacher sees a rule suggestion only at posterior probability ≥90% with a Bayes factor ≥100 versus guessing. Everything else stays unresolved. These are uncalibrated modeling choices. Ask learners to explain and never use suggestions for grades or placement.

[policy.js](policy.js) computes mutual information between rule and answer for each learner. It groups provisional leaders at ≥50% for scoring only, pooling others. It compares the class mean to an equal blend of that mean and the lowest group mean. Among 990 pairs, equivalent prediction patterns share scores, so the first unused low-cost representative suffices. The teacher can override, inspect an individual alternative or stop after any review, up to eight rounds.

**Concrete tradeoff.** With five simulated fraction-size strategies and one larger-numerator strategy after 2/3 vs 3/8 and 1/2 vs 2/3, maximizing the mean picks 1/2 vs 2/4 (mean 0.452 bits, lowest group 0.140). Balanced picks 1/2 vs 1/3 (0.378 and 0.317). It spends some average information to raise the minimum. This is an expected score.

[rooms.js](rooms.js) pairs neighbors sorted by displayed rule, so odd groups can cross boundaries. A final unpaired learner takes both roles. Checks exclude previously asked pairs and alternate equivalent and unequal items by join order. Items can recur across learners. Only learners answering both count toward paired results. These items vary in difficulty.

## Evidence and limits

Run `npm test` and `npm run evaluate`. For optional browser reproduction install Chrome and run `npm install --no-save --package-lock=false playwright@1.62.1` then `npm run test:browser` in a disposable copy. It replaces screenshots with fresh simulated aliases and codes.

[Build and browser evidence](docs/BUILD.md) · [Raw evaluation](docs/evaluation.json) · [Teacher](docs/screens/groups.png) · [Partners](docs/screens/partners.png) · [Check](docs/screens/report.png)

Seed 20261220. Each mix has 100 simulated classes of 12 with seven questions per policy, including the shared opener. The two policies use the same random draws. Each results column shows correct / incorrect / unresolved counts out of 1,200.

| Mix | Class mean | Balanced | Different questions out of 700 |
|---|---|---|---|
| Mixed | 397 / 3 / 800 | 397 / 1 / 802 | 236 |
| Eight of twelve use larger numerator | 478 / 0 / 722 | 478 / 0 / 722 | 206 |
| Guessing | 0 / 2 / 1198 | 0 / 2 / 1198 | 372 |
| Switch after three, scored against final rule | 14 / 35 / 1151 | 15 / 28 / 1157 | 200 |

Both identified 163 of 400 minority strategies in skewed classes. Balanced changed selections without a clear accuracy advantage. Most cases remained unresolved. Switching broke the fixed-rule assumption. Simulations mostly use the same noise assumptions as inference. No classroom trial, real student data or teacher feedback is represented.

**Demo boundaries** — English only. HTTP on a trusted network. No internet-facing security, identity verification, transport encryption or persistent recovery. Anyone with the code can join a lobby. Keep session tokens and projector links private. Refresh in the same tab to reconnect. A lost tab can leave a missing partner. The teacher can proceed past missing responses. Small aggregate counts may reveal choices. Use fictional examples only. Rooms expire after 90 minutes or on server exit or teacher erasure. Downloads remain with the teacher.

## Origin and credits

ForgeHacks December 2026, AI + Education. [Pre-event prototype](https://github.com/yassiramrani/halfstep/tree/1b2bd1c1c23bc466a673517ca1142a991490b059) included a single-browser simulation, individual model and bank, strips, check, export, tests and preview. This version reuses model.js, vector art and assets. The server, room lifecycle, three interfaces, group selection, shared lesson, paired report, evaluation and browser walkthrough were built December 20. See [model background](https://github.com/yassiramrani/halfstep/blob/1b2bd1c1c23bc466a673517ca1142a991490b059/docs/MODEL.md). OpenAI Codex assisted development, tests and materials. Fontsource subsets and licenses are in [assets](public/assets).
