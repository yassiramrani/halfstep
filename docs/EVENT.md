# Halfstep Live · ForgeHacks build plan

**Planning document written December 13, 2026.** This is a scope proposal. None of the live classroom functionality below is implemented in the pre-event release.

## Timing and scope

The [Devpost overview](https://forgehacks-december-2026.devpost.com/) lists kickoff on December 19 and building on December 20 at noon Eastern. The [schedule](https://forgehacks-december-2026.devpost.com/details/dates) gives December 27 at noon Eastern as the submission deadline. The [rules](https://forgehacks-december-2026.devpost.com/rules) require substantial creation during the event and disclosure of earlier work. Use December 20, 18:00 in Morocco as the conservative start, recheck any updates, and target submission before December 27 at 18:00 in Morocco. A local Codex run has been requested for December 20 at 18:05. It still has to run successfully.

The public entry should center on a new question. **When a whole class makes the same mistake, which one question should a teacher put on the board next, and who needs a different explanation?** The live teacher experience, modeling across a classroom, collaboration and evidence of transfer are the intended project. The earlier single-device exercise is a separate baseline. Eligibility remains the organizers’ decision.

## Exact pre-event disclosure

> Before the hackathon we had a local single-browser fractions prototype built with Codex assistance. It contained an illustrated simulation of Pip and Bo, an individual Bayesian model with five decision rules and guessing, an adaptive question bank, unit strips, an independent check, printable and JSON output, tests, a synthetic policy comparison and a narrated preview. We have preserved a snapshot of that work.

Add a separate paragraph listing only the new work actually implemented and tested during the event. State which code or design elements were reused and link an actual diff or dated build log. Preserve the baseline. Never describe it as newly made during the event.

## Intended event build

Use a separate `outputs/Halfstep-Live` folder. Treat the baseline as read-only reference. Keep a timestamped log as work is done. A short, verifiable project is better than a feature list with unsupported claims.

1. **Run a live room.** Build a server and a teacher console, then create an expiring room. Join from other browser sessions via a short room code and random alias. Give each student a private session handle and protect teacher-only actions. Support reconnection and a clear room close and erase action. No names, emails, camera or accounts.
2. **Choose one shared question.** Implement a new group policy. Estimate the expected information gain for each active student for each allowed pair. Compare picking by mean value against a policy that also rewards gain for the least-served subgroup. Report how the objective changes the actual question. Keep an individual alternative for someone still uncertain. A teacher can override the selection.
3. **Show a live split.** Start with two or more students choosing the same wrong answer. Show only aggregate choices on the projector. Prompt the next comparison after responses arrive. Show group changes on the teacher console as students answer, with a clear unresolved group and private teacher confirmation. Never present an inferred rule as a permanent trait.
4. **Make students explain.** Create a shared strip exercise where one student chooses a partition and another matches the amount using a different denominator. Validate equality with integer arithmetic, synchronize both devices and reveal a short explanation. Include a solo fallback. Keep discussions teacher-led and free of student personal details.
5. **Measure what happened.** Deliver fresh individual comparisons, separate pre-lesson and post-lesson answers, and show paired counts and missing responses. Provide an anonymous aggregate export and a reproducible replay using clearly marked synthetic users in a separate room. Avoid causal learning claims from a short demonstration.
6. **Evaluate the new algorithm.** Compare at least two group policies with the same seeded classes, same question budget, heterogeneous strategy mixes, pure guessing and strategy switching. Report unresolved cases, false suggestions and question counts. Distinguish synthetic data, adult tester observations with consent and any genuine classroom study. Do not recruit or contact anyone automatically.

## Acceptance test for the live project

- Start from a clean copy using documented commands. Open a teacher and at least two isolated student browser contexts. Exercise the real server and messaging path.
- Check that students cannot read another learner’s history or perform teacher actions. Test duplicate responses, stale rounds, reconnection, unknown codes and cleanup.
- Record the actual group choice and alternatives. Complete a collaborative interaction, verify a mathematically equal answer and a non-equal answer, and submit the independent checks.
- Confirm empty, late and inconclusive states, narrow mobile widths and keyboard operation. Make the judge path usable with one laptop and separate tabs.
- Show reproducible checks and exact measurements with limitations. A simulation is evidence about an algorithm, never evidence of student improvement.
- Make a local source archive, architecture diagram, screenshots, concise README, truthful written entry and a new public-ready video under three minutes. Verify the package independently. Keep all materials local until specifically authorized to publish.

## Suggested event sequence

| Morocco date | Intended milestone |
|---|---|
| Dec 19 | Attend kickoff, recheck any changes and registration. |
| Dec 20 after 18:00 | Preserve this baseline. Start the live build and log the work in real time. |
| Dec 21–22 | Exercise the group model, room synchronization and teacher controls. |
| Dec 23–24 | Complete collaborative lessons, transfer checks and replay. |
| Dec 25 | Test with separate devices where available. Record verified results and limitations. |
| Dec 26 | Rehearse, record the new video and verify all public links after authorization. |
| Dec 27 | Submit one project before 18:00. Leave time for upload and link checks. |

## Devpost checklist

- [ ] Verify the current [overview](https://forgehacks-december-2026.devpost.com/) and [rules](https://forgehacks-december-2026.devpost.com/rules), student eligibility and registration. List all actual members, one to four participants.
- [ ] Select AI + Education. Enter title, short description, target users, problem, AI method, evidence, limitations, existing work and event work.
- [ ] Supply a public demo video of at most three minutes showing the new live project, with a working public video URL. The local prototype preview is rehearsal material.
- [ ] Provide an accessible GitHub repository and README, shared with the organizers as required. Verify access separately. Include screenshots and an architecture diagram.
- [ ] Submit only one entry. Keep the confirmation. Watch the registered email for prize communication.

No upload, registration, entry, deployment, GitHub publication or organizer communication is part of this local build.
