# Afonso Calado — Portfolio

Personal portfolio of **Afonso Calado**, a UI and motion designer. This file is the handoff from the Claude chat where the site was built (Oct 30 – Nov 28, 2026): what the site is, how it works, every decision Afonso made along the way, and what is still open. Read it before changing anything.

- Live: https://afonso-calado-portfolio.vercel.app
- Repo: https://github.com/calado04/Afonso-Calado-Portfolio (branch `main`)
- Deploy: Vercel project `afonso-calado-portfolio` (Hobby). **Every push to `main` deploys automatically.** `vercel.json` sets Vite, `npm run build`, output `dist`.

## Who Afonso is (shapes all copy)

- Name on the site is **Afonso Calado**. Never "Beshii" (an early working name he dropped).
- Calls himself a **UI and motion designer**. Designing for **games and live broadcast is his goal, not his current job** — copy must say he is working towards it, never that he is a game or broadcast designer.
- Got into UI by tweaking the UI of **GTA FiveM scripts**, then **Roblox Studio**; now wants it as a career.
- Tools: Figma, Adobe After Effects, Adobe Illustrator, Adobe Photoshop. AI: Claude, ChatGPT, Gemini (Higgsfield was removed at his request).
- Approach in his words: he pictures an idea first, then adapts it to himself, using AI to ease the repetitive work.
- Snowboards — that is why the About section has his two snowboarding photos.
- Contact: afonsocalado06@gmail.com · LinkedIn https://www.linkedin.com/in/afonso-calado-97811b312/ · resume PDF at `public/Afonso_Calado_Resume.pdf` (it includes his phone number; he chose to publish it)
- He writes his own project copy and often sends exact wording: use his text verbatim when he gives it.

## Design direction (decided, keep it)

How the look evolved, so you don't repeat rejected ideas:

1. First version was a heavy "broadcast HUD" theme (timecode, LIVE tally, TV monitors). **Rejected: "too much".**
2. Rebuilt minimal, inspired by **victoriaboyko.com** (he sent screenshots): a short intro paragraph top-left with uppercase nav top-right, name fixed in the header once the intro scrolls away, a fixed bottom bar (year · link · hashtags), compact project tiles that alternate a wide and a narrow rounded rectangle (circles were dropped Dec 9, 2026: they clashed inside the folders) with a big title or number and a few hashtags, very little text.
3. Switched from white to a **dark theme** (deep blue-black `#0b0d13`, soft white ink) for readability.

Rules he has stated:

- Minimal and calm. Not broadcast-styled chrome.
- **No handwritten-looking or italic serif fonts.** One sans: Inter Tight. Barlow Condensed only inside the MLS graphics.
- First person in copy ("I…"), brief, describing what he does — not third person, not a list of tools in the intro.
- Snowboard photos are **rounded rectangles**, not circles.
- The background: inspired by his reference images, but **drawn in code, never the images themselves** (they looked low quality). It starts as a blue dotted-cloud halftone (small square dots, clouds left empty) and fades into a soft blurred blue glow rising from the bottom left into a dark top right. This replaced an earlier halftone → hand-drawn spiral version (Nov 29, 2026). No dots behind the hero text (he couldn't read it). Darker blue, not too many dots.
- Replay preview background: not black, not a pitch — a light-absorbing deep graphite `#15171d`.

## Stack

React 18 + Vite 5, three.js 0.160 (Talpeye showcase only), GSAP 3 (ScrollTrigger, SplitText, `@gsap/react` `useGSAP`), Lenis smooth scroll, one React Bits component (`SplitText`, copied from the React Bits GitHub repo because the registry was unreachable; leave it unmodified). `vite-plugin-singlefile` inlines JS/CSS/photos into `dist/index.html`; `base: './'` so `dist/` also opens by double-clicking `index.html`.

```bash
npm install
npm run dev
npm run build   # dist/index.html + copied /public media; keep dist/ together
```

## Structure

```
src/
  App.jsx                 routes: home | #tonight | #talpeye | #mls | #resume
  data/profile.js         intro, about lines, toolGroups (+ logos), contact   ← edit copy here
  data/projects.js        project tiles (status, shape, visual, tags, href)
  data/tonight.js         Tonight case-study copy
  data/mls.js             MLS case-study copy
  data/talpeye.js         Talpeye case-study copy (draft)
  lib/gsap.js             registers ScrollTrigger, SplitText, useGSAP — import GSAP from here
  lib/signal.js           shared { progress } the background canvas reads (0 halftone sky → 1 soft glow)
  lib/lenis.js, lib/navigate.js, hooks/useRoute.js   tiny hash router + smooth section links
  hooks/useSmoothScroll.js  Lenis driven by gsap.ticker, ScrollTrigger.refresh on fonts/load
  components/background/SkyToGlow.jsx + fields.js   canvas: halftone squares dissolve into a soft blue glow
  components/ui/          Header, FooterBar, ProjectTile, SubjectHalftone (ink cut-outs, drawn from the pre-rendered fields in src/assets/ink), ToolDock (tool icons dock), TonightLogo (SVG)
  sections/               Intro, Work, About, ProjectTonight, ProjectMls (+ CSS each)
  styles/tokens.css       colours, type scale, spacing
public/
  projects/tonight/       loop.mp4, promo.mp4, posters, screens/*.jpg
  projects/mls/           scoreboard.html, scorer.html, replay.html, crest.png, assets/ (scorer card: messi.webp, miami-crest.webp — supplied by Afonso)
  tools/                  cleaned tool logo PNGs
  favicon.png, apple-touch-icon.png  the hero ink figure on white (64 px rounded, 180 px), exported from the hero SubjectHalftone canvas (Dec 9, 2026; replaced the AC monogram)
  certificates/           certificate PDFs listed under the CV on #resume (`certificates` in data/profile.js); Cambridge C1 Advanced statement of results added Dec 9, 2026
  Afonso_Calado_Resume.pdf  his resume (EN), linked as "Open as PDF" at the end of the #resume page
  Afonso_Calado_CV_PT.pdf + resume/resume-pt.jpg  Portuguese CV (Dec 9, 2026); the #resume page has an EN / PT switch that swaps image, PDF and labels. Re-render the same way as the English one.
  resume/resume.jpg       image of the resume shown on the #resume page (sections/Resume.jsx). The header (hidden on phones)
                          and About "Resume" links open #resume in a new tab. When he sends a new PDF, replace it AND re-render the image:
                          qlmanage -t -s 2400 -o "$TMPDIR" public/Afonso_Calado_Resume.pdf
                          sips -s format jpeg -s formatOptions 75 "$TMPDIR/Afonso_Calado_Resume.pdf.png" --out public/resume/resume.jpg
```

## Page flow

- **Home:** White headline (`sections/Intro.jsx`, Dec 9, 2026, after a Behance "PORTF[face]LIO" print portfolio he sent): "UI / Motion designer" and "Portfolio 2026" labels above a huge black Inter Tight 800 "AFONSO [me] CALADO", where [me] is `components/ui/SubjectHalftone.jsx`: the snowboard portrait with only the rider kept, as one solid black ink silhouette with a soft, wobbly edge, after his ink-figure references (dark, non-blue pixels = figure; snow and sky drop out; specks dropped, small holes filled; the white goggle band stays open, he wants it). It replaced round halftone dots (Dec 9, 2026). On load the name slides in while the ink spreads out from the body. A bottom-up fill loader was tried and rejected (Dec 10, 2026: the text must show from the start). To keep it smooth (Dec 10, 2026): the ink shapes are pre-rendered PNG fields in `src/assets/ink/` (portrait, carve, ride; `index.js` holds their ratios), made once from the photos by `src/lib/ink/makeInkField.js` (how to rerun is in its header). The site draws them with a tiny WebGL shader (2D fallback), so nothing heavy runs on load; lower figures only spread once scrolled into view. To change a figure's shape, edit `src/lib/ink/inkField.js`, regenerate the PNG and commit it. Scrolling down, the glow layer slides up over the sticky hero with rounded top corners (`--glow-top` / `--glow-round`, set in Intro.jsx). Stacks on phones. The old intro paragraph is no longer shown (he said the about-me text should not be the headline). Every section after it sits on the soft blue glow (`signal.progress` is fixed at 1; the dotted-sky phase is no longer used on home) → About ("Hey there," + his lines, a floating dock of flat tool icons, Design | AI split by a divider, magnifying under the cursor with the name on hover, email + LinkedIn + Resume, two snowboard photos; background stays clean behind it) → Work, in two groups with small caps titles: **"Screens & design"** (Tonight, Talpeye, soon UI System) and **"Graphics & animate"** (MLS + soon Motion). He asked for UI/UX and Motion groups but not those words; the titles were picked with the humanizer (Dec 9, 2026). Groups live in `projectGroups` in `data/projects.js`. The projects sit on a white sheet (rounded top, over the dark About; only About keeps the blue glow). Each group: the title in big medium-weight sentence case with a black ink silhouette of him (`SubjectHalftone`) to its right and a thin rule under it (after a Talpeye logo-lockup reference he sent), then the projects straight on the white, all the same size, up to three to a row: with 2 or 1 projects the row splits in 2 or 1 and the cards get wider, flatter shapes (one per row on phones; a slideshow on a dark glow panel was tried and dropped, Dec 9, 2026). Figures: Screens uses `assets/snowboard-carve.jpg`, Graphics uses `assets/snowboard-ride.jpg`. Big headline-style titles on full-height white bands were tried and dropped (Dec 9, 2026). Screens uses `assets/snowboard-carve.jpg`, Graphics uses `assets/snowboard-ride.jpg` (Dec 9, 2026; a goggles photo was tried and replaced). The ink cut-out crops around the biggest connected dark shape in the photo. `makeInkPng` (src/lib/ink/makeInkField.js) takes optional `close` / `head` options to fill gaps in a figure; none of the current figures use them, and the hero figure must keep its goggle band open. → closing headline at the bottom of the white sheet (Dec 9, 2026): a thin rule, then "Afonso Calado" in black Inter Tight 800 with the hero figure (`snowboard-portrait.jpg` ink silhouette) on its right, sized to fill its column up to the contacts (full page width was "too big"; `13cqi` of `.work__sign-left`), and on the right Email, LinkedIn and Resume rows (he removed the intro line) from `data/profile.js` (`.work__sign` in `Work.jsx`) → fixed footer bar `2026 © · PROJECTS > · #ui #motion`. The old 3D tool tiles were dropped as "not modern nor creative"; the "When I'm not designing, I'm snowboarding." line was removed at his request (Nov 29, 2026). A trial with the snowboard photos as a halftone opening was rejected ("I hate it", Dec 6, 2026).
- **Tile 01 Tonight** (`#tonight`): his native iOS nightlife app for Lisbon. The page sits on the soft blue glow background (sets `signal.progress = 1`), not flat black. Tile shows only the Tonight pin (redrawn as SVG, no TONIGHT wordmark) on the logo's black lit by soft white glows (only the logo's colours, no purple), in the style of the MLS tile (Dec 9, 2026). Page: logo, one-liner, meta, 15 s phone loop, problem, 4 screens, design decisions, build notes (315 tests), vertical promo. Screen 08's post photo was replaced with his DJ photo at his request.
- **Tile 04 MLS Scoreboard** (`#mls`): concept redesign of the MLS score bug. Tile shows the MLS crest he supplied. The page sits on the soft blue glow background (`signal.progress = 1`); the live frames keep their black. Page order: header (MLS crest left of the title "Display Redesign", then his intro text) → live `scoreboard.html` (15 fixtures, goal takeover) → **Goal scorer card** (`scorer.html`) → the goal update (4 points) → replay transition (`replay.html?alpha`, his text) → back link + "Concept work. Not affiliated with or endorsed by Major League Soccer."
- **Tile 02 Talpeye** (`#talpeye`, `sections/ProjectTalpeye.jsx`, copy in `data/talpeye.js`): website he designed and built for a client, Talpeye, an industrial maintenance platform (design, front-end, motion, copy; Figma and AI tools). Not launched yet; he approved linking the prototype https://talpeye-prototype.vercel.app and showing screenshots (Dec 9, 2026). Tile: his white wordmark (`public/projects/talpeye/logo.png`) on the dark blue glow. Page (rebuilt Dec 9, 2026 from the site's `SITE-GUIDE.md` and his handoff artifact): header with the wordmark, one-liner, "View the prototype" link and meta → the site's hero, live and big (the headline) → brief → "One object at a time": his 3D showcase running live (`components/ui/TalpeyeShowcase.jsx`; his three.js code copied from `~/Desktop/Talpeye Website/talpeye-site/lib/three/showcase.js` into `src/lib/talpeye/`, loaded only on this page) with the five objects under it; small caps label, not a giant title (he did not want it to be the only focus) → **Key sections, live** full width with captions (How it works, Inside the platform, Sensor, Research) → design language (swatches + notes) → build → **More of the site**: less important sections (Industries, Health cards, Roles, Pilot, ROI); clicking one opens it big, the others wait in a small dimmed row under it (whole images, never cropped; no underlined links on this page). Screenshots in `public/projects/talpeye/screens/`, taken headless from the prototype at 1440 px wide, 2x, nav, cookie banner and floating sensor hidden. The hero and the key sections are **live replicas** (Dec 9, 2026, he asked for something to interact with instead of screenshots): his own TSX components, copied from his site into `embeds/talpeye/src` (with `globals.css`, fonts, hero photos, logos, `lib/three/phone.js` + `sensorScene.js`; `useT`/`getT` stubbed to English, `next/link` stubbed to open the prototype), built by `npm run build:talpeye` into `public/projects/talpeye/live/` (committed; Vercel's normal build does not rebuild it, so run it after any change in `embeds/`). The page embeds one section per iframe, `live/index.html?s=hero|how|loop|sensor|research` (`components/ui/TalpeyeLive.jsx`); the iframe keeps his global CSS away from the portfolio, the embed posts its height to the parent and forwards wheel scrolling to the page's Lenis. The hero iframe has a fixed height. When he updates his site, re-copy the changed components. His source and `SITE-GUIDE.md` are in `~/Desktop/Talpeye Website/talpeye-site` (Next.js). Reuses the `.case` styles from `ProjectTonight.css`.
- **Tiles 03 and 05:** placeholder "soon" tiles (UI System, Motion). MLS is tile 04.

## His HTML animations (embedded as iframes)

The MLS files in `public/projects/mls/` are **Afonso's own HTML animations**. Treat them as his work: replace them when he sends a new version, and only make embed fixes. When he sends an update, re-apply these fixes to the new copy:

- `replay.html`: `.frame` pinned with `position:absolute; left:50%; top:50%; margin:-540px 0 0 -960px` (his original drifts off-centre below 1920px wide); `new ResizeObserver(fit).observe(document.documentElement)` after the first `fit()`; `html.alpha{color-scheme:dark}` so the transparent iframe doesn't paint white. Embedded with `?alpha`.
- `scorer.html`: a small script before his main script hides any `<svg image>` whose file doesn't load (no broken-image icon).

## Gotchas learned the hard way

- Inside `useGSAP({ scope })`, a selector string like `'#intro'` for `trigger`/`endTrigger` is looked up **inside the scope only**. For elements outside the component pass the element: `document.getElementById('intro')`.
- Call `ScrollTrigger.refresh()` after fonts/images settle (done in `useSmoothScroll`), or start positions are wrong.
- Media paths are **relative** (`projects/…`, `tools/…`) so the site works on Vercel, from disk and inside a sub-path. CSS `url()` to `/public` files gets processed by Vite: set those from JSX (CSS variable) instead.
- Videos are too big to inline, so `dist/` is index.html + media, not one file.
- Respect `prefers-reduced-motion` (already wired: GSAP reveals skip, canvas stops drifting, videos get controls).
- Check phone width (390px): no horizontal overflow.

## Open TODOs

1. Tiles 03 (UI System) and 05 (Motion) are "soon" placeholders until he has more projects.
2. Talpeye page copy is written from his site guide; swap in his own wording if he sends it.

## Working with Afonso

- He iterates fast with short messages and screenshots; make the change, check it visually (desktop + phone), deploy.
- After each change: build, push to `main` (Vercel deploys), tell him in a line or two what changed. He prefers no long explanations.
- Commit as `Afonso Calado <afonsocalado06@gmail.com>`.
