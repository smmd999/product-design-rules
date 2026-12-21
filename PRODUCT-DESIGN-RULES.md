# Product design rules — experimental

Read before designing. Respect project requirements, existing design systems, accessibility and authorized tools.

## 1. References and scope
- Read `reference-library/product/NOTES.md`. Inspect 2–4 relevant references for small changes and 8–10 for full redesigns; inspect relevant annotated images in `avoid/`. Open images individually at full resolution, zooming into borders, radii, spacing, icons, typography and states. Never use contact sheets.
- Research the actual product and its UX when given a link. If references do not fit, research well-designed industry leaders. Adapt principles to the product's tone, not an unrelated aesthetic.
- Fix UX problems, redundant labels and missing essential functionality. Preserve brand essence; keep colour changes within the existing hue family unless requested otherwise.
- For full redesigns include the core working screen with realistic content, not just the empty state. Limit to one or two screens unless more are requested.

## 2. Content and typography
- Minimize floating helper text; progressively disclose it via tooltips, expansion or appropriate containers. Avoid muted uppercase eyebrow labels, decorative emojis and lorem ipsum. Use realistic fictional names, representative numbers and public or authorized content; never expose private data.
- Choose licensed, available typefaces suited to the product: Liter, Söhne, Inter Variable or Switzer are examples. Avoid stock Inter and Instrument Serif. Use at most three families with distinct roles. Neutral black, white or untinted grey text; no decorative monospace outside actual code.

## 3. Icons and avatars
- Match icon style to product tone: Phosphor for serious enterprise, distinctive intermediate libraries, Hugeicons or filled Lunicons for playful products. Choose filled versus stroked deliberately. Avoid Lucide, Tabler, Feather and Heroicons.
- Avoid initials avatars; study `reference-library/avatar/dither-avatar.png` and `reference-library/avatar/subagent-avatar/` for dithered avatars and agent motifs.

## 4. Artwork
- Study Kobalt, Cloudflare, Bolter and Intuned for abstract, minimal, symmetrical illustrations that complement rather than duplicate the UI. Never use soft gradients merely to fill empty backgrounds.

## 5. Borders and surfaces
- Avoid unnecessary borders on minor elements (buttons, badges, reactions, avatars).
- **Mandatory: never use visually dominant, bright or high-contrast strokes on prompt bars or large cards.** Flat, borderless surfaces usually look better. If a stroke is needed, choose a faint colour, a 0.5px stroke, or both, as appropriate to the rendered design. Preserve necessary accessible control boundaries and focus indicators. Inspect the actual result at normal size and zoomed in; correct conspicuous outlines before delivery.
- Never put drop shadows on prompt bars. Separate adjacent options with spacing, not vertical dividers.

## 6. Layout
- Use consistent spacing, padding, type sizes, colours and tokens; eliminate misalignment, clipping and overflow.
- For nested surfaces with a gap of 24px or less, use concentric corners (outer radius = inner radius + gap), equal gaps on all four sides and measure them before delivery. Where both surfaces have strokes, match their colour and width. This does not apply to presentation slides.

## 7. Implementation and delivery
- Use requested tools and authorized workspaces. For Figma work read `workflows/figma.md`; for requested presentation exports read `workflows/presentation.md`. Code-first work does not require Figma.
- Regular desktop design target: 1600×900 or equivalent 16:9; respect actual project viewport requirements. Use authorized local previews; never deploy publicly without permission.
- Use official permitted SVG logos and official device mockups for the exact model; never hand-draw phone frames, notches or status bars.
- Use real kit components and states where compatible: `kits/coss-ui/` (neutral/work UI, ui/ and particles/), `kits/lime/` (warm consumer UI, including glow buttons), `kits/bencho/` (interactive motion blocks, especially playful products; inspect the live demo at https://bencho.dev/blocks/<block>). Restyle to the brand and preserve project conventions.
- Capture actual rendered screens at high resolution, inspect edges and corners, fix defects and recapture. Run applicable automated checks, disclose unavailable checks or genuine exceptions, and show the final preview. Propose useful high-resolution reference additions after delivery; never commit private material.

## Final verification
- References and UX research appropriate to scope; no relevant avoid patterns (1).
- Content, type, icons, avatars and artwork comply (2–4).
- Prompt bars and large cards have no conspicuous strokes; necessary borders are subtle and accessible (5).
- Consistent tokens, measured nested geometry, no clipping or overflow (6).
- Applicable workflows and checks completed; actual rendered result inspected and corrected (7).
