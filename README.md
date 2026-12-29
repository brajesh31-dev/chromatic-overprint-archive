# Chromatic Overprint Archive

![Original symbolic overprint cover](site/art/cover.svg)

Independent fictional print-inspired editorial archive and real bounded four-layer rectangle registration workbench. Four artificial layer arrangements are partitioned into exact disjoint regions, each with an explicit bit mask and deterministic symbolic RGB color. This is a screen-only graphics model, not an actual ink, pigment, printing, calibration or fabrication process.

## Contents
- [Live site](https://brajesh31-dev.github.io/chromatic-overprint-archive/)
- [Plate archive](site/work.html)
- [Register bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact partition and symbolic color
The artificial domain is [0,10]². Four original integer rectangles are clipped to the domain after offsetting one selected layer by −1,0,+1 along each axis. Disabled layers do not participate. Collect visible rectangle edges plus domain edges independently along each axis, sort and deduplicate. Each resulting elementary rectangular region has constant membership in all four layers, which is represented by a bit mask. Its area is exact integer width×height.

For nonempty mask, symbolic channel value = round(product of selected layer bytes / 255^(selected-count−1)), computed once per channel. Empty mask is white. The palette is four independent original screen triples; this formula is NOT physical pigment mixing, calibrated color, light-linear compositing or ink prediction. Actual SVG region fills use these explicit RGB values, rather than browser blend modes.

The sixteen region-mask areas sum to100. Covered area=100−mask0, all-four area=mask15, selected visible area=sum of masks containing that layer. Default Block gives64 covered/4 all-four/25 selected; mask15 RGB(31,24,10) fills the (4,4)–(6,6) region. Move layer1 by+1,+1: covered59, four4, selected25. Hide layer1: covered55, four0, selected0. Stripe archive has covered80, four0, selected30.

## Interaction
Choose a plate, one selected layer and its absolute offsets from the original. Show/hide individual layers using native checkboxes. The draft is isolated until Apply. Undo restores up to30 prior applied states; Reset returns Block, layer1, offsets0, all visible. Archive links carry one allowlisted plate key. No state persists or contains personal data.

```mermaid
flowchart LR
 A[Draft layer offset visibility] --> B[Apply and history]
 B --> C[Clipped rectangles]
 C --> D[Exact partition edges]
 D --> E[Region mask and symbolic RGB]
 E --> F[Actual SVG fills]
 D --> G[Area receipts]
```

## Verification
Runtime uses local HTML/CSS/ES modules/SVG only. Node24 fixture verifies all4 plates×4 selected layers×9 offsets×16 visibility masks=2304 states against independent unit-cell enumeration. Exact color is checked by an independent BigInt rational rounding oracle; every rendered region area and color is verified.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted browser independently sums actual SVG rectangle areas by mask, checks bounds and explicit computed RGB, visible layer outlines and receipts, native keyboard/touch, draft/apply/undo/reset/archive, art/canonical pages/404, no errors or overflow at four widths and both motion preferences. Pages requires Node and Chromium before deploy; CodeQL scans JavaScript and Actions. Observe actual final run evidence before claiming live.

## Provenance
Official Framer public [afterprint](https://www.framer.com/marketplace/templates/afterprint/) listing informed broad poster-editorial hierarchy only. All original rectangle plate SVGs, layout, text and independent code were created for this fictional project. No copied assets, source, fonts, real client work, printing or fabrication claims, audio, license grant, release or registry distribution.

## Observed publication evidence (2026-12-29 UTC)
Exact source commit `f2370417d134ec0ac933068ba8cc8c94f98b87fa` passed [GitHub Pages](https://github.com/brajesh31-dev/chromatic-overprint-archive/actions/runs/52552230003) with both Node suites, eight hosted Chromium overprint journeys and deployment. [CodeQL](https://github.com/brajesh31-dev/chromatic-overprint-archive/actions/runs/52552230058) scanned four of four JavaScript files and two of two Actions files, with uploaded results. A second independent oracle calculated every rectangle subset intersection by direct bounding box intersection, obtained exact disjoint mask areas by inclusion-exclusion, and independently compared region classification, BigInt color rounding and disjointness. All 2,304 configurations, 186,624 inclusion-exclusion terms, 35,006 rectangles, 386,810 pairwise overlap checks and 220,664 assertion groups passed.

Direct deployed browser verified Block 64 covered/4 four-layer/25 selected, mask 1111 and central region `(166,166,68,68)` computed `rgb(31,24,10)`. Native keyboard End moved the draft offsets to +1/+1 without changing applied geometry; Apply yielded 59/4/25 and shifted selected outline to (98,98,170,170). Undo restored Block. Space on Layer 1 then Apply yielded 55/0/0 mask1110, selected outline absent; Reset restored all. Four original archive SVGs loaded and Stripe archive initialized 80/0/30. Actual summed SVG region areas matched displayed table. No application browser errors or horizontal overflow observed. At inspection main only, zero open PRs/issues and zero open code-scanning, Dependabot, malware and secret-scanning alerts. These are observed checks, not a guarantee of future security or physical print accuracy.
