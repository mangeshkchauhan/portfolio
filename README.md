# mangeshkumar.in

My portfolio. Next.js, three.js and plain CSS.

```bash
bun install
bun run dev
bun run build
bun run typecheck
bun run lint
```

## Where things are

| | |
| --- | --- |
| `data/site.ts` | Every word on the page: jobs, the lab, projects, contact |
| `components/` | The sections |
| `lib/scenes/` | The three 3D models |
| `app/globals.css` | Colours, type and layout |
| `docs/design.md` | Why it looks the way it does |

## Changing things

- **A new job:** add it to the top of `work.jobs` in `data/site.ts`, and give it a colour in `components/career.tsx`.
- **The résumé:** replace `public/resume.pdf`.
- **The address:** set `NEXT_PUBLIC_SITE_URL`. It's `https://mangeshkumar.in` otherwise.
- **A project:** add it to `projects.items` in `data/site.ts`, with pictures of its page in `public/screens`: `<name>-wide-720.webp`, `<name>-wide-1440.webp` (16 by 10) and `<name>-phone.webp`.
- **The Bali Pass model:** `node scripts/bali-pass.mjs <path to the Expeditions checkout>`.
- **The share image:** `app/opengraph-image.png` is a capture of the opening at 1200 by 630.
