# College pathology image annotations

`site/data/pins.json` contains hand-positioned study prompts for the pathology set. They have been checked visually against the supplied images. They have not been independently validated by a pathologist.

## Coordinates

- The key is a media ID such as `p27-1`, using the one-based page across the three combined PDFs and zero-based image index on that page. The printed slide number can differ.
- Each entry has the form `[xPercent, yPercent, label, explanation]`. The origin is the upper left of the **entire image**, including any masked background. A pin at `[50, 50]` marks the center.
- Position the overlay relative to the displayed image itself. Scale the overlay and image together when zooming or panning. If a frame uses letterboxing or cropping, account for its offset.
- Keep pins as sibling points on an image. A pin indicates a representative area, not a segmented boundary. Unmarked regions have no assigned label.

## Review notes

Page 2 contains an uncaptioned two-panel image. Its observations do not establish a diagnosis. Page 27 has separate views of the exterior and interior of ocular specimens. Preserve both keys.

For low-contrast images and unresolved cellular features, prompts tell the student what to confirm at higher power. Digital enlargement cannot reveal details missing from the original photograph. Do not infer molecular type, tumor grade or a specific cause from a pin.

When replacing an image, compare the saved pin locations against the new pixels before release. Verify that they avoid blank background and can be reached at phone width. Check each new image individually, even if another field has the same diagnosis.

## Image cross-check

Compared all 69 pathology fields and all 160 landmarks with the local images. Refined the two retinal landmarks on p26-0 and the representative areas on x114, x67, x320, x82 and x604. The x364 low-power field now identifies a cellular area without treating normal appendiceal lymphoid tissue as proof of acute inflammation. Confirm muscularis propria involvement at adequate resolution. The 42 supplemental images matched the digests of their pinned collection files.
