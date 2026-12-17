# Design

The page is a landscape cut from card, and you walk down through it: hills at dawn, a hill of working months, a mountain pass, then a table of project cards, and ridges again down to the ground at the end.

## The three models

| Where | What it is | Made of |
| --- | --- | --- |
| Opening | Thirteen sheets standing one behind another. Pull the sun down and the sky, the sheets and the shadows go through sunset into night. | Shapes drawn by hand in `lib/hills.ts`: low under the words, a summit for the flag, a valley for the sun |
| Where I've worked | A hill with one sheet for every month of work, coloured by job | The start months in `data/site.ts`. It grows by itself |
| Milemarker Labs | Bali Pass, one sheet for every 110 m. Scrolling follows the trail, and a milestone goes up for each product, capped in that product's colour. Heights are 2.1 times true | Public elevation tiles and the route Expeditions measured, cut by `scripts/bali-pass.mjs` |

If WebGL is missing, the opening keeps its flat SVG hills, which come with the page and have the same shapes. The career hill is drawn flat from the side, and the lab keeps its words and screens on plain cobalt.

## The projects

Three cards, two above a wide one, each in a colour from that project's own site. A card leans towards the pointer and its pictures lift off it, while the others step back. Opening one grows the card itself into a page about the project, with its pictures travelling along (the View Transitions API, or a plain dialog where that's missing). The idea comes from Aceternity's Layout Grid, 3D Card Effect and Focus Cards, rebuilt here in plain CSS. The pictures hold still.

## Rules that hold it together

- **It's card, not clay.** Flat colour, square edges, one shadow.
- **Cobalt means Milemarker Labs.** The flags, and the lab's section. Nothing else is blue.
- **The sun is the day and night switch.** Pull it, click it, or press Enter on it. The footer has the same switch in words.
- **Things move when asked to.** The pointer, scrolling and dragging move the models. Only the clouds over the pass move by themselves, and with reduced motion they stand still.
- **No personal stats.** The page shows design and building, not training numbers.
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
