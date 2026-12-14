# Buoy tabs · Tideglass UI

Select a zone and watch its buoy lift on the mooring.

[Open the isolated Pages demo](https://brajesh31-dev.github.io/tideglass-ui/buoys/) after deployment. Locally, serve this folder and open its `index.html`.

## Standalone browser module

```html
<script type="module" src="./buoys.js"></script>
<tide-buoys><span slot="shelf">Shelf: broad, shallow terrain.</span><span slot="slope">Slope: closely spaced contours.</span><span slot="basin">Basin: deep water.</span></tide-buoys>
```

One module includes all required runtime and SVG and registers only `<tide-buoys>`. Supported inputs: value, label; shelf, slope, basin slots. User event: tg-change { value }. Keyboard semantics and OS reduced-motion preference apply. See the isolated demo for working usage.

## Local package

Create the tarball from the repository root with `npm run pack:components`. Then install the specific local artifact into a consumer:

```sh
npm install ./brajesh31-dev-tideglass-ui-buoys-1.3.0.tgz
```

```js
import '@brajesh31-dev/tideglass-ui-buoys';
```

Alternatively, the umbrella package supports `import '@brajesh31-dev/tideglass-ui/buoys';`. A local tarball does not establish publication to a public registry. Do not load both entrypoints for the same tag in an application. Keep the license notice when redistributing.
