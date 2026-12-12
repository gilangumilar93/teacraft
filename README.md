# TeeCraft Mockup Studio

Double-click **standalone.html** to work offline. It includes the shirt photographs, Inter font, Lucide icons, Tailwind styles and all app code. Uploaded artwork stays in your browser. Refreshing clears the session.

## Front and back

Switch with **Front** and **Back** above the shirt. The front starts with a sample and the back starts blank. Each side remembers its own image, placement, rotation, white removal, finish and ink settings. Shirt color and print guide are shared. Clear removes artwork on the selected side. Reset restores the current side's print settings and keeps the artwork and garment.

**Lock** freezes both sides, including uploads, gestures, keyboard edits, the guide and reset. You can still switch sides and download either PNG. Select **Unlock** to resume editing. This prevents accidental edits during this session. Refreshing clears the designs and lock.

Choose **Download PNG** once per side. The filename ends in front.png or back.png. Back views simulate a rear neckline and stitching using the original shirt fabric or the custom crewneck drawing.

## Make a mockup

1. Pick a sample or drop a PNG, JPG, WebP or self-contained SVG on the shirt or upload box. Use the white removal switch for pale backgrounds. It also affects white areas inside a design.
2. Choose Studio White, Studio Black or Custom Color. The custom crewneck is drawn on canvas. Select a swatch or use the color picker.
3. Drag to move. Scroll over the shirt or adjust Print Size to resize. Focus the preview and press the arrow keys for fine movement. Shift moves ten pixels at a time.
4. Choose a position or use Center Align to keep the current height. The guide suggests a print area. Artwork exceeding the safe torso rectangle is cropped.
5. Choose DTG Soft (direct-to-garment), Screen Print or Vintage Wash. Adjust folds and opacity. The preview simulates printing and is not a color proof.
6. Download PNG saves a 1024 × 1024 mockup without guides.

## Build and test

- For static hosting, serve index.html and assets/ together. Opening index.html directly from disk redirects to standalone.html to allow image export.
- With Node.js and npm installed, run `npm ci` then `npm run build`. Edit studio.html, style.css, studio.js, samples.js and garment.js. build.cjs generates both HTML entry points. Rebuild after replacing either photo.
- Run `node test.cjs` with Google Chrome installed. Pass a local URL as the first argument to test a served build. The test writes desktop.png, mobile.png and black.png.
- Chrome checks covered local and standalone builds, four image formats, both drop targets, placement, wheel resizing, garment changes, PNG size and guide exclusion. Viewport checks cover 320, 390, 768, 1024 and 1366 pixels. Physical phone input and other browser engines remain unverified.

The original TeeCraft archive supplied the garment photos and base crewneck drawing. See THIRD-PARTY.txt for dependency licenses.

## Production

[Launch TeeCraft](https://gilangumilar93.github.io/teacraft/)

GitHub Actions builds every push to main with npm ci and npm run build. GitHub Pages publishes only dist, including the app, both shirt photos and third-party notices.
