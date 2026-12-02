# Claude Code playbook — building the IMAGINE THAT website

This guide is designed to help Claude Code extend this approved visual prototype into the main IMAGINE THAT application repository.

## 1. Install the skills that are actually useful

Claude Code discovers skills from `~/.claude/skills/<skill-name>/SKILL.md` (personal) and `.claude/skills/<skill-name>/SKILL.md` (project). Project skills are ideal for this project because the brand constraints should travel with the codebase. This ZIP already includes a project skill at `.claude/skills/imagine-that-brand/SKILL.md` and a root `CLAUDE.md`.

Install these selectively. They overlap in places; do not install every design skill just to make the tool list longer.

### A. `frontend-design` — essential, published by Anthropic

Purpose: distinctive art direction, typography, palette, layout, avoiding generic template-like websites, and designing the page around the actual product.

Install:

```bash
npx skills add anthropics/skills --skill frontend-design -a claude-code -g
```

Use it for the initial visual concept, landing-page structure, typography, spacing and visual critique.

Repository: https://github.com/anthropics/skills/tree/main/skills/frontend-design

### B. `ui-ux-pro-max` — design-system and UX reference library

Purpose: generate and compare design systems, style directions, component patterns, color palettes, type pairings and UX recommendations. Use this as a research/reference assistant, not as a reason to change the approved brand direction.

Install as a Claude Code plugin:

```text
/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
/plugin install ui-ux-pro-max@ui-ux-pro-max-skill
```

Alternative CLI install from the project root:

```bash
npx ui-ux-pro-max-cli init --ai claude
```

Repository: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

### C. `emil-design-eng` — interaction craft and animation quality

Purpose: interaction details that separate polished interfaces from merely functional ones: hover and press states, easing, timing, choreographed entrances, clip-path reveals, pointer/touch behaviour, and motion performance.

Install as a Claude Code plugin:

```text
/plugin marketplace add emilkowalski/skills
/plugin install emil@emilkowalski
```

Useful namespaced skills include `/emil:animate`, `/emil:choreograph`, and `/emil:review-animations`.

Repository: https://github.com/emilkowalski/skills

### D. `impeccable` — visual critique and refinement

Purpose: catch generic AI styling, refine visual hierarchy, and run deliberate polish/critique/audit passes after the first implementation.

Install from the project root:

```bash
npx impeccable install
```

Restart/reload Claude Code, then initialize:

```text
/impeccable init
```

Use `/impeccable critique`, `/impeccable polish`, `/impeccable bolder`, or `/impeccable audit` when those commands are available in the installed version. Run critique before adding more decoration.

Repository: https://github.com/pbakaus/impeccable

### E. `frontend-ui-engineering` — implementation quality

Purpose: accessible, responsive and maintainable frontend implementation, component structure, responsive behaviour, keyboard support and UI state. This is especially useful when the marketing site is moved into the existing React/TypeScript codebase.

Install:

```bash
npx skills add addyosmani/agent-skills --skill frontend-ui-engineering
```

Repository: https://github.com/addyosmani/agent-skills/tree/main/skills/frontend-ui-engineering

### F. `playwright-cli` skill — browser inspection and visual QA

Purpose: let Claude Code open pages, inspect interactions, run browser workflows and take screenshots for visual QA. It is a testing/browser skill, not a design-direction skill.

Install the CLI and its Claude Code skill:

```bash
npm install -g @playwright/cli@latest
playwright-cli install --skills
```

Documentation: https://playwright.dev/agent-cli/skills

## 2. Recommended working combination

Start with these four:

1. `frontend-design` for the art direction.
2. `imagine-that-brand` (already included in this ZIP) for project-specific rules.
3. `emil-design-eng` for interaction and motion quality.
4. `playwright-cli` for real browser review and screenshot testing.

Use `ui-ux-pro-max` to support design-system decisions, and `impeccable` during the critique/refinement pass. More skills do not automatically create a better design; overlapping instructions can dilute a clear direction.

## 3. Reference-site study protocol

Reference: https://ttm.supply/

Ask Claude Code to inspect the reference site in a real browser from top to bottom, not merely summarize the homepage. With Playwright, it should:

1. Open the homepage at desktop size and capture the initial viewport.
2. Scroll through every section, including the lower-page CTA and footer.
3. Open and inspect `/how-it-works/`, `/examples/`, `/pricing/`, and `/support/`.
4. Inspect navigation, menus, hover states, section transitions, example filters, pricing controls, FAQ interactions and responsive breakpoints.
5. Capture screenshots at desktop (1440 × 900) and mobile (390 × 844).
6. Write a short reference analysis: composition, page rhythm, hierarchy, spacing, motion, interaction patterns and why each pattern works.

Use the reference to understand quality, pacing and interaction logic. Do not copy TTM's brand identity, source code, copy, images, template graphics or exact layouts. IMAGINE THAT must have its own visual concept and story.

## 4. The approved IMAGINE THAT creative direction

**Concept:** THE VISUAL ENGINE — a cinematic, editorial creative-technology world built around the transformation of a source image into a new visual direction.

**Palette**

- Signal red: `#D20D0D`
- Red highlight: `#F12720`
- Warm cream: `#F5F0E8`
- Near black: `#090909`
- Paper: `#EBE5DC`

**Typography**

- Display: Anton (fallback Impact)
- UI and body: Space Grotesk (fallback Arial)

**Visual grammar**

- Oversized and expressive display typography.
- Editorial asymmetry and deliberate negative space.
- Layered translucent planes, apertures, portals, frames and controlled light.
- Subtle grain and material texture.
- Thin rules, small technical labels and a restrained information grid.
- Dramatic transitions between cream editorial sections and deep red/black cinematic sections.

**The non-negotiable constraint**

Do not add decorative jewellery imagery or jewellery-themed ornament. No floating gemstones, diamond motifs, jewellery silhouettes, rings, earrings, necklaces, jewellery props or random fashion models to decorate the site. Actual jewellery images may appear only inside genuine product demos, upload examples or real output showcases. When real product images are unavailable, use interface previews and abstract art direction—not substitute decorative objects.

## 5. Copy and product truth

IMAGINE THAT is an AI-powered web application that automates jewellery product photography. Users upload ordinary product images and can generate realistic model imagery, customize backgrounds using visual references, modify image angles, remove unwanted objects, apply brand logos, process images in bulk and use universal prompts to maintain consistency.

The system is intended to integrate Google's Nano Banana technology, React.js, Node.js, Supabase and Cloudflare R2. Do not claim that a feature is live, connected or production-ready unless the repository confirms it. The landing page's app mockup in this prototype is illustrative and its Generate button intentionally does not call an AI endpoint.

## 6. Master prompt for Claude Code

Copy this prompt into Claude Code from the root of the existing IMAGINE THAT repository after the relevant skills are installed:

```text
You are the creative director, senior digital designer and design engineer for IMAGINE THAT.

First read CLAUDE.md and .claude/skills/imagine-that-brand/SKILL.md. Use the frontend-design, emil-design-eng and frontend-ui-engineering skills where relevant. Use Playwright to inspect, capture and test the work.

PROJECT
IMAGINE THAT is an AI-powered visual creation platform for jewellery businesses. A user uploads a source product photograph, provides a prompt and/or visual reference, and generates professional marketing visuals. The platform supports model imagery, background changes, angle editing, unwanted-object removal, logo application, bulk image processing and universal prompts for visual consistency. The expected stack is React/TypeScript on the frontend, Node.js on the backend, Supabase for authentication/data and Cloudflare R2 for image storage, with Google's Nano Banana technology for image generation. Verify the actual repository and do not invent integrations.

REFERENCE STUDY
Open https://ttm.supply/ in a browser and inspect the entire homepage from top to bottom. Then inspect /how-it-works/, /examples/, /pricing/ and /support/. Capture desktop and mobile screenshots. Study the composition, pacing, typography, negative space, motion, menus, cards, interactive showcases and footer. Use the design principles that are useful, but DO NOT clone TTM's assets, branding, copy or page layout. Create an original IMAGINE THAT experience.

APPROVED ART DIRECTION — ONE DIRECTION ONLY
The concept is THE VISUAL ENGINE: cinematic editorial creative technology. Palette: signal red #D20D0D, highlight red #F12720, warm cream #F5F0E8, near black #090909, paper #EBE5DC. Display font Anton; UI/body font Space Grotesk. Use overscale typography, high-contrast sections, asymmetric editorial grids, deliberate negative space, layered translucent planes, abstract portals/frames, controlled lighting and subtle material grain. Avoid generic SaaS cards, random gradients, generic AI illustrations, excessive rounded boxes and decorative clutter.

STRICT JEWELLERY RULE
The platform happens to serve jewellery businesses; its brand identity must NOT look like a jewellery store. Never add unrelated jewellery visuals, floating diamonds, gemstones, ring/necklace/earring illustrations, jewellery props or fashion models just to fill empty space. Real jewellery photographs may be used only to explain actual platform inputs, outputs or specific product capabilities. If real photos are unavailable, use abstract compositions, typography, interface mockups and visual-system graphics. Do not break this rule even when making the site more expressive.

EXPERIENCE GOAL
Build a designer-led, Awwwards/Behance-calibre marketing microsite with purposeful movement and a memorable first impression. It should feel art-directed, not generated from a website template. Include:
- A short, skippable splash/loading sequence with progress and a considered transition into the hero.
- A strong full-screen hero with a distinctive IMAGINE THAT wordmark, one clear proposition and a primary CTA.
- A story about the problem, the AI visual workflow, product capabilities and business impact.
- A scroll-led four-stage narrative: source image → creative direction → AI generation → finished visual.
- A genuine product-interface preview using verified app capabilities; clearly label it as a concept preview if it is not connected to the app.
- An interactive visual-direction demo that changes art direction through deliberate controls.
- A final cinematic CTA, meaningful FAQ and memorable image-led footer.
- Small Easter eggs that reward exploration but do not obstruct navigation or usability.

MOTION / INTERACTION
Use GSAP + ScrollTrigger where they add real value: timeline choreography, pinned narrative, scrubbed transformation, masked reveals and controlled parallax. Use CSS for simple transitions. Avoid scroll hijacking, excessive cursor gimmicks, animation on every element and motion that delays access to content. Respect prefers-reduced-motion. Support touch, keyboard and focus-visible states. Keep animations performant by prioritizing transform and opacity.

DESIGN PROCESS
1. Inspect the existing repository before changing anything. Identify framework, routing, components, CSS system, app entry points and existing design tokens.
2. Build a compact design plan: palette, type scale, layout rules, motion grammar, section sequence and desktop/mobile behaviour.
3. Explain which parts of the TTM reference informed the work and how the IMAGINE THAT concept differs.
4. Map the current HTML prototype to the real app structure. Preserve real app functionality and routing.
5. Implement in small, coherent sections. Use reusable components and central design tokens.
6. Do not add fake product metrics, fake customer logos, fake testimonials, unsupported pricing or backend success states.
7. Run the site locally. Use Playwright to inspect 1440×900 desktop and 390×844 mobile. Capture screenshots of the top, middle, process, interactive demo and footer.
8. Test navigation, menu, CTAs, accordions, direction switcher, process controls, reduced-motion mode, keyboard focus, horizontal overflow and missing assets.
9. Critique the screenshots as a senior designer. Fix spacing, contrast, typography, composition, responsive balance and animation timing before adding more details.
10. Finish with a concise list of files changed, interactions implemented, tests run and any backend integrations that remain intentionally disconnected.

Do not stop after producing a plan. Once the repository is understood, implement the best coherent version that fits the existing architecture. Do not ask me to restate requirements already contained here.
```

## 7. Suggested sequence for a strong result

1. Run Claude Code in the actual repository root so it can read the project files and the included `CLAUDE.md`.
2. Install/enable the skills above, then start a fresh Claude Code session so project and plugin skills are discoverable.
3. Ask it to inspect TTM and the repository before writing code.
4. Build the marketing page as a clearly separated route/layout; do not tangle the marketing microsite with the authenticated image-generation workspace.
5. Use screenshots as a design review loop. Do not approve a page based only on the agent saying it looks good.
6. After the landing page is approved, port the visual system into React components and connect real routes, authentication and generation actions.

## 8. Technical notes

- GSAP ScrollTrigger is suitable for scroll-linked timelines, pinning, scrubbing and section choreography: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- Keep page copy short, specific and user-facing.
- Keep the marketing page and app UI visually related but not identical: the former earns attention; the latter helps users work quickly.
- Treat “Awwwards / Site of the Day level” as a quality aspiration, not a guaranteed award or objective certification.
