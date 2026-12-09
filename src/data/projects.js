/**
 * Project tiles, in two groups shown one after the other on the home page.
 * Each group is a row of same-size tiles, up to three across (see sections/Work.css).
 *
 * `status: 'soon'` shows a blurred colour field with the tile's number.
 * `status: 'live'` links to `href` (a project page such as '#tonight', or an
 * external URL) and shows either `visual` (a drawn logo) or a `cover` image.
 * A live tile without `href` is shown but not clickable (no page yet).
 *
 * `palette`: 'sky' (blues, from the dotted-sky reference) or 'spiral' (greys).
 */
export const projectGroups = [
  {
    id: 'screens',
    title: 'Screens & design',
    // Ink silhouette of me shown next to the title (see sections/Work.jsx).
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
      {
        id: '02',
        status: 'live',
        shape: 'narrow',
        visual: 'talpeye-logo',
        title: 'Talpeye',
        tags: ['Brand', 'UI'],
        // No page yet: the tile is only here to see how it looks.
      },
      { id: '03', status: 'soon', shape: 'narrow', palette: 'sky', tags: ['UI System'] },
    ],
  },
  {
    id: 'motion',
    title: 'Graphics & animate',
    figure: 'ride',
    projects: [
      {
        id: '04',
        status: 'live',
        shape: 'narrow',
        visual: 'mls-crest',
        title: 'MLS Scoreboard',
        tags: ['Broadcast', 'Motion'],
        href: '#mls',
      },
      { id: '05', status: 'soon', shape: 'wide', palette: 'spiral', tags: ['Motion'] },
    ],
  },
];
