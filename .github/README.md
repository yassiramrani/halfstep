# Halfstep Live

**ForgeHacks December 2026 · AI + Education · Solo project by Yassir Amrani**

Two learners pick 3/8 over 2/3. Are they comparing top numbers or bottom numbers? Ask about 1/3 and 1/2. Halfstep Live helps a teacher choose the next comparison, inspect competing explanations and invite partners to build a shared fraction strip.

[Open the live project and full setup](../Halfstep-Live/README.md) · [See the classroom architecture](../Halfstep-Live/docs/architecture.png) · [Review the evidence](../Halfstep-Live/docs/BUILD.md)

![Halfstep Live classroom](../Halfstep-Live/docs/screens/home.png)

## Try the classroom

With Node.js 22 or newer, run these commands from the repository root.

```sh
cd Halfstep-Live
npm test
npm start
```

Open http://127.0.0.1:4190 and choose **Try a simulated class**. For a multi-session demo, create a room and enter its code in two independent browser profiles. Only project the separate projector view. Use fictional examples on a trusted network.

## What changed during the event

The [December 13 prototype](https://github.com/yassiramrani/halfstep/tree/1b2bd1c) contains the original individual model, illustrations and single-screen lesson. The root app and its README preserve that snapshot.

On December 20 I added teacher rooms, anonymous joining, a group question policy, partner boards, paired checks, a classroom simulation and multi-client browser tests. The [400 simulated classrooms](../Halfstep-Live/docs/evaluation.json) test the selection algorithm. Classroom learning outcomes remain unmeasured.

I used OpenAI Codex for development, testing and presentation materials. The classroom app uses local Bayesian inference and expected information gain.
