# theonlywaytocook.com

A love letter to mise en place, and a scroll-driven explainer of how Spoonjoy structures recipes: steps that make things, with outputs feeding later steps.

- `index.html` holds the page copy. `src/stage.ts` is the scroll engine for the recipe section, `src/art.ts` draws the bowls and dishes, `src/chaos.ts` draws the burning-garlic scene, and `src/recipes.ts` holds the three recipes in Spoonjoy's shape.
- `npm run dev` runs it locally. A merge to `main` builds it and deploys the Cloudflare Worker (`.github/workflows/deploy.yml`; `npm run deploy` does it by hand), which serves the static build and redirects www to the apex. A pull request merges by itself once Ouro check passes, and https://theonlywaytocook.com/version.txt says which commit is live.
- `node scripts/frames.mjs <url> <outdir> <w> <h> [reduced] [recipe] [chromium|webkit]` screenshots the page at fixed scroll points; `node scripts/og.mjs <url>` renders `public/og.png` from the hero, and `scripts/fonts.py` subsets the fonts into `public/fonts/`.
- `src/ouro/` holds Ouro HX's static CSS from release tag v1.3.1311 (`site/public/css/`); the recipe switcher and the jump control are its segmented choices.

Photos are from Wikimedia Commons under CC licences, credited on the page.
