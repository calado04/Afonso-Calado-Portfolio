/**
 * Tonight — project page content, taken from the kit's CASE-STUDY.md.
 * Media lives in /public/projects/tonight and is referenced with relative
 * paths, so the built site also works when opened straight from disk.
 *
 * TODO: fill in `year`, `role` and `status` (left as visible placeholders).
 */
const media = 'projects/tonight';

export const tonight = {
  title: 'Tonight',
  tagline: 'Nightlife discovery for Lisbon · iOS app',
  oneLine:
    "Tonight shows where the night is happening right now. It puts a live 3D map of Lisbon's bars, clubs and parties, a city photo feed, and the people you go out with in one pitch-black app.",

  meta: [
    { label: 'Platform', value: 'Native iOS app · SwiftUI' },
    { label: 'Scope', value: 'Design and development' },
    { label: 'Year', value: null, placeholder: 'Add year' },
    { label: 'Role', value: null, placeholder: 'Add role' },
    { label: 'Status', value: null, placeholder: 'Add status' },
  ],

  heroVideo: { src: `${media}/loop.mp4`, poster: `${media}/loop-poster.jpg` },

  problem:
    "Deciding where to go out is scattered across Instagram stories, group chats and word of mouth. Nothing shows, at a glance and in the moment, which places are busy tonight, what your friends are posting from them, and how to get there.",

  screens: [
    {
      src: `${media}/screens/01-map-city-zones.jpg`,
      title: 'Live 3D map',
      text: 'Nightlife areas such as Bairro Alto and Cais do Sodré, with a count of active spots.',
    },
    {
      src: `${media}/screens/05-whats-on-tonight.jpg`,
      title: "What's On Tonight",
      text: "Stories, the most active venues, featured photos, tonight's events and saved nights.",
    },
    {
      src: `${media}/screens/08-profile-banner-mutual.jpg`,
      title: 'Profiles as banners',
      text: 'A wide nightlife photo, name, follower count and a Mutual pill.',
    },
    {
      src: `${media}/screens/10-live-notification-banner.jpg`,
      title: 'Live banner',
      text: 'While the app is open, a top banner in its own style replaces the system notification.',
    },
  ],

  decisions: [
    {
      title: 'Pure #000 black, no borders',
      text: "It's an app used in dark streets and clubs. OLED black keeps it quiet and lets the photos carry the colour. Light mode is supported as well.",
    },
    {
      title: 'Frosted glass over content',
      text: 'The top pill, the floating tab bar and the sheets are frosted glass, so the map and the photos stay visible underneath.',
    },
    {
      title: 'Rounded type and icons',
      text: 'Used throughout, for a softer, more social feel.',
    },
    {
      title: 'Notifications limited on purpose',
      text: "Only events worth leaving what you're doing for become notifications. That's why likes alert only from Mutuals.",
    },
  ],

  comfort: [
    'Swipe from the left edge to go back',
    'Half-height sheets you can drag up',
    'The right keyboard for every field',
    'Haptics you can turn off',
    'Tap the top to scroll back up',
  ],

  build: [
    'SwiftUI, iOS 17+, @Observable stores',
    'MapKit 3D with custom area outlines and photo markers',
    'Local notifications with image attachments, scheduled in the background',
    'Localised in pt-PT and English with a string catalog',
    "Data and activity simulated on the device. There's no backend yet.",
  ],

  tests: { count: '315', label: 'automated tests, built test-first in Swift Testing' },

  promoVideo: {
    src: `${media}/promo.mp4`,
    poster: `${media}/promo-poster.jpg`,
    note: 'Vertical promo · 9.5 s · with music and voiceover',
  },
};
