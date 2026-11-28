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

  goalUpdate: [
    {
      title: 'Colour takeover',
      text: 'On a goal, the scoring team’s colour block snaps out across the whole bar, then pulls back to its place.',
    },
    {
      title: 'GOAL in the bar',
      text: 'The word lands oversized, settles in with a slight overshoot and spreads out, with a fading echo behind it.',
    },
    {
      title: 'Impact',
      text: 'A short jolt of the board, a sheen across the colour and two bursts of white confetti sell the moment.',
    },
    {
      title: 'Score pop and match wipe',
      text: 'The new score pops in once the bar clears. An angled wipe in the next match’s colours hands over to the next fixture.',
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
