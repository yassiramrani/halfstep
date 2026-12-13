# Halfstep · Draft for the team

**Status** · Pre-event copy. Update this document after the event work is verified. Do not submit it as it stands.

**Track** · AI + Education

**One-line pitch** · Two students choose the same wrong fraction. Halfstep picks the question that separates their reasoning and shows each a different example.

## The problem

Imagine two students choosing 3/8 over 2/3. One is looking at the 3 on top, the other at the 8 on the bottom. A teacher sees the same wrong answer twice. Repeating the explanation for both students could leave one of those ideas untouched.

## The prototype

Ask about 1/3 and 1/2. A student looking only at the top numbers might say “equal.” A student choosing the larger bottom number might pick 1/3. The correct answer is 1/2. That split gives the teacher something concrete to ask about.

Halfstep runs this interaction offline. Two fictional students show the idea, and anyone can try an individual session. The app offers a visual example followed by a fresh comparison. It can also leave a pattern unresolved when the evidence is weak.

## How it works

A Bayesian model updates six hypotheses after each answer. The selector scores unused pairs by how much uncertainty their answers are expected to remove. A second check compares a proposed rule against uniform guessing before showing a targeted lesson. A teacher can inspect the weights and compare what other questions would reveal.

## What we tested before the event

On the seeded 12% slip simulation, adaptive follow-ups recovered the programmed rule in 3,851 of 5,000 sessions. Random follow-ups recovered it in 3,236. The active model gave 1,149 inconclusive results in the first experiment. It suggested a rule for 31 of 1,000 simulated guessers in a separate check. No learning outcomes were measured. [Read the methodology](MODEL.md).

## Pre-existing work

Use the disclosure in [EVENT.md](EVENT.md). Replace this instruction with the actual before-and-after record. The live group policy, teacher room, student collaboration and classroom results must stay out of the completed-feature list until built and verified.

## Suggested final video sequence

| Time | What to demonstrate after implementation |
|---|---|
| 0:00–0:15 | Show two identical answers in the new room. Ask which lesson fits. |
| 0:15–0:45 | Reveal the teacher’s group choice, its alternative and the live split. |
| 0:45–1:20 | Complete the collaborative strip exercise from separate student sessions. |
| 1:20–1:50 | Show an unseen check, missing responses and evidence the model can abstain. |
| 1:50–2:15 | Show the measured group-policy comparison, assumptions and one failure case. |
| 2:15–2:40 | Identify exactly what existed before the event and what the team added. Close on the teacher’s next action. |

Only use scenes that actually work. Replace suggested segments with verified footage as needed.
