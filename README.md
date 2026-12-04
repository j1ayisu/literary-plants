# Literary Plants — An Archive in Bloom

A digital archive for UCLA DH 150, with a three-dimensional pop-up book and six literary plant entries. This is a buildless static website: HTML, CSS, JavaScript, and bundled Three.js assets.

## Website

- `index.html` is Display, with the closed-book opening, numbered contents and all six pop-up chapters.
- `archive.html` is Index, with six illustrated entries, introductions and curatorial readings. Image credits are in the Sources & credits panel.
- All six 3D chapters are built: The Little Prince, Alice’s Adventures in Wonderland, The Peony Pavilion, Dream of the Red Chamber, Hamlet, and I Wandered Lonely as a Cloud. The Index contains the six archive entries and recorded AI analysis.

## Run locally

From this folder, run:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. Opening HTML directly from the filesystem will not load all module and model assets correctly.

## Publishing and editing

The live site is https://j1ayisu.github.io/literary-plants/. GitHub Pages publishes the website from the root of `main`; changes to that branch trigger a deployment. The repository and website are public. Editing requires the owner or an invited GitHub collaborator; no ChatGPT account is needed.

Keep `assets/` and its subfolders intact. Pull the latest changes before editing and use a branch or pull request when collaborating on the same files. Preview changes locally before publishing. This repository does not automatically update the older ChatGPT Sites copy.

## File guide

| What to change | Files |
| --- | --- |
| Book contents and page structure | `index.html` |
| Contents typography and layout | `catalogue.css` |
| Index entries and plaque text | `entries.js` (layout in `archive.js`) |
| Index layout and image placeholders | `archive.css` |
| Sources, credits and AI method notes | `readings.js` |
| Book scene and gestures | `app.js` |
| Page-turn sequencing | `chapter-motion.js` (current); `book-motion.js` (legacy) |
| Alice garden and painting | `alice-scene.js` |
| Peony garden and dream | `peony-scene.js` |
| Daffodil landscape and recollection | `daffodil-scene.js` |
| Binding and paper materials | `book-binding.js` |
| Rose, glass and decorations | `scene-detail.js` |
| Opening sequence | `intro.js`, `intro.css` |
| Shared site styling | `style.css` |
| Models, images and bundled dependencies | `assets/` |

## Collaboration

Pull the latest changes before editing. For changes to the same files, use separate branches and a pull request so both contributors can review the result. Keep filenames and relative asset paths intact. When changing a JavaScript or CSS file, update its corresponding `?v=` reference to refresh browser caches.

## Credits and source materials

The original Saint-Exupéry illustration, AI-assisted cutout, detailed Mint rose and peony models, fonts and Three.js are credited in the website's **Sources & credits** panel and in the bundled asset license files. The Mint models are CC0; Three.js is MIT; IBM Plex Mono is OFL. Keep the credits with redistributed materials. This export does not assign a new blanket license to the source illustrations.


## Alice pop-up chapter

The Display includes six playable chapters: `#prince`, `#alice`, `#peony`, `#fallen`, `#ophelia`, and `#daffodils`. Contents, Prev/Next, arrow keys, horizontal drags, and the bookmark work across all six chapters. Each turn folds the current exhibit completely, turns a bowed paper leaf, then unfolds the destination. Short or cancelled drags return to the starting chapter. The opening still stops at Contents.

Alice’s chapter is an original procedural paper garden: three spade-card gardeners (Two, Five and Seven), a layered hedge arch, a chessboard path, a branching tree with five curved-petal white roses, paint pots, and brushes. Click a rose or use **Paint a rose** to apply red paint. **Start again** restores the white flowers. Painting state is retained when changing chapters within the current page, and resets on reload. The accessible controls provide the same interaction without precise 3D pointing. Index links open the matching chapter.

New scene code is in `alice-scene.js`; transition sequencing is in `chapter-motion.js`. The existing Index images and research text remain intact. No new third-party assets or runtime dependencies were introduced. The original sculpture/illustration is an interpretation of chapter VIII, with credit in Sources.

Validation: `node --test chapter-motion.test.mjs`. Serve this directory with `python3 -m http.server 4318 --bind 127.0.0.1`.

## The Peony Pavilion

`peony-scene.js` creates a paper moon gate, willow, Du Liniang with a silk fan, a detailed peony flower head, garden rocks, and a small folding pavilion. The flower uses Mint’s CC0 Pink Peony Flower GLB with its original UVs and transformed smooth normals; `peony-geometry.js` isolates the head, spreads the petals and lowers the center beneath the pavilion floor. The willow is an AI-generated watercolor paper cutout. The figures use Dai Dunbang’s 1984 T.99 stamp paintings (Garden Stroll and The Interrupted Dream), reproduced by Xinmin Weekly on 18 November 2022: https://www.sohu.com/a/607354484_318740. Unchanged source photographs are mapped onto traced paper silhouettes, preserving the original faces, costumes and poses. A procedural paper flower remains as a load-failure fallback. **Enter the dream**, or clicking the flower, pavilion, moon or butterfly, gently expands the bloom and reveals two dream figures and a rising paper moon. **Return to the garden** reverses the scene. These are interpretive designs for Scene 10; the existing Index source image and research remain unchanged. Dream state persists across chapters until reload. Reduced motion removes the unfolding animation. The accessible button provides the same interaction as the 3D targets.

The transition regression checks cover all forty-two routes among Contents and the six built chapters, including cancellation and reversal.

### Peony model source

- Source: https://mint.gg/free-3d-models/pink-peony-flower
- License: CC0 1.0; published by Mint as a Mint Modeler generated asset.
- Original: `assets/peony-mint.glb`, 1,745,712 bytes, 19,142 triangles, embedded textures.
- Adaptation: retain triangles above local Y=0.28, compact positions/normals/UVs, normalize the head to width 2.75 before spreading it by 1.18, lower its center, transform normals with the inverse Jacobian, and use a nonmetallic petal material with restrained sheen. The source GLB stays unmodified. The pavilion is grounded at local Y=0.28 above the flattened inner petals.
- Check geometry: `node --test peony-geometry.test.mjs`.

## Dream of the Red Chamber

The fourth chapter opens at #fallen. fallen-scene.js stages Daiyu beneath
a shallow-volume peach tree with tapered branches, opposite a stream, low landscape layers, a
folded page of the Flower Burial Song and a small flower grave.
**Gather the fallen petals** brings scattered petals into the flower bed;
the same button reverses the movement. Clicking Daiyu or the flower grave
offers the same action. Reduced motion settles the petals immediately.
State persists when turning chapters, and resets on page reload.

The figure preserves Dai Dunbang’s published painting, reproduced by Xinmin
Evening News on 31 January 2024. The complete source remains unchanged in
assets/daiyu-dai-dunbang-xinmin.jpg; its pixels are mapped onto traced
Three.js geometry. No character image was generated or repainted.
The historical source, modern display staging, and existing Index image
are separately credited in Sources. Grief and mortality carry a content note.

The peach tree in `peach-tree.js` uses instanced five-petalled flowers, fine
stamens, buds and sparse lanceolate leaves. It keeps an open, asymmetrical
crown above the painted figure. Botanical and modeling references are listed
in Credits; no external tree model or tutorial texture is embedded.

`fallen-garden.js` adds a small Polyfork Taihu Scholar Rock (CC BY 4.0),
a curved paper garden wall with an open moon gate, folded bamboo, six stepping stones and sparse grass. The 92.8 KB GLB
is served locally, credited in Sources, and has a folded-stone fallback.
All additions belong to the existing page groups and fold with the scene.

The Daiyu silhouette is traced with a small margin beyond the facial ink and hair.
The source image stays unchanged; unlit printed-paper shading preserves its fine
facial lines, and drifting petals avoid the face in both viewing distances.

## Hamlet — Ophelia’s flowers

The fifth chapter (`#ophelia`) is built in `ophelia-scene.js`. Waterhouse’s
public-domain 1894 Ophelia is mapped onto a traced paper silhouette with the
original face, hands and costume. The complete image and provenance are bundled
and linked from Sources. An open botanical paper bower frames the seated figure,
with a layered garden floor and a small curved keepsake leaf. This setting is
interpretive staging of Act 4, scene 5.

Six stylized flowering plants form an asymmetrical paper garden with gently
cupped, veined petals and a loose ribbon. An empty card stands for the withered
violets. Click a plant or use **Next flower** to read its role in the speech.
Selected plants gently expand from their grounded stems; reduced motion
settles immediately. Selection persists when turning chapters. The UI separates
the two explicitly stated meanings (rosemary/remembrance, pansies/thoughts)
from open interpretations and leaves flower recipients unassigned.

Contents, horizontal dragging, Prev/Next, bookmark return, the Index entry and
direct links all include Hamlet. The final daffodil chapter follows Hamlet.
Verification: `node --test chapter-motion.test.mjs` covers all forty-two routes,
reverse/cancel gestures, boundary navigation and reduced-motion settling.

## I Wandered Lonely as a Cloud — The daffodils

The sixth chapter opens at `#daffodils`. `daffodil-scene.js` builds an original
paper landscape with a blue-green lake, layered hills, a woodland tree, cloud
cutouts and fourteen botanical paper flowers. Redouté’s public-domain
Narcissus pseudonarcissus plate supplies the original painted flower heads and
leaves. The unchanged scan is mapped onto traced, gently curved silhouettes.
Five foreground specimens have raised trumpet layers; nine smaller flowers form
loose drifts on the shore. Every specimen varies in height, angle and scale.
Paper supports and soft movement tie the layered imagery to the pop-up book.

Click a flower or the poetry leaf, or use **Recall the flowers**, to unfold the
last four lines of the 1815 poem and raise delicate paper stars above the meadow.
**Return to the lakeshore** reverses the movement. Recollection state persists
across chapter turns and resets on reload. Reduced motion settles the fold and
stars immediately and stops the gentle flower movement. All parts stay attached
to their page groups and collapse before a sheet turns.

The scenery is interpretive and does not claim to reconstruct Ullswater.
Botanical and literary sources are listed in Sources and MODEL-CREDITS.txt.
The Redouté source is bundled as `assets/daffodil-redoute.jpg` and credited in
Sources. The existing Index artifact and analysis stay intact, including its
unresolved image credit. The paper flower tutorial is a construction reference;
its photographs and paid templates are not included.

All six desktop/mobile contents entries, direct hashes, Prev/Next, horizontal
dragging, bookmark return and Index-to-Display links are connected. The final
Next control is disabled. The transition suite covers all 42 routes among the
contents and six chapters, cancellation, reversal, boundaries and reduced motion.
