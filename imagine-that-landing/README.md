# IMAGINE THAT — landing page prototype

A self-contained, responsive HTML/CSS/JavaScript landing-page prototype for IMAGINE THAT, an AI-powered visual creation platform for jewellery businesses.

## Run it

1. Unzip the folder.
2. Open `index.html` in a modern browser, or serve the folder locally:

   ```bash
   python -m http.server 8000
   ```

3. Visit `http://localhost:8000`.

The prototype uses one locally included abstract hero/footer artwork. Google Fonts and GSAP are loaded from CDNs when internet access is available. The page still works with CSS/vanilla-JS fallbacks if GSAP is unavailable.

## What is included

- Intro splash sequence with skip control
- Responsive header and mobile navigation
- Cinematic hero and animated marquees
- Editorial brand manifesto
- Four-stage scroll-led product story
- Capabilities showcase
- Illustrative application UI preview
- Interactive art-direction switcher
- FAQ accordion
- Closing CTA and cinematic footer
- Scroll progress, pointer details, reveal transitions and easter eggs
- Reduced-motion and keyboard-accessibility considerations
- Brand assets: wordmark SVG, app icon SVG and favicon SVG
- Campaign banner and footer crops generated from the abstract portal artwork
- `CLAUDE.md`, a project-specific `imagine-that-brand` skill and a detailed `CLAUDE_CODE_GUIDE.md` with skill installation commands and a master handoff prompt

## Important prototype boundary

The dashboard in the landing page is illustrative, not a live connection to Supabase, Cloudflare R2 or Google's Nano Banana model. The “Generate visual” button intentionally displays a message explaining that the AI API must be connected. Replace the illustrative workspace with screenshots or live components from the real app once they are ready.

The abstract visuals are intentional brand artwork. The `campaign-banner.webp` and `footer-image.webp` files are ready-to-use banner/footer background crops, and the `brand/` folder contains starter SVG identity assets. No decorative jewellery imagery is used. Jewellery photographs should appear only in actual feature demonstrations or real product-output examples.

## Brand system

- Signal red: `#D20D0D`
- Warm cream: `#F5F0E8`
- Near black: `#090909`
- Display: Anton
- UI/body: Space Grotesk
- Motion: restrained, purposeful, and reduced-motion aware
