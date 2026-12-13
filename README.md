# Shubh Rangoli Art — React + Three.js website

A responsive rangoli business website with a procedural interactive 3D mandala, service cards, filterable photo gallery, enquiry form that opens WhatsApp, and mobile navigation.

## 1. Run locally

Install Node.js (LTS), then open this folder in VS Code terminal:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (usually http://localhost:5173).

To test the production build:

```bash
npm run build
npm run preview
```

## 2. Important client details to edit

Open `src/App.jsx` and update these constants near the top:

- `WHATSAPP_NUMBER` — international format, digits only. Example India: `919876543210`.
- `BUSINESS_EMAIL`
- `PHONE_DISPLAY`
- `LOCATION`

Also replace the Instagram and Facebook `href="#"` links with the client's actual social profile URLs.

## 3. Replace sample photos with the client's real rangoli photos

The current gallery uses sample remote images so the layout is visible immediately. For a real client launch, add original, permission-cleared photos to `public/images/`.

Then update the `photos` array in `src/App.jsx` with local paths, for example:

```js
image: "/images/wedding-rangoli-01.jpg"
```

Replace the artist portrait image and the hero image URL in `src/App.jsx` / `src/styles.css` as well. Keep images compressed (WebP preferred) for faster loading.

## 4. Add a real rangoli-making video

Create `public/videos/` and add a compressed MP4 such as `rangoli-process.mp4`.

The current "Watch our art" control opens a placeholder modal. To embed the real video, replace the contents of `video-modal` in `src/App.jsx` with:

```jsx
<video controls autoPlay playsInline style={{ width: "100%" }}>
  <source src={`${import.meta.env.BASE_URL}videos/rangoli-process.mp4`} type="video/mp4" />
  Your browser does not support the video tag.
</video>
```

For the hero background, you can add a muted, short, compressed loop video behind the hero copy. Avoid large autoplay videos on mobile; use a poster image and only load the video when appropriate.

## 5. Deploy to GitHub Pages

1. Create a GitHub repository, for example `shubh-rangoli-art`.
2. Upload the project files (do not upload `node_modules`).
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **GitHub Actions**.
5. Add the workflow below at `.github/workflows/deploy.yml`.
6. Push the files to the `main` branch. GitHub Actions will build and publish the site.

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Vite site to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - name: Install dependencies
        run: npm install
      - name: Build
        run: npm run build
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy
        id: deployment
        uses: actions/deploy-pages@v4
```

The site URL will appear in **Settings → Pages** after the workflow succeeds.

## 6. Notes

- This is a static frontend. The enquiry form opens WhatsApp; it does not store enquiries in a database.
- The 3D mandala is generated in Three.js at runtime. It is a decorative procedural model, not a scan of the client's actual rangoli.
- External sample photos and Google Fonts need an internet connection. Replace sample photos with client-owned assets before launch.
- A custom domain can be connected in GitHub Pages or Vercel. Domain registration and renewal are separate costs.


## Animation upgrade (v2.0 — GSAP)

The CSS/IntersectionObserver animations from v1.1 were replaced by a GSAP engine (`gsap`, `ScrollTrigger`, `ScrollToPlugin`, `SplitText`, `Flip`, `@gsap/react` — all free in the `gsap` package).

| Where | What it does |
| --- | --- |
| **Preloader** (`components/Preloader.jsx`) | Ring draws around the logo, name rises in letter by letter, two curtains part. Plays once per browser session. |
| **Hero** | Image wipes in from the right, headline letters flip up, subtitle/CTA cascade. On scroll the photo, copy and ornaments move at different speeds (parallax). |
| **Marquee** | Loops forever; scroll speed boosts it and scrolling up reverses it. |
| **Services** | Cards rise in 3D row by row, photos parallax inside their frames, mouse-tilt on hover. |
| **About** | Arch photo is unveiled bottom-to-top, "Made with love" stamp spins in and keeps turning with scroll. |
| **3D section** | Opens like a portal as it enters; on desktop it **pins** while the mandala spins and zooms with your scroll (`sceneState` in `motion/gsap.js` bridges GSAP → Three.js). Rendering pauses when off-screen. |
| **Quote** | Words light up as you scroll through. |
| **Gallery** | Filter uses **Flip** (tiles glide to new positions). Tiles tilt toward the mouse, with a light spotlight and a trailing "View" cursor. Click opens the lightbox. |
| **Lightbox** (`components/Lightbox.jsx`) | Photo flies out of its thumbnail and back on close. ← / → keys, buttons or swipe to navigate; Esc to close; focus is trapped. |
| **Navigation** | Short hops glide; long jumps use a cinematic curtain wipe with the section name. Header hides on scroll-down, returns on scroll-up. Active link follows the section. Scroll-progress bar on top. |
| **Buttons** | Magnetic pull toward the cursor (mouse devices only). |

### Where things live

```
src/motion/gsap.js            plugin registration + shared sceneState
src/motion/useSiteMotion.js   all ScrollTrigger / parallax / transitions (read this first)
src/motion/interactions.js    tilt + magnetic helpers
src/motion.css                styles that support the motion layer
src/components/Preloader.jsx  intro
src/components/Lightbox.jsx   gallery viewer
```

To animate something new, add a `data-` attribute in `App.jsx` instead of writing a new tween where possible:
`data-fade` (fade up once), `data-split` / `data-split="chars"` (text reveal), `data-stagger` (children cascade), `data-parallax="8"` (layer moves ±8 % inside an `overflow:hidden` parent), `data-magnetic` (button follows cursor).

### Accessibility and performance

- `prefers-reduced-motion: reduce` disables the whole layer (no preloader, no pinning, no wipes); the page is fully readable and static.
- Phones/tablets skip the pinned 3D scene and all hover effects (`gsap.matchMedia`).
- Rule: GSAP owns `transform`/`opacity` on animated elements, so don't add CSS `transition: transform` to them.

### Updating the GitHub Pages project

For the GitHub repository named `Prajakta-arts`, Vite is configured with `base: "/Prajakta-arts/"`. The GitHub Actions workflow deliberately does not enable npm caching, so it can build even when no `package-lock.json` is committed.

To update the live project, extract this ZIP and upload/replace the project files in the root of the existing `Prajakta-arts` repository. Keep the `.github/workflows/deploy.yml` file and its folder structure. Commit the changes to the `main` branch, then check the Actions tab for a successful Pages deployment.
