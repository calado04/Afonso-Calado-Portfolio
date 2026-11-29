/**
 * MLS Scoreboard — project page content.
 * Media lives in /public/projects/mls (relative paths, so the build also opens from disk).
 *
 * TODO: fill in `year` and `role` (left as visible placeholders).
 */
const media = 'projects/mls';

export const mls = {
  title: 'MLS Scoreboard',
  tagline: 'Broadcast graphics · Concept redesign',
  oneLine:
    'To elevate a plain broadcast graphic, I redesigned the MLS score bug: goals trigger a full-bar team colour takeover, followed by a dynamic league crest replay wipe.',

  meta: [
    { label: 'Type', value: 'Broadcast graphics' },
    { label: 'Includes', value: 'Score bug, goal update, replay transition' },
    { label: 'Year', value: null, placeholder: 'Add year' },
    { label: 'Role', value: null, placeholder: 'Add role' },
  ],

  scoreboard: {
    src: `${media}/scoreboard.html`,
    title: 'Animated MLS scoreboard: 15 matches, each ending in a goal update',
    hint: 'Live preview. Click it, then press Space to pause and the arrow keys to change match.',
  },

  scorer: {
    src: `${media}/scorer.html`,
    title: 'Goal scorer card: a drawer drops out of the score bug with the scorer’s crest, name, number and minute',
    label: 'Goal scorer card',
    text: 'After the goal, a drawer drops out of the score bug with the scorer’s card: club crest, name, shirt number and minute, with the player photo cut in on the diagonal. It holds for six seconds, then folds back into the bar.',
    // The card loads these two images from projects/mls/assets/.
    images: ['assets/miami-crest.webp', 'assets/messi.webp'],
  },

  goalUpdate: [
    {
      title: 'Colour takeover',
      text: 'On a goal, the scoring team’s colour block snaps out across the whole bar, then pulls back to its place.',
    },
    {
      title: 'GOAL in the bar',
      text: 'The word comes in oversized, overshoots a little as it settles, then spreads out with a fading echo behind it.',
    },
    {
      title: 'Impact',
      text: 'The board shakes for a moment, a sheen runs across the colour and two bursts of white confetti go off.',
    },
    {
      title: 'Score pop and match wipe',
      text: 'The new score pops in once the bar clears. Then an angled wipe in the next match’s colours brings in the next fixture.',
    },
  ],

  replay: {
    // `?alpha` makes the page transparent, so it sits on the graphite panel.
    src: `${media}/replay.html?alpha`,
    title: 'Replay transition',
    text: 'A diagonal crest wipe covers the cut, transitioning into a corner REPLAY bug for the duration of the clip. Exported with full transparency, it drops straight onto live match footage.',
    note: '8 s loop · live preview, exported with an alpha channel',
  },

  disclaimer: 'Concept work. Not affiliated with or endorsed by Major League Soccer.',
};
