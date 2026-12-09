/**
 * Project tiles, in two groups shown one after the other on the home page.
 * Each group is one row: wide + circle, then circle + wide (the reference's rhythm).
 *
 * `status: 'soon'` shows a blurred colour field with the tile's number.
 * `status: 'live'` links to `href` (a project page such as '#tonight', or an
 * external URL) and shows either `visual` (a drawn logo) or a `cover` image.
 *
 * `palette`: 'sky' (blues, from the dotted-sky reference) or 'spiral' (greys).
 */
export const projectGroups = [
  {
    id: 'screens',
    title: 'Screens I design',
    // Big title: first word, me in ink, then the rest (see components/ui/InkTitle).
    titleParts: ['Screens', 'I design'],
    figure: 'carve',
    projects: [
      {
        id: '01',
        status: 'live',
        shape: 'wide',
        visual: 'tonight-logo',
        title: 'Tonight',
        tags: ['iOS app', 'Nightlife'],
        href: '#tonight',
      },
      { id: '02', status: 'soon', shape: 'circle', palette: 'sky', tags: ['UI System'] },
    ],
  },
  {
    id: 'motion',
    title: 'Graphics I animate',
    titleParts: ['Graphics', 'I animate'],
    figure: 'goggles',
    projects: [
      {
        id: '03',
        status: 'live',
        shape: 'circle',
        visual: 'mls-crest',
        title: 'MLS Scoreboard',
        tags: ['Broadcast', 'Motion'],
        href: '#mls',
      },
      { id: '04', status: 'soon', shape: 'wide', palette: 'spiral', tags: ['Motion'] },
    ],
  },
];
