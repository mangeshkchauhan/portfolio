# Design

The page is a landscape cut from card. Everything in 3D is made of real numbers, and each model says what they are.

## The three models

| Where | What it is | Made of |
| --- | --- | --- |
| Opening | Thirteen sheets standing one behind another. The back one is 7-day training load, the front one 42-day fitness, and the rest ease between them. | The last 90 days of [Coach's public journal](https://coach.milemarkerlabs.com/mangesh), asked for again at most once an hour |
| Where I've worked | A hill with one sheet for every month of work, coloured by job | The start months in `data/site.ts`. It grows by itself |
| Milemarker Labs | Bali Pass, one sheet for every 110 m, with the route on top. Heights are 2.1 times true | Public elevation tiles and the route Expeditions measured, cut by `scripts/bali-pass.mjs` |

If Coach can't be reached, the opening uses `data/training.json` and the caption gives the date it ends. If WebGL is missing, the opening keeps its flat SVG hills, which come with the page and are drawn from the same numbers (`lib/hills.ts`), and the career hill is drawn flat from the side.

## Rules that hold it together

- **It's card, not clay.** Flat colour, square edges, one shadow.
- **Cobalt means Milemarker Labs.** The flags, and the lab's section. Nothing else is blue.
- **The sun is the day and night switch.** The footer has the same switch in words.
- **Things move when asked to.** The pointer, scrolling and dragging move the models. Nothing loops, and with reduced motion nothing glides.
- **No claims without a source.** Figures come from the CV. A quote needs a name and a project beside it.

## Colour

| Name | Day | Night | Where |
| --- | --- | --- | --- |
| Sky | `#ffd2bd` | `#1b1440` | Opening |
| Page | `#ffebe2` | `#1a0e2b` | Reading |
| Ink | `#34122f` | `#fbeee6` | Text. By day, also the nearest hill and the footer |
| Rose | `#a32c52` | `#ffab8a` | Figures |
| Cobalt | `#2c50e6` | `#1d38b4` | Milemarker Labs |

The hills run from `DAWN` or `NIGHT` in `lib/hills.ts`. The flat ones repeat those colours at the end of `app/globals.css`.

## Type

Alegreya for headings and names, Alegreya Sans for everything else. No labels above headings and no capitals for emphasis.
