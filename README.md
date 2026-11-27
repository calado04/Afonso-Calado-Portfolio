# Afonso Calado — Portfolio

React + GSAP (ScrollTrigger, SplitText) + Lenis + React Bits SplitText.

```bash
npm install
npm run dev      # live editing
npm run build    # creates dist/: index.html + project media. Keep the folder together and double-click index.html
```

## Layout
1. **Intro**: one paragraph top-left, nav top-right. Your name fades into the top bar once it scrolls away.
2. **Work**: compact tiles, wide rounded rectangle + circle, then circle + wide. Scrolling through them turns the background's dots into the spiral.
3. **About**: "Hey there," text, tools (Design / AI), contact, and the snowboard photos as a circle and a rounded rectangle.
4. **Footer bar**: fixed at the bottom (year · Projects · tags).

## Project pages
- Tile 01 shows the Tonight logo (redrawn as SVG in `src/components/ui/TonightLogo.jsx`) and opens `#tonight`.
- The Tonight page is `src/sections/ProjectTonight.jsx`; its copy lives in `src/data/tonight.js`.
- Year, role and status are visible placeholders until you fill them in `src/data/tonight.js`.
- Media: `public/projects/tonight/` (videos, posters, screens).

## Edit
- Intro, about text, tools, email, LinkedIn: `src/data/profile.js`
- Projects: `src/data/projects.js` (set `status: 'live'`, add `title`, `cover`, `href`)
- Colours / type / spacing: `src/styles/tokens.css`
- Background: `src/components/background/SkyToSpiral.jsx`
