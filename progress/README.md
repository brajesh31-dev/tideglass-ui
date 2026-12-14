# Tide gauge · Tideglass UI

Measured coverage advances a damped liquid trough and meniscus.

[Open the isolated Pages demo](https://brajesh31-dev.github.io/tideglass-ui/progress/) after deployment. Locally, serve this folder and open its `index.html`.

## Standalone browser module

```html
<script type="module" src="./progress.js"></script>
<tide-progress value="36"></tide-progress>
```

One module includes all required runtime and SVG and registers only `<tide-progress>`. Supported inputs: value, max, label. User event: No user event. Set the value property.. Keyboard semantics and OS reduced-motion preference apply. See the isolated demo for working usage.

## Local package

Create the tarball from the repository root with `npm run pack:components`. Then install the specific local artifact into a consumer:

```sh
npm install ./brajesh31-dev-tideglass-ui-progress-1.3.0.tgz
```

```js
import '@brajesh31-dev/tideglass-ui-progress';
```

Alternatively, the umbrella package supports `import '@brajesh31-dev/tideglass-ui/progress';`. A local tarball does not establish publication to a public registry. Do not load both entrypoints for the same tag in an application. Keep the license notice when redistributing.
