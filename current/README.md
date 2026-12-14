# Current switch · Tideglass UI

Open or close an articulated sluice. The downstream channel fills as the gate retracts.

[Open the isolated Pages demo](https://brajesh31-dev.github.io/tideglass-ui/current/) after deployment. Locally, serve this folder and open its `index.html`.

## Standalone browser module

```html
<script type="module" src="./current.js"></script>
<tide-current label="Current overlay"></tide-current>
```

One module includes all required runtime and SVG and registers only `<tide-current>`. Supported inputs: checked, disabled, label. User event: tg-change { checked }. Keyboard semantics and OS reduced-motion preference apply. See the isolated demo for working usage.

## Local package

Create the tarball from the repository root with `npm run pack:components`. Then install the specific local artifact into a consumer:

```sh
npm install ./brajesh31-dev-tideglass-ui-current-1.3.0.tgz
```

```js
import '@brajesh31-dev/tideglass-ui-current';
```

Alternatively, the umbrella package supports `import '@brajesh31-dev/tideglass-ui/current';`. A local tarball does not establish publication to a public registry. Do not load both entrypoints for the same tag in an application. Keep the license notice when redistributing.
