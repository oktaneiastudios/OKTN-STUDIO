// OKTN (Oktaneia) — editable site copy + links for the static showcase.
// Early access: the GitHub repo is live; the packaged download, feedback
// endpoint and contact email are filled in as they go live.

export const SITE = {
  name: 'OKTN',
  fullName: 'Oktaneia',
  version: '0.4.1',
  versionName: 'Stacked poster',
  released: '2026-12-27',
  tagline: 'A shoot archive that hangs like a magazine.',
  description:
    'OKTN (Oktaneia) is a local-first shoot archive for photographers: upload a shoot, shape it into an album, publish it to a paper-editorial Gallery.',

  /* --- Links: fill these in as releases go live --------------------------- */
  // Public GitHub repository (early access).
  githubUrl: 'https://github.com/oktaneiastudios/OKTN-STUDIO',
  // Shown when githubUrl is empty.
  githubLabel: 'github.com/oktaneiastudios/OKTN-STUDIO',
  githubNote: '',
  // Direct ZIP / release download. Empty = button points at the repo while
  // packaged downloads are still on the way.
  downloadUrl: '',
  // Optional Formspree / Web3Forms / own endpoint. Empty = feedback stays in this browser.
  feedbackEndpoint: '',
  // Optional contact address for the mailto fallback.
  contactEmail: '',
};

export const ABOUT = {
  eyebrow: 'About me',
  title: 'Built for the shoot after the shoot.',
  lede:
    'I kept finishing great shoots and then losing them in a camera roll. OKTN (say “oktaneia”) is the archive I wanted instead: a calm Studio to cull, caption and lay out a set, and a Gallery that presents it like a printed story.',
  points: [
    {
      n: '01',
      title: 'Dump the card, keep the selects',
      body: 'Drop a folder straight into Studio. Frames are resized for the web in your browser, EXIF fills the date and gear, and nothing leaves your machine.',
    },
    {
      n: '02',
      title: 'Shape the shoot into a story',
      body: 'Write a caption for every photo, add a longer story where a still deserves one, then pick Contact, Mosaic, Feature or Editorial. Reorder and choose the cover.',
    },
    {
      n: '03',
      title: 'Publish to a room that feels printed',
      body: 'Published albums land in the Gallery with big poster type, hard shadows and a full-screen presentation. Drafts stay in the darkroom until you’re ready.',
    },
  ],
};

export const DOWNLOAD = {
  eyebrow: 'Get the app',
  title: 'Take OKTN home.',
  body:
    'This site is the early access demo floor: the app itself runs locally in your browser. Clone the repo from GitHub for now — a packaged download is on the way — run it, and your archive lives on your own machine.',
  steps: [
    { k: '01', t: 'Get the files', d: 'Clone or download the repository from GitHub. A packaged release ZIP is on the way.' },
    { k: '02', t: 'Run it locally', d: 'Run “node server.mjs” in the folder and open localhost:4173. No build step, no dependencies.' },
    { k: '03', t: 'Make it yours', d: 'Upload a shoot, publish it, and pick a theme in Studio → Settings.' },
  ],
  /* Shown when the real download link is not wired yet. */
  comingSoon: 'Packaged download on the way',
};

export const FEEDBACK_INTRO = {
  eyebrow: 'Feedback',
  title: 'No feedback yet.',
  body:
    'This is a very early access build, so the board starts empty — no seeded quotes. Leave a rating and a note below to try the form (it stays in this browser); to send feedback for real, open an issue on the GitHub repo.',
};
