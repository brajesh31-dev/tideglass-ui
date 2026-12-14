<p align="center"><img src="./art/contours.svg" width="720" alt="Abstract Tideglass bathymetric chart"></p>

# Tideglass UI

**The Current Atlas.** Six dependency-free Web Components built as working bathymetric instruments. Each has original layered SVG artwork and a different motion model driven by its actual state. Chart imagery is original SVG; system fonts are not bundled.

- **Current Switch:** sluice gate, drawn channel and outfall driven by the switch.
- **Depth Sampler:** native range with a damped towed probe, flexing cable and readable meters.
- **Sonar Ping:** steerable wavefront with distance-timed returns from fixed contacts.
- **Buoy Tabs:** keyboard tabs that shift weighted bobbing moorings.
- **Trench Notes:** native disclosure with a paired geological hatch.
- **Tide Gauge:** determinate coverage with a liquid front, undertow and settling meniscus.

## Try it

Open the [GitHub Pages location](https://brajesh31-dev.github.io/tideglass-ui/) after a successful Pages deployment, or run a local static server from this checkout:

```sh
python3 -m http.server 8080
```

## Import

Copy `tideglass-ui.js` from a reviewed checkout or a versioned GitHub Release source archive. Serve it with your app, then import it:

```html
<script type="module" src="./tideglass-ui.js"></script>
<tide-current label="Current overlay"></tide-current>
<tide-depth label="Survey depth" value="420" max="1500"></tide-depth>
<tide-ping></tide-ping>
```

Bundler consumers can create and use the local package without a public registry:

```sh
npm pack
npm install ./brajesh31-dev-tideglass-ui-1.0.0.tgz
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
```

The browser smoke suite needs a Chromium-family browser on PATH, or set `CHROME_PATH`. Pages builds only the public files and verifies the deployed commit. Release tarballs, if published, are versioned separately; no npm registry publication is implied.

- [API and theming](docs/api.md)
- [Accessibility](docs/accessibility.md)
- [Material and motion](docs/material-motion.md)
- [Release and Pages](docs/releasing.md)
- [Contributing](CONTRIBUTING.md)
- [License](LICENSE) · [Asset notice](NOTICE.md)
