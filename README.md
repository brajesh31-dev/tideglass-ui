<p align="center"><img src="./art/contours.svg" width="720" alt="Abstract Tideglass bathymetric chart"></p>

# Tideglass UI

**The Current Atlas.** Six dependency-free Web Components inspired by bathymetric contour charts, with purpose-built motion and visible state feedback. Chart imagery is original SVG; system fonts are not bundled.

- **Current Switch:** tactile current-layer toggle.
- **Depth Sampler:** native range with a depth column and readable meters.
- **Sonar Ping:** steerable pulse with layered wavefronts, readouts, and keyboard controls.
- **Buoy Tabs:** keyboard-navigable survey zone tabs.
- **Trench Notes:** native disclosure with a contour-fold entrance.
- **Tide Gauge:** animated determinate survey coverage.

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
- [Release and Pages](docs/releasing.md)
- [Contributing](CONTRIBUTING.md)
- [License](LICENSE) · [Asset notice](NOTICE.md)
