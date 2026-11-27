/** Edit your copy and tools here without touching components. */

export const intro =
  "Hi, I'm Afonso Calado, a UI and motion designer. I picture an idea, then make it real on screen.";

export const about = [
  "I'm Afonso, a UI and motion designer. I'm working towards designing for games and live broadcast.",
  'It started with playing around with the UI of GTA FiveM scripts, then building in Roblox Studio. Now I want to make it my career.',
  'I picture something first, then adapt it to me. AI eases the repetitive work so I can stay on the idea.',
  "When I'm not designing, I'm snowboarding.",
];

/**
 * Tools, shown as 3D tiles in the About section.
 * `palette` picks the tile colour field: 'sky' (blues) or 'spiral' (greys).
 *
 * `logo` is an image in /public/tools; without one the tile shows the tool's name.
 * `fill` is the background colour of an icon that is itself a square (the
 * Adobe icons): the icon then covers the whole face and the tile's sides take
 * that colour.
 */
export const toolGroups = [
  {
    label: 'Design',
    palette: 'sky',
    tools: [
      { name: 'Figma', logo: 'tools/figma.png' },
      { name: 'After Effects', maker: 'Adobe', logo: 'tools/after-effects.png', fill: '#01015b' },
      { name: 'Illustrator', maker: 'Adobe', logo: 'tools/illustrator.png', fill: '#330000' },
      { name: 'Photoshop', maker: 'Adobe', logo: 'tools/photoshop.png', fill: '#001e36' },
    ],
  },
  {
    label: 'AI',
    palette: 'spiral',
    tools: [
      { name: 'Claude', logo: 'tools/claude.png' },
      { name: 'ChatGPT', logo: 'tools/chatgpt.png' },
      { name: 'Gemini', logo: 'tools/gemini.png' },
    ],
  },
];

export const contact = {
  email: 'afonsocalado06@gmail.com',
  linkedin: 'https://www.linkedin.com/in/afonso-calado-97811b312/',
};
