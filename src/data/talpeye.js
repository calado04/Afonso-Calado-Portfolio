/**
 * Talpeye: project page content, from the site's own SITE-GUIDE.md and handoff
 * (~/Desktop/Talpeye Website/talpeye-site). Client website Afonso designed and built: design,
 * front-end, motion and copy, in Figma with AI tools. Not launched yet; he chose to link the
 * prototype and show screenshots.
 *
 * Focus (his call, Dec 9, 2026): the single-object 3D animations of "See it work", run live
 * (components/ui/TalpeyeShowcase). Everything else is shown, but quietly: a small gallery.
 * Screenshots: /public/projects/talpeye/screens, each a whole section from its heading down,
 * 1800 px wide, taken headless from the prototype at 1440 px.
 */
const media = 'projects/talpeye';

export const talpeye = {
  title: 'Talpeye',
  tagline: 'Website for an industrial maintenance platform · Client work',
  oneLine:
    'Talpeye is an industrial maintenance system from Lisbon. It reads how each machine behaves, sees a failure coming and plans the repair. I designed and built their website.',

  meta: [
    { label: 'Client', value: 'Talpeye, Lisbon' },
    { label: 'Scope', value: 'Design, front-end, 3D motion and copy' },
    { label: 'Tools', value: 'Figma, AI tools, Next.js, three.js' },
    { label: 'Languages', value: 'English, Portuguese, Spanish' },
    { label: 'Status', value: 'Not launched yet' },
  ],

  prototype: 'https://talpeye-prototype.vercel.app',

  // The highlight: one object at a time, like a product page.
  live: {
    label: 'One object at a time',
    statement:
      'The part I put the most into. Instead of a busy plant, the camera shows one object at a time and follows a single reading from the machine to the planned repair.',
    objects: [
      { n: '01', name: 'Brain', text: 'A navy orb with the Talpeye sun mark turning inside, ringed by a live mesh of nodes.' },
      { n: '02', name: 'Machine', text: 'A motor and gearbox on a white plinth, turning slowly, its status ring on watch.' },
      { n: '03', name: 'Sensor', text: 'The Talpeye sensor drops onto the gearbox and vibration rings spread from it.' },
      { n: '04', name: 'Platform', text: 'The reading travels up a line into the brain as small Talpeye marks.' },
      { n: '05', name: 'Plan', text: 'A "repair planned" badge pops up and the ring turns green.' },
    ],
    note: 'Built in three.js, loaded only when the section is on screen. It runs here with the same code as the site.',
  },

  brief:
    "Talpeye's product has many parts: sensors, a prediction model, a planner and a WhatsApp assistant called Olly. The site had to explain how they fit together to maintenance teams, plant directors and IT, without reading like a spec sheet.",

  design: {
    colours: [
      { name: 'Ink', hex: '#15171C' },
      { name: 'Paper', hex: '#FCFBF9' },
      { name: 'Electric', hex: '#2D5BFF' },
      { name: 'Glow', hex: '#6C8DFF' },
      { name: 'Sky', hex: '#7AA3E8' },
      { name: 'Signal', hex: '#FFD400' },
      { name: 'OK', hex: '#1F9D57' },
    ],
    notes: [
      'TeX Gyre Heros, a Helvetica-like sans, self-hosted',
      'Light pages, with dark navy bands and drifting blue aurora for the product',
      'One brain orb reused across the site: in 3D on the home page, in 2D on Integrations',
      'Short titles with no full stops, plain engineer-to-engineer copy',
    ],
  },

  build: [
    'Next.js 16 and React 19, in TypeScript',
    'three.js 0.160 for the showcase, the 3D phone, the sensor and the floating sensor, each loaded lazily',
    'One stylesheet with CSS variables, no frameworks',
    'English, Portuguese and Spanish with my own small translation layer',
    'Respects reduced motion; analytics only after cookie consent',
    'Hosted on Vercel',
  ],

  // The site's headline, shown big.
  hero: {
    src: `${media}/screens/01-hero.jpg`,
    alt: 'Talpeye website hero: a refinery at night with the headline Keep your operation moving',
    caption: 'Hero. Three plant photos crossfade under the headline; pick a scene on the bar.',
  },

  // Key sections: full width, live (his own components in an iframe, see embeds/talpeye).
  key: [
    { src: `${media}/screens/02-how.jpg`, section: 'how', title: 'How it works', text: 'What goes in, what the team gets, with Talpeye in the middle.' },
    { src: `${media}/screens/04-loop.jpg`, section: 'loop', title: 'Inside the platform', text: 'Report, predict, plan, execute, with a 3D phone showing the WhatsApp chat with Olly. Try the tabs.' },
    { src: `${media}/screens/07-sensor.jpg`, section: 'sensor', title: 'Sensor', text: 'One sensor, four ways of hearing a machine, on a 3D stage. Pick a channel.' },
    { src: `${media}/screens/09-research.jpg`, section: 'research', title: 'Research', text: 'Warning timelines on real failures from four industrial companies. The charts draw in on scroll.' },
  ],

  // Less important sections: small.
  more: [
    { src: `${media}/screens/05-industries.jpg`, title: 'Industries' },
    { src: `${media}/screens/06-rig.jpg`, title: 'Health cards' },
    { src: `${media}/screens/08-roles.jpg`, title: 'Outcomes by role' },
    { src: `${media}/screens/10-start.jpg`, title: 'Pilot' },
    { src: `${media}/screens/11-roi.jpg`, title: 'Downtime calculator' },
  ],
};
