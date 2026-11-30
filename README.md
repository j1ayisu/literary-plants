# Literary Plants — An Archive in Bloom

A digital archive for UCLA DH 150, with a three-dimensional pop-up book and six literary plant entries. This is a buildless static website: HTML, CSS, JavaScript, and bundled Three.js assets.

## Website

- `index.html` is Display, with the closed-book opening, numbered contents and the Little Prince chapter.
- `archive.html` is Index, with six illustrated entries, introductions and curatorial readings. Image credits are in the Sources & credits panel.
- Only the Little Prince 3D chapter is built. Other entries are curatorial drafts. The AI experiment is still a proposal.

## Run locally

From this folder, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. Opening HTML directly from the filesystem will not load all module and model assets correctly.

## Private access and editing

The website files are stored at the repository root. Keep `assets/` and its subfolders intact when downloading or editing the project.

Keep this repository **Private**. It is the shared source for the project owner and explicitly invited collaborators. Do not enable public GitHub Pages for this private collaboration workflow. Private repository visibility alone does not make a published GitHub Pages website private.

In **Settings → Collaborators → Add people**, invite the project partner by their GitHub username or email. Once accepted, they can edit the project files. Use ordinary collaborator/write access; repository administration is not needed for editing.

The collaborator only needs their GitHub account to access and edit this repository. No ChatGPT account or email is required for this workflow. To preview the interactive book, download or clone the repository and run the local server described above.

Changes committed here do not automatically update the existing ChatGPT Sites website. After reviewing changes, the site owner must separately publish the updated version while preserving the site's restricted audience. Local preview is available to each collaborator using the command above.

## File guide

| What to change | Files |
| --- | --- |
| Book contents and page structure | `index.html` |
| Contents typography and layout | `catalogue.css` |
| Index entries and plaque text | `entries.js` (layout in `archive.js`) |
| Index layout and image placeholders | `archive.css` |
| Sources, credits and AI method notes | `readings.js` |
| Book scene and gestures | `app.js` |
| Page-turn sequencing | `book-motion.js` |
| Binding and paper materials | `book-binding.js` |
| Rose, glass and decorations | `scene-detail.js` |
| Opening sequence | `intro.js`, `intro.css` |
| Shared site styling | `style.css` |
| Models, images and bundled dependencies | `assets/` |

## Collaboration

Pull the latest changes before editing. For changes to the same files, use separate branches and a pull request so both contributors can review the result. Keep filenames and relative asset paths intact. When changing a JavaScript or CSS file, update its corresponding `?v=` reference to refresh browser caches.

## Credits and source materials

The original Saint-Exupéry illustration, AI-assisted cutout, detailed Mint rose model, fonts and Three.js are credited in the website's **Sources & credits** panel and in the bundled asset license files. The Mint model is CC0; Three.js is MIT; IBM Plex Mono is OFL. Keep the credits with redistributed materials. This export does not assign a new blanket license to the source illustrations.
