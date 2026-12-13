# What the model knows

## Why another comparison matters

Pip and Bo choose 3/8 over 2/3. Either the larger top number or the larger bottom number could explain that choice. Asking about 1/4 and 2/5 repeats the ambiguity. With 1/3 and 1/2, the top-only rule predicts equality, the larger-bottom rule predicts 1/3 and the true comparison favors 1/2.

| Candidate after the opening answer | Top rule | Bottom rule | Actual larger fraction | Expected information |
| --- | --- | --- | --- | --- |
| 1/4 or 2/5 | 2/5 | 2/5 | 2/5 | 0.232 bits |
| 1/3 or 1/2 | Equal | 1/3 | 1/2 | 0.734 bits |

Both examples are available in the model inspector. The highest expected gain can be shared by many pairs. Lower denominator cost and then stable bank order break ties.

## Reasoning model

Each practice session starts with the same six hypotheses. The five rules begin at 18% each. Uniform guessing starts at 10%. These weights and the 12% slip probability are explicit engineering choices. No parameter was learned from real student data.

| Hypothesis | Preferred answer |
| --- | --- |
| Fraction magnitude | Compare a × d with c × b for a/b and c/d |
| Larger numerator | Compare a with c |
| Larger denominator | Compare b with d |
| Smaller denominator | Compare d with b |
| Smaller gap | Prefer the smaller number of missing pieces, b − a or d − c |
| Uniform guessing | Assign 1/3 to each response |

The first five rules return Equal on a tie. Each gives probability 0.88 to its preferred answer and 0.06 to each alternative. On a choice, multiply each current weight by its answer probability and divide by the sum. Skips remove a pair from consideration but carry no evidence. The history and model weights are recomputed from the rows, so undo is reversible.

The bank contains 45 written fractions with denominators from 2 through 10. It keeps 1/2 and 2/4 distinct because equality is informative. Each unordered pair appears once. A stable arithmetic permutation varies the left and right placement.

## Selecting the next pair

For each unused pair q, mix the six answer distributions with their current posterior weights. Take the entropy of this mixture, then subtract the weighted mean entropy inside each hypothesis. That difference is mutual information. The implementation uses the symmetry of the five rules to avoid recomputing identical conditional entropies. Tests compare the optimized formula against explicit Bayesian updates on every possible answer.

```text
gain(q) = H(sum_h weight[h] * P(answer | q,h))
          - sum_h weight[h] * H(P(answer | q,h))
H(p)    = -sum_i p[i] log2(p[i])
```

The selector maximizes expected information among unused pairs. It does not optimize a curriculum or claim causal learning gains. This version fixes one opening question for the simulated demo and rotates five alternative openings for individual sessions.

## Knowing when to stop

The strongest rule needs both a posterior weight of at least 90% and a Bayes factor of at least 100 against uniform guessing. The factor equals posterior odds divided by prior odds for that pair of hypotheses. The best possible sequence takes five responses to reach 100. The app stops after eight prompts including skips. If either test fails, it offers a general equal-size-pieces lesson.

A lower initial threshold gave a specific suggestion to 483 of 1,000 uniform guessers in development. That led to the extra evidence check and a longer question budget. On the same seeded development benchmark the new policy did this in 31 of 1,000 cases. Thresholds were selected with this benchmark in view. Treat it as a regression test, not independent validation.

## Reproduce the benchmark

Run `npm run evaluate` to recompute [evaluation.json](evaluation.json). The seed is 20261213. The two policies share the opening comparison, latent rule, random slip draws, belief updates and stopping rule. The baseline selects a uniformly random unused pair after the opener. Each fixed-rule scenario contains 1,000 sessions per rule. The 25% scenario tests a mismatch with the inference model. The separate guessing scenario draws left, equal and right uniformly.

| Simulated responses | Follow-ups | Correct rule | Wrong rule | Inconclusive | Mean questions |
| --- | --- | ---: | ---: | ---: | ---: |
| 12% slips | Adaptive | 3,851 | 0 | 1,149 | 6.40 |
| 12% slips | Random | 3,236 | 112 | 1,652 | 6.78 |
| 25% slips | Adaptive | 2,060 | 5 | 2,935 | 7.26 |
| 25% slips | Random | 1,646 | 157 | 3,197 | 7.42 |
| Uniform guesses | Adaptive | — | 31 | 969 | 7.93 |
| Uniform guesses | Random | — | 20 | 980 | 7.96 |

For 12% slips, 3,851 / 5,000 minus 3,236 / 5,000 gives a **12.30 percentage point** advantage in recovery. At 25% slips, most adaptive sessions end inconclusively. Random follow-ups generate fewer false suggestions on pure guesses. Zero wrong rule selections in one scenario is a sample result, never a guarantee.

## What would count as stronger evidence

The simulator and the model share the same candidate rules. A learner might switch strategies, respond to position, use benchmarks like one half, misread a symbol or explain their thinking in a way outside this model. The optional transfer item is unseen within that individual diagnostic and does not feed back into inference. One correct comparison cannot establish what someone learned. A future study could compare the suggestions against independently coded explanations and measure performance on several delayed questions with appropriate permissions.

## Educational background

- [Incorrect Ways of Thinking About the Size of Fractions](https://link.springer.com/article/10.1007/s10763-022-10338-7) discusses gap and reverse-bias strategies and the difficulty of identifying them. Halfstep’s five rules simplify behaviors for demonstration.
- [The Interplay Between the Natural Number Bias and Fraction Magnitude Processing in Low-Achieving Students](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2020.00029/full) provides background on whole-number interference.
- [Developing Effective Fractions Instruction for Kindergarten Through 8th Grade](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/fractions_pg_093010.pdf) informs the use of a shared whole and number lines.

These sources motivate the task. They do not validate Halfstep’s thresholds, classroom effectiveness or the simulation.
