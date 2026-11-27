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
    'I redid the MLS score bug and its replay transition: a goal takes over the whole bar in the scoring team’s colour, and the replay cuts in with the league crest.',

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
    webm: `${media}/replay.webm`,
    mp4: `${media}/replay.mp4`,
    poster: `${media}/replay-poster.jpg`,
    backdrop: `${media}/pitch.jpg`,
    title: 'Replay transition',
    text: 'The crest sweeps across to cover the cut, then a small REPLAY bug stays in the corner while the replay runs. It is rendered with transparency, so it sits straight on top of the live picture.',
    note: '7 s · rendered with an alpha channel · shown over a stand-in pitch',
  },

  disclaimer: 'Concept work. Not affiliated with or endorsed by Major League Soccer.',
};
