# Pathscope · production handoff

Build a dark, mobile-friendly study atlas for Subash's M1 practicals. Compare the college slides side by side, reveal structure labels, practise diagnosis from images or cases, and revise morphology and viva answers. Keep study screens succinct. Treat the uploaded practicals as the coverage baseline. Never invent slides, past questions, grades, frequencies or image labels.

## Milestones
1. Inventory four files (three pathology parts and one microbiology deck). Archive pathology originals, extracted text, raw images and metadata. Inspect for sensitive content before release.
2. Build a static, self-contained site under site/. Use stable PDF page IDs, original fields and optimized local media. Pair gross and microscopic views.
3. Review clinical notes, diagnosis prompts, external image provenance and visual landmarks. Keep uncertain slides separate from scored answers. Ask for authenticated exam papers if none are available.
4. Verify links, controls, scoring, saved items, responsive layout and offline functionality with Chromium. Publish site/ only via GitHub Pages and confirm the deployed version.
5. Run Graphify and record graph artifacts, setup, next steps and validation in the repo.

## Resume
Read this file, README.md if present, and git log. Only trust milestones with corresponding files and checks. Work on main in Finxsub/pathology. Never publish secrets or unreviewed patient identifiers. External media require verified diagnosis and permission. Avoid deploying raw archives in the web bundle.

## Release status

All five milestones implemented. Main holds the editable app, source materials and handoff. GitHub Pages uses the root of gh-pages. The offline branch carries a tested single HTML file. The [README](README.md) explains rebuilds and publication. The study map goes beyond the code graph to cover image and annotation dependencies.

## Written revision update

Theory is the default page. The supplied IBMS I Group D reference covers General, Musculoskeletal and Neurosensory Pathology. See docs/coverage.md for the exact revision, historical question categories and limits. Keep diagnostic pathology accessible even though it has no separate recurrence rank. Important retains the full practical atlas and existing links. Keep microbiology page 4 ungraded pending clarification of the conflicting cabinet labels.

## Illustrated revision and practical cases

Use scripts/check.py and both web and portable smoke tests for releases. Keep theory details, figures, source credits, question history and practical cases separate. Each new diagnosis prompt needs a brief history, one decisive finding and a question, with its explanation stored separately. Keep the primary and additional region coordinates aligned with each image and verify the mobile hit targets. See docs/pins.md and docs/coverage.md.

## Open work requiring evidence

- Obtain the current official M1 syllabus and dated past practical papers. Reconcile by course, year, examination type and question ID. Deduplicate repeated scans. Record exact page references and separate frequency from editorial priority. Do not present generated practice prompts as past papers.
- Ask the course faculty to confirm the uncaptioned p2, adjudicate p22 grading and review landmarks, especially low-contrast fields. Preserve the original source scans. If p2 is confirmed, update its data and change eligibility in both routing and quiz code with new test counts.
- Add a confirmed reusable external retinoblastoma microscopic example when available. Current supplemental coverage for this tumor is gross only. Recheck original host licensing metadata for external assets when direct access is available.
- New releases need the same viewport, offline, scoring, media and deployment checks. Keep supporting evidence in docs rather than adding noise to the study screens.
