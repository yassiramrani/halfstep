# Event work log (UTC)
- 2026-12-20 21:25 — Verified Devpost overview, dates and rules. Checked private origin/main at 1b2bd1c. No local changes in that checkout. Build window opened at 17:00 UTC.
- 2026-12-20 21:26 — Created a separate live project. Reused the baseline model.js (SHA-256 BCE432A39ECF11F75540BE912FBC3C221BBC7AB60D3F4FAB92C46B6C6F5927BF), fonts with licenses and original vector art. No previous student records or classroom code imported.
- 2026-12-20 21:27–21:31 — Implemented group scoring, in-memory rooms, teacher review, anonymous learner and projector views, strip collaboration, private checks, CSS and scripted evaluation.
- 2026-12-20 21:32–21:36 — Fixed an orientation error in the browser test. The opening pair has the reverse presentation of its bank equivalent. Passed the walkthrough, then repeated from an independent copy including keyboard join, unknown code and empty lobby checks. Eight Node tests passed. Repeated evaluation output was byte-identical. Assembled a locally narrated video using screenshots and Microsoft Zira Desktop.
- 2026-12-20 21:37 — Completed setup, architecture and evaluation notes. UTC times above correspond to 22:25–22:37 in Casablanca.

## Browser evidence

Chrome 158.0.8127.108 on one machine. Three separate browser contexts with a teacher at 1440 × 960, two touch-emulated learners at 390 × 844 and 320 × 720, and a separate projector tab. The test used real HTTP and scripted responses. No physical phones, classroom network, or human feedback were tested.

1. [Join](screens/room.png) and refresh one learner. [Both vote for 3/8](screens/projector.png). The projector omits the roster.
2. [Both policies suggest 1/3 vs 1/2](screens/recommend.png). The scripted numerator rule chooses Equal and the denominator rule chooses 1/3. After six rounds [two groups appear](screens/groups.png).
3. Confirm, take the first check and [build 2/3](screens/build.png). [Reject 2/6](screens/retry.png), [accept 4/6](screens/proof.png) and synchronize one board.
4. Submit [a fresh check](screens/feedback.png). The aggregate export verified two paired responses, zero missing, zero correct before and two correct after. The second responses were deliberately scripted as correct. Erase and verify return to the join page. Test the separate six-person simulation.
