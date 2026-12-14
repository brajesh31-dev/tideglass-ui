# Depth sampler · Tideglass UI

Set the depth of a probe that pulls against a damped cable.

[Open the isolated Pages demo](https://brajesh31-dev.github.io/tideglass-ui/depth/) after deployment. Locally, serve this folder and open its `index.html`.

## Standalone browser module

```html
<script type="module" src="./depth.js"></script>
<tide-depth label="Contour depth" max="1500" value="420"></tide-depth>
```

One module includes all required runtime and SVG and registers only `<tide-depth>`. Supported inputs: value, max, disabled, label. User event: tg-input and tg-change { value }. Keyboard semantics and OS reduced-motion preference apply. See the isolated demo for working usage.

## Local package

Create the tarball from the repository root with `npm run pack:components`. Then install the specific local artifact into a consumer:

```sh
npm install ./brajesh31-dev-tideglass-ui-depth-1.3.0.tgz
```

```js
import '@brajesh31-dev/tideglass-ui-depth';
```

Alternatively, the umbrella package supports `import '@brajesh31-dev/tideglass-ui/depth';`. A local tarball does not establish publication to a public registry. Do not load both entrypoints for the same tag in an application. Keep the license notice when redistributing.
