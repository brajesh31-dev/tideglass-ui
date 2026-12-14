# Sonar ping · Tideglass UI

Aim and fire a directional sweep whose strength and bearing determine returns.

[Open the isolated Pages demo](https://brajesh31-dev.github.io/tideglass-ui/ping/) after deployment. Locally, serve this folder and open its `index.html`.

## Standalone browser module

```html
<script type="module" src="./ping.js"></script>
<tide-ping></tide-ping>
```

One module includes all required runtime and SVG and registers only `<tide-ping>`. Supported inputs: disabled, label. User event: tg-ping { count, bearing, strength, returns }. Keyboard semantics and OS reduced-motion preference apply. See the isolated demo for working usage.

## Local package

Create the tarball from the repository root with `npm run pack:components`. Then install the specific local artifact into a consumer:

```sh
npm install ./brajesh31-dev-tideglass-ui-ping-1.3.0.tgz
```

```js
import '@brajesh31-dev/tideglass-ui-ping';
```

Alternatively, the umbrella package supports `import '@brajesh31-dev/tideglass-ui/ping';`. A local tarball does not establish publication to a public registry. Do not load both entrypoints for the same tag in an application. Keep the license notice when redistributing.
