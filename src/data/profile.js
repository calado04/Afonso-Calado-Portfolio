/** Edit your copy and tools here without touching components. */

export const intro =
  "Hi, I'm Afonso Calado, a UI and motion designer. I picture an idea, then make it real on screen.";

export const about = [
  "I'm Afonso, a UI and motion designer. I'm working towards designing for games and live broadcast.",
  'It started with playing around with the UI of GTA FiveM scripts, then building in Roblox Studio. Now I want to make it my career.',
  'I picture something first, then adapt it to me. AI eases the repetitive work so I can stay on the idea.',
];

/**
 * Tools, shown as a floating dock of app icons in the About section (components/ui/ToolDock).
 *
 * `logo` is an image in /public/tools.
 * `fill` is the background colour of an icon that is itself a square (the
 * Adobe icons): the icon then fills the whole plate.
 */
export const toolGroups = [
  {
    label: 'Design',
    tools: [
      { name: 'Figma', logo: 'tools/figma.png' },
      { name: 'After Effects', maker: 'Adobe', logo: 'tools/after-effects.png', fill: '#01015b' },
      { name: 'Illustrator', maker: 'Adobe', logo: 'tools/illustrator.png', fill: '#330000' },
      { name: 'Photoshop', maker: 'Adobe', logo: 'tools/photoshop.png', fill: '#001e36' },
    ],
  },
  {
    label: 'AI',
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
  // PDF in /public, relative so it also works from disk. Replace the file to update it.
  // The resume page (opens in a new tab) shows an image of the CV; the PDF is linked at its end.
  resume: '#resume',
  resumePdf: 'Afonso_Calado_Resume.pdf',
  resumeImage: 'resume/resume.jpg',
  // Portuguese version, picked with the EN / PT switch on the resume page.
  resumePdfPt: 'Afonso_Calado_CV_PT.pdf',
  resumeImagePt: 'resume/resume-pt.jpg',
};

/** Certificates, listed on the resume page (#resume) under the CV. Files in /public/certificates. */
export const certificates = [
  {
    title: 'Cambridge C1 Advanced (CAE)',
    detail: 'Certificate in Advanced English · Pass at Grade C, score 185 · CEFR level C1',
    date: 'June 2024',
    file: 'certificates/Cambridge_C1_Advanced_Statement_of_Results.pdf',
  },
];
