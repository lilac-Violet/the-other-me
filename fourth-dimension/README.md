# The Fourth Dimension — Field Notes

An interactive, browser-based explainer that helps visitors build intuition for a fourth spatial dimension through analogies, a live tesseract projection, cross-section exploration, and a short quiz.

## Explore
- A dimension-by-dimension intuition builder (1D to 4D)
- A live 4D hypercube projection with four rotation-plane controls
- Drag and touch interaction, pause, and reset
- A cross-section analogy with a movable slice
- A three-question knowledge check with feedback and scoring
- Responsive layout and reduced-motion-friendly styling

## Run locally
Open `index.html` in a modern browser. No build step, package install, API key, or server is required.

Google Fonts are loaded online; system fallbacks are included.

## The maths, briefly
The tesseract starts with 16 vertices whose coordinates are all combinations of -1 and +1 in four dimensions. Its 32 edges connect vertex pairs that differ in exactly one coordinate. The script applies rotations in the XW, YW, ZW and XY planes, then uses perspective projections to draw a 2D representation on the canvas.

This is an educational projection, not a literal view of a 4D object.
