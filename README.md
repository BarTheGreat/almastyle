# AlmaStyle

Design your actual dorm room in 3D before move-in, with an AI stylist that works within your budget.

**[Try it in your browser](https://barmerin.com/work/almastyle/demo/)** or [watch the walkthrough](https://barmerin.com/work/almastyle/).

Won the Google Antigravity Hackathon at Bentley University, October 2026. Built in one day by Michael Fabiano Jr., Michael Shehata, Thomas Solarino and Bar Shalev Merin, directing AI coding agents.

## What it does

- **Your room, to scale.** Pick your school, hall and room. The furniture your school provides is already in it.
- **A stylist you talk to.** Type "I like Star Wars", "make it cozy" or "loft the bed" and the room changes in front of you.
- **Real products and a running total.** Each piece goes on a buy list with its price, checked against your budget and Bentley's housing rules, like the 700-watt microwave limit. Prices marked "est." are estimates.
- **Look around.** Orbit the room, open the floor plan, or walk through it in first person, day or night.
- **Share it.** Export Plan gives you a link that opens your exact room. The room is stored in the link itself, so there's no account or server.

## How it works

It runs entirely in the browser.

| Part | Where |
| --- | --- |
| The 3D room | `src/components/RoomCanvas3D.jsx` (Three.js) |
| The stylist | `src/services/designAgent.js`: a rule-based agent that reads what you type, then picks a style, a layout and products, and applies them step by step |
| What fits where | `src/utils/roomPhysics.js`: walls, surfaces, collisions and layouts |
| Products and rooms | `src/data/` |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # a static site in dist/, which works from any folder
```

[DEMO.md](DEMO.md) has a script for showing it to someone.

## Limits

- Room details are real for Bentley's Miller Hall. Other schools start from the same 10' × 12' single, and Bentley's housing rules.
- Planning with a roommate isn't built yet: the studio shows a single.
- The stylist follows rules, not a language model, so it does best with the kinds of requests in DEMO.md.
