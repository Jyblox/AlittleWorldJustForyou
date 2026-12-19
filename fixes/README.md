# Heart portal and smooth gameplay fix

This branch contains a unified source patch for the uploaded A Little World Made for You project.

## Changes in the patch
- Rebuilds the garden heart quest counter from collected heart IDs before a gate is checked, so an older/incomplete save cannot keep the portal locked after all five hearts were collected.
- Extends the eastern garden path to the fifth heart and the magical gate.
- Replaces instant velocity changes with acceleration and drag for smoother movement on touch and keyboard controls.
- Adds regression checks for repaired heart progress and route coverage.

## Apply
From the project root, run:

```bash
git apply fixes/heart-portal-smooth-gameplay.patch
npm install
npm run build
node scripts/verify-world.mjs
```

The patch is stored here as a reviewable artifact; it has not been merged into `main`.
