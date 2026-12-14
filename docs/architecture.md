# Architecture

The [umbrella module](../tideglass-ui.js) registers all six instruments. Each top-level folder also ships a standalone module, HTML demo, declarations, and package manifest. To change shared behavior, update its source and regenerate the component modules with `npm run build:components`; `npm run check:components` detects drift. The generated standalone entries embed the runtime needed by that instrument and make no runtime asset requests.

Shadow DOM separates the controls and their decorative SVG. Current exposes a native switch button; Depth keeps the native range; Trench keeps native details. Use the [documented events](api.md), attributes and properties rather than querying drawing coordinates. In particular, Depth sends `tg-input` during editing and `tg-change` at the native change boundary; do not write application state twice if you only need a committed value. Sonar hit IDs are fixed illustration fixtures, not real observations.

Springs stop requesting frames after settling or disconnect. Reduced motion snaps the depiction rather than suppressing the state change. For maintenance, test the standalone route before the umbrella. The [verification guide](verification.md) distinguishes source, Pages and package evidence.
