# Yosh website

The editorial product website for Yosh, built with Next.js, TypeScript, React, CSS, and Motion. One continuous editorial sheet, with no component library.

## Local development

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Checks

```sh
npm run build
npm run typecheck
npm run lint
```

For production locally, run `npm run build` followed by `npm start`.

## Composition and theme

The bilingual homepage opens with a stone bridge scene. `BridgeOpening` and `BridgeChapterSigns` render the opening and its chapter navigation. The engraving assets live in `public/engraving/`. The scene and character components support reduced-motion preferences.

`app/globals.css` and `app/engraving-layout.css` define the shared page theme. The site serves Instrument Serif and Coming Soon from `public/fonts/`, along with their licenses.

## Yosh and interactions

`Spirit.tsx` draws the ghost on a canvas using poses from `ghost-art.ts`. The homepage sections cover purchase flow, spending authority, members, activity, installation, security and documentation.

The authority section illustrates a 1.00 test USDC shared daily limit, a 0.40 grant total, a 0.20 per-transaction limit, and one-hour expiry. Market Snapshot (0.20) is approved with authority reserved; Market Analysis (20.00) is denied. Both are explicitly simulated examples, with no payment started. Activate either resource name to evaluate or replay it. The budget ruler supports dragging and keyboard control: arrows change the request by one cent, Shift + arrows by five, Page Up/Down by ten, and Home/End reach the daily range endpoints. The visible marker stops at the 0.20 test USDC per-transaction boundary; requests beyond it are denied calmly.

## Product video and resources

`ProductVideo` plays the published Yosh demo in `public/videos/yosh-demo-v11.mp4` using the matching poster and native playback controls. The repository also retains the earlier video files at their published URLs.

Navigation and closing resources link to the homepage anchors and the product source repository supplied in the verified content pack. `lib/links.ts` holds those URLs. Docs provides a curated gateway, identifies source-install prerequisites, and notes that published repository guides may contain older names and examples.

## Installer downloads

The [website installation section](https://2049-web.vercel.app/#get-started) includes terminal and manual ZIP installation for Apple Silicon Macs and x64/ARM64 Windows. Each command installs the user-level Yosh CLI. The Windows preview supports local Devnet queries through Codex.

Before `npm run dev` or `npm run build`, Node runs `scripts/prepare-downloads.mjs`. On a fresh checkout the script uses curl to download the versioned archives from the [Yosh installer release](https://github.com/Niri7981/Yosh/releases/tag/installers-2026-12-03). It verifies SHA-256 and places the files under `public/downloads/`. Subsequent builds reuse matching files. To work offline, put the exact release archives in that directory before building.

Serve these downloads directly from the website. The Mac bootstrap requests byte ranges from the immutable Mac installer revision 1 while the manual download links to revision 2. The Windows PowerShell bootstrap is served as UTF-8 plain text. When changing installers, verify both installation routes and keep previous asset names and digests available.
