# Pathscope · IBMS I Pathology theory and M1 practicals

[Open the app](https://finxsub.github.io/pathology/) · [Compare squamous and basal cell carcinomas](https://finxsub.github.io/pathology/#compare/p14,p21) · [Download one offline HTML file](https://github.com/Finxsub/pathology/raw/refs/heads/offline/Pathscope.html)

## Study workflow

- Start with [Theory](https://finxsub.github.io/pathology/#theory) for General, Musculoskeletal or Neurosensory Pathology. Choose First priority for the six most recurrent chapters. Choose a topic from the chapter menu or follow the arrows. Use reading mode to hide navigation. Past questions opens a side panel that closes with Escape, the close button or a swipe to the right. Practice offers mock papers and related exercises. Mark reviewed to save chapter progress in the current browser.
- Open a [practice question](https://finxsub.github.io/pathology/#theory/shock/2), then choose **Write your answer**. **Use answer plan** inserts the guiding questions into an empty draft. Use `# ` for headings, `- ` for bullets, `→` for flowchart steps and `|` between table cells. Put each row on a new line. Check off the parts you covered. Drafts and checklists stay in the current browser. Use your own copy of Robbins to check medical content. **Original course notes** opens the earlier revision material, which has no verified Robbins attribution.
- The [Mock papers](https://finxsub.github.io/pathology/#theory/mock/1) section includes six generated 20-mark sets. Write the paper before using the review links. Forecasts are also generated practice.
- Search notes, paper IDs, slide names or features with the search box or slash key. [Important](https://finxsub.github.io/pathology/#atlas) keeps all the original Pathology and Microbiology practicals together. Select a subject or topic group there.
- Open a topic. Tap an open ring or a matching label to inspect a feature. Dashed rings mark further examples. Use the arrows to switch between the college specimen, gross views and supplemental examples. Tap the image or expand button for a full-screen view. Pinch, use the wheel, double-tap or press + and − to zoom. Drag to pan. Press 0 to fit, use the left and right arrow keys to change specimens and press L to toggle landmarks. Select a feature to centre it, then choose Next to inspect additional examples. The opacity slider adjusts ring visibility. College notes uses the same viewer for the original annotated pages.
- In Compare, change either specimen using its title. Switch between microscopic findings, typical gross morphology, diagnostic prompts and viva questions. Some topics have no gross photograph. In that case the text changes and the existing photograph retains its true label.
- In Spotter, choose Image spotter, Find a feature, Diagnosis cases or Viva cards. Choose Tumors to concentrate on the twelve tumor topics. College slides isolates the practicals. Extra examples tests transfer to other images. Diagnosis cases give a history and one distinguishing finding. Recall the answer and self-mark, or select Show choices. These are original revision prompts.
- Saved shows bookmarked slides, pairs and progress. Correctness is stored in browser local storage under pathscope. A topic goes to Needs review if its most recent graded attempt was incorrect. Results do not sync across devices, profiles or the offline file. No login or backend is required.
- Download the portable HTML and open it in a modern browser to revise without internet. It includes the same images and per-slide notes. The full page-by-page viewer is also available [on the site](https://finxsub.github.io/pathology/notes.html).

## Coverage

Theory follows the [supplied Group D reference](https://github.com/Finxsub/syllabus/blob/e4a0f4a8330d54018a1afac0c416cbc85dd3810f/IBMS_Master_Import.md#subject-d). The 16 chapters contain 80 written exercises with 252 guiding questions, archived notes with 321 additional explanatory points, 80 flow diagrams, 80 tables, 47 board and 28 internal question summaries, and eight forecasts. Priorities describe historical chapter recurrence. They do not predict the next exam.

The theory reader uses [31 non-microscopic visual references](docs/reference-images.md) across 34 topics. Each has a source and licence link. The practical slide viewer remains separate.

Important contains 20 pathology and 29 microbiology records. 60 practical images and 42 reference photographs. 160 labelled features and 238 additional locations across 69 pathology images. Scored modes exclude the uncertain opening pathology field and the cabinet with conflicting labels on microbiology page 4, leaving 100 spotter images, 157 feature prompts, 50 diagnosis cases and 51 viva questions. The twelve tumors have three cases and three viva questions each.

The uploads establish the supplied material, not a current official syllabus or exam frequency. See [course evidence](docs/coverage.md), [clinical review](docs/pathology-review.md), [landmark conventions](docs/pins.md) and [image provenance](docs/extra.md). No independent clinical review has been obtained. Source captions remain in the archive, including the discrepant diffuse astrocytoma grade. The app discusses the discrepancy. Do not use study answers for clinical decisions.

## Development

The site is plain HTML, CSS and JavaScript. Run commands at the repository root. No build, API key, npm installation or environment variable is needed for development.

```sh
python3 -m http.server 3000 --directory site --bind 127.0.0.1
```

Open the local server in a browser. Opening site/index.html from the filesystem prevents JSON loading in many browsers. Use the portable build for a local file. For the cloud computer use /workspace/pathology, bind to 0.0.0.0 and check for a free port first.

## Handoff for a new maintainer

Read [PLAN.md](PLAN.md) and the latest git log. Keep edits on main. The gh-pages and offline branches are generated snapshots. Preserve unrelated changes and never force-push them.

| Path | Responsibility |
| --- | --- |
| sources/pdf | All three original pathology parts and microbiology PDF. Filenames use physical page ranges. |
| sources/catalog.json | Page-by-page printed text, raw image names and digests. Vector handwriting is preserved visually, not transcribed as searchable text. |
| sources/images | Original embedded pathology images and alpha masks. Combine masks before checking display or pin positions. |
| site/media | Local web images, original annotated pathology pages and the supplemental collection under extra. |
| site/data/pathology.json | Topic ID, physical pages, category, behavior, identification points, typical morphology, differential, scenarios and viva. |
| site/data/microbiology.json | Compact rows with page number, title, group, recognition clue, explanation and distinction. |
| site/data/media.json, pins.json, extra.json | Display dimensions, positions and reference cases. Source links and image-specific licence terms live in the credits and provenance files. |
| site/theory.js, site/data/theory.json | Written revision, chapter filters, source question references, progress, mock papers and links to practicals. |
| site/data/prompts.json, reference-images.json | Exam prompts, answer checklists and selected non-microscopic references keyed by chapter and topic number. |
| site/data/visuals.json, figures.json | Per-topic flow steps, tables, figure IDs, author credits, licences, pinned file URLs and digests. |
| site/viewer.js, viewer.css, data/regions.json | Gesture controls, feature rings and additional coordinates. |
| site/app.js, style.css | Hash routing, search, atlas, comparison, digital zoom, landmarks, notes, progress and persistence. |
| site/quiz.js, quiz.css | Practice settings, question decks, timers, grading and retries. |
| site/fonts, site/data/icons.json | Local Inter, DM Sans, Manrope, and Lucide icons with licence files. |
| scripts | Extraction, data checks, browser tests, bundling, Graphify enrichment and branch publishing. |
| graphify-out | Generated Graphify report, code graph and linked study maps. Download the HTML files and open with internet access for the pinned graph rendering library. |

### Editing slides

1. Identify the physical page, counting the pathology title page as 1. The printed slide number is offset by one after the uncaptioned page. Topic p14 uses image p14-0. Combined adjacent gross views share the first topic ID. Keep IDs stable for saved progress.
2. To regenerate course images from unchanged source PDFs run `python scripts/extract.py` with PyMuPDF and Pillow installed. Inspect the diff. This overwrites generated media and catalog files. It does not regenerate clinical notes, reference photos or hand-reviewed markers.
3. To add an example, verify the source diagnosis, allowed reuse, attribution, dimensions and digest. Store the asset locally under site/media/extra. Append a unique entry in extra.json and matching attribution section in credits.html and docs/extra.md. Refer to the full uncropped image in percentages. Check each landmark visually at standard size and zoom. Never infer a precise grade from a field alone.
4. For new diagnoses add the data row, update groups and suggested comparisons in app.js, then review distractors in quiz.js. Avoid an overlapping diagnosis as a wrong answer. Extend scripts/check.py when adding pages outside the baseline. Keep incomplete material out of marked questions.
5. Before a release run validation and inspect desktop and mobile layouts. Confirm no patient identifiers, credentials, missing attributions or invented paper tags have entered the public archive.

### Verification and publication

Tested with Python 3.12, PyMuPDF 1.26.6, Pillow 13.0.0, Playwright 1.62.0 and Chromium. In a fresh environment use a virtual environment and install the versions below. The test prefers system Chromium and otherwise uses Playwright Chromium.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install pymupdf==1.26.6 pillow==13.0.0 playwright==1.62.0
# Only if system Chromium is missing
python -m playwright install chromium
# With the local server running in another terminal
python scripts/check.py
python scripts/smoke.py http://127.0.0.1:3000/
python scripts/offline.py Pathscope.html
python scripts/smoke.py Pathscope.html
```

The browser tests exercise each practice format, actual scoring, all image decodes, theory search, mock navigation, chapter review, ungraded exclusions, pair changes, bookmarks, label visibility and narrow-screen hit targets. The offline test serves only the single bundled file, then disconnects Chromium. It does not test a particular phone's file manager.

After committing and pushing reviewed main changes, an authorized publisher runs the following. The scripts push new fast-forward commits without switching branches. The web publication contains only the committed site tree. The downloadable file is generated from the working tree, so start with a clean checkout.

```sh
scripts/publish.sh
scripts/publish-offline.sh Pathscope.html
gh api repos/Finxsub/pathology/pages/builds/latest --jq '[.commit,.status,.error]'
git rev-parse HEAD:site
gh api repos/Finxsub/pathology/commits/gh-pages --jq .commit.tree.sha
```

Check for a built status at the new gh-pages SHA and matching site tree hashes. Verify the environment URL in the latest successful github-pages deployment. A push alone does not establish deployment. Public originals are already archived on main. Preserve existing credit and licence information.

### Graphify

Run in a separate virtual environment with graphifyy 0.9.137 and its PDF extra. No model or remote semantic extraction is required.

```sh
python -m pip install 'graphifyy[pdf]==0.9.137'
graphify update .
python scripts/study_map.py
graphify explain 'renderStudy()'
```

The standard graph and report describe code relationships. The companion study-map.json and study-map.html include explicit joins from the runtime loader to topic groups, topics, original PDFs, course photographs, reference images, pin labels and extra regions, theory answers, diagrams, tables, figures, exam records and mock sets. They do not infer medical relationships from pixels. Rebuild after code or content changes. Only commit the graph outputs listed in .gitignore, never tool caches.
