<p align="center"><img src="./art/contours.svg" width="720" alt="Abstract Tideglass bathymetric chart"></p>

# Tideglass UI

[![Live demo](https://img.shields.io/badge/Live-demo-166c72)](https://brajesh31-dev.github.io/tideglass-ui/) [![GitHub release v1.3.0](https://img.shields.io/badge/Release-v1.3.0-356449)](https://github.com/brajesh31-dev/tideglass-ui/releases/tag/v1.3.0) [![MIT license](https://img.shields.io/badge/License-MIT-614b75)](LICENSE) [![GitHub Actions](https://img.shields.io/badge/GitHub-Actions-444b55)](https://github.com/brajesh31-dev/tideglass-ui/actions)

**The Current Atlas.** Six dependency-free Web Components built as working bathymetric instruments. Each has original layered SVG artwork and a different motion model driven by its actual state. Chart imagery is original SVG; system fonts are not bundled.

- **[Current Switch](current/):** sluice gate, drawn channel and outfall driven by the switch.
- **[Depth Sampler](depth/):** native range with a damped towed probe, flexing cable and readable meters.
- **[Sonar Ping](ping/):** steerable wavefront with distance-timed returns from fixed contacts.
- **[Buoy Tabs](buoys/):** keyboard tabs that shift weighted bobbing moorings.
- **[Trench Notes](trench/):** native disclosure with a paired geological hatch.
- **[Tide Gauge](progress/):** determinate coverage with a liquid front, undertow and settling meniscus.

## Try it

Open the [live Current Atlas](https://brajesh31-dev.github.io/tideglass-ui/) or try one instrument on its own:

- [current](https://brajesh31-dev.github.io/tideglass-ui/current/)
- [depth](https://brajesh31-dev.github.io/tideglass-ui/depth/)
- [ping](https://brajesh31-dev.github.io/tideglass-ui/ping/)
- [buoys](https://brajesh31-dev.github.io/tideglass-ui/buoys/)
- [trench](https://brajesh31-dev.github.io/tideglass-ui/trench/)
- [progress](https://brajesh31-dev.github.io/tideglass-ui/progress/)

For local demos, serve the repository root (not an individual component folder):

```sh
python3 -m http.server 8080
```

## Integration and motion

Use the standalone routes to try components without loading the rest of the atlas. Test a control with the keyboard and with your system’s reduced-motion setting before integrating it. The [accessibility guide](docs/accessibility.md) covers the keyboard model and the changes under reduced motion.

## Install one component

The public component source, isolated demo, styles, types, and package manifest live in the [current](current/), [depth](depth/), [ping](ping/), [buoys](buoys/), [trench](trench/), and [progress](progress/) folders. Each standalone script registers exactly one tag and has no runtime dependency or asset fetch.

```js
// Only registers <tide-ping>:
import '@brajesh31-dev/tideglass-ui/ping';
// Or import the separately installed component package instead:
// import '@brajesh31-dev/tideglass-ui-ping';
```

To create all six package files locally, run `npm run pack:components`. It independently installs and checks every tarball offline and writes them plus `SHA256SUMS` under `component-dist/`. Examples in the folders use local downloads; package names do not imply npmjs.com publication.

## Import the full set

Copy `tideglass-ui.js` **and the six component directories** from a reviewed checkout or versioned GitHub Release source archive. Keep their relative paths; the umbrella imports their modules. Serve that tree with your app:

```html
<script type="module" src="./tideglass-ui.js"></script>
<tide-current label="Current overlay"></tide-current>
<tide-depth label="Survey depth" value="420" max="1500"></tide-depth>
<tide-ping></tide-ping>
```

Bundler consumers can create and use the local package without a public registry:

```sh
npm pack
npm install --offline ./brajesh31-dev-tideglass-ui-1.3.0.tgz
```

```js
import '@brajesh31-dev/tideglass-ui';
document.querySelector('tide-depth').addEventListener('tg-input', ({detail}) => {
  console.log(detail.value);
});
```

## Verify and distribute

```sh
npm test
npm run test:browser
npm run build
npm run pack:check
npm run pack:components
```

The browser smoke suite needs a Chromium-family browser on PATH, or set `CHROME_PATH`. Pages builds only the public files and verifies the deployed commit. Release tarballs, if published, are versioned separately; no npm registry publication is implied.

- [Architecture](docs/architecture.md) · [Verification](docs/verification.md)
- [API and theming](docs/api.md)
- [Accessibility](docs/accessibility.md)
- [Material and motion](docs/material-motion.md)
- [Release and Pages](docs/releasing.md)
- [Contributing](CONTRIBUTING.md)
- [License](LICENSE) · [Asset notice](NOTICE.md)
