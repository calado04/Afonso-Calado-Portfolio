/**
 * Project tiles, laid out two per row:
 *   row 1 → wide + circle, row 2 → circle + wide (mirrors the rhythm of the reference).
 *
 * `status: 'soon'` shows a blurred colour field with the tile's number.
 * `status: 'live'` links to `href` (a project page such as '#tonight', or an
 * external URL) and shows either `visual` (a drawn logo) or a `cover` image.
 *
 * `palette`: 'sky' (blues, from the dotted-sky reference) or 'spiral' (greys).
 */
export const projects = [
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
    shape: 'circle',
    visual: 'mls-board',
    title: 'MLS Scoreboard',
    tags: ['Broadcast', 'Motion'],
    href: '#mls',
  },
  { id: '03', status: 'soon', shape: 'circle', palette: 'spiral', tags: ['Motion'] },
  { id: '04', status: 'soon', shape: 'wide', palette: 'sky', tags: ['UI System'] },
];
