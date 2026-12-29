# Theory reference images

[The theory image index](../site/data/reference-images.json) maps each chapter and one-based topic number to an ordered list of figure IDs. Across 80 topics, 34 have at least one match. The 31 distinct images include gross specimens, cropped clinical photographs, illustrations and a DXA scan. Empty lists are intentional. Keep the figure area empty when no suitable match exists. The practical atlas and the older microscopy links in [visuals.json](../site/data/visuals.json) remain separate.

These images are visual aids. They supply no text for the answers and do not imply textbook attribution or clinical review. The image title names the depicted example, which may illustrate only one part of a question. In particular, the retinal specimen for `eye-ent/3` is a comparison, and the saddle embolus in `shock/1` illustrates one example in the classification. The hypersensitivity diagram and DXA scan retain their original Spanish labels.

## Source records

- Numeric IDs resolve through [figures.json](../site/data/figures.json). Each record includes the Commons file page, credit, licence and link, exact download URL and SHA-256 digest. The files are stored locally for the portable reader.
- IDs starting with `x` use the eight gross specimens in [extra.json](../site/data/extra.json). See [supplemental media records](extra.md) and [published credits](../site/media/extra/credits.html) for author, original page, licence, pinned file and digest.
- The 17 additions below use the [Path Deck media manifest at the pinned revision](https://raw.githubusercontent.com/PranayJuneja/PathDeck/f9480d8ebbd74f7c1eeda0a30c189c5acfc09106/content/media.json). Downloaded WebPs were checked against the manifest SHA-256 values, decoded, visually inspected and retained unchanged. The credits record upstream resizing and conversion. Licence information is taken from that manifest. Images retain their respective terms.

| Format | Added figure IDs |
| --- | --- |
| Gross or operative photograph | 27, 64, 69, 85, 89, 287, 304, 314 |
| Clinical skin photograph | 317, 323 |
| Illustration | 207, 326, 369, 391, 401, 421 |
| DXA | 464 |

## Selection checks

Verify the visual content and source title before mapping an image. Exclude micrographs, smear fields, identifiable patients, visible case labels and unsupported matches. For instance, the meningioma photograph in the upstream collection has a visible coded label and was excluded. A tumour from another site is unsuitable solely because the chapter discusses tumours. Preserve explicit comparison captions, image credits and access to uncropped views.
