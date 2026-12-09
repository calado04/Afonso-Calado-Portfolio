/**
 * Talpeye: project page content. Client website Afonso designed and built (design, front-end,
 * motion, copy) in Figma with AI tools. Not launched yet; he chose to link the prototype and
 * show screenshots. Screenshots live in /public/projects/talpeye/screens: each is a whole section
 * from its heading down, 1800 px wide, taken headless from the prototype at 1440 px (nav, cookie
 * banner and the floating sensor hidden). The 'See it work' section runs live instead
 * (components/ui/TalpeyeShowcase). Draft copy: replace with his wording when he sends it.
 */
const media = 'projects/talpeye';

export const talpeye = {
  title: 'Talpeye',
  tagline: 'Website for an industrial maintenance platform · Client work',
  oneLine:
    'Talpeye predicts when industrial machines will fail and plans the repair. I designed and built their website, one long page that explains a technical product to maintenance teams, plant directors and CFOs.',

  meta: [
    { label: 'Client', value: 'Talpeye' },
    { label: 'Scope', value: 'Design, front-end, motion and copy' },
    { label: 'Tools', value: 'Figma and AI tools' },
    { label: 'Status', value: 'Not launched yet' },
  ],

  prototype: 'https://talpeye-prototype.vercel.app',

  hero: {
    src: `${media}/screens/01-hero.jpg`,
    alt: 'Talpeye website hero: a refinery at night with the headline Keep your operation moving',
  },

  brief:
    "Talpeye's product has many parts: sensors, a prediction model, a planner and a WhatsApp agent called Olly. The site had to show how they fit together without reading like a spec sheet.",

  live: {
    title: 'See it work',
    text: 'The 3D showcase from the site, running live. Pick a step: the camera moves from the brain to the machine, the sensor drops onto the gearbox, the reading travels up and the repair gets booked.',
  },

  sections: [
    {
      src: `${media}/screens/02-how.jpg`,
      title: 'How it works',
      text: 'What goes in, what Talpeye does with it and what the team gets back, in one diagram.',
    },
    {
      src: `${media}/screens/04-loop.jpg`,
      title: 'Inside the platform',
      text: "Report, Predict, Plan and Execute as tabs, each with a working mock-up: Olly's WhatsApp chat, the forecast chart, the week planner and the synced work order.",
    },
    {
      src: `${media}/screens/05-industries.jpg`,
      title: 'Industries',
      text: 'Ten sectors, each with the machines that fail first and the signals Talpeye reads.',
    },
    {
      src: `${media}/screens/06-rig.jpg`,
      title: 'Health cards',
      text: 'Green, yellow and red. Every machine gets a score you can read from across the plant.',
    },
    {
      src: `${media}/screens/07-sensor.jpg`,
      title: 'The sensor',
      text: 'A 3D view of the sensor next to its four readings: vibration, ultrasound, magnetic flux and temperature.',
    },
    {
      src: `${media}/screens/08-roles.jpg`,
      title: 'Outcomes by role',
      text: 'Seven roles, from technician to CEO, each with its own view and the numbers it answers for.',
    },
    {
      src: `${media}/screens/09-research.jpg`,
      title: 'Research',
      text: 'Warning times the model found in public failure data from Metro do Porto, EDP, Petrobras and Scania.',
    },
    {
      src: `${media}/screens/10-start.jpg`,
      title: 'Pilot',
      text: 'How a pilot starts: two machines first, thirty once the numbers hold.',
    },
    {
      src: `${media}/screens/11-roi.jpg`,
      title: 'Downtime calculator',
      text: 'Sliders for the size of your plant. The yearly saving updates as you move them.',
    },
  ],
};
