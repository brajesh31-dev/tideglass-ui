# Trench notes · Tideglass UI

Open a paired hatch to reveal rock strata and field notes.

[Open the isolated Pages demo](https://brajesh31-dev.github.io/tideglass-ui/trench/) after deployment. Locally, serve this folder and open its `index.html`.

## Standalone browser module

```html
<script type="module" src="./trench.js"></script>
<tide-trench>The terrain is illustrative, not a navigation survey.</tide-trench>
```

One module includes all required runtime and SVG and registers only `<tide-trench>`. Supported inputs: open, label; default slot. User event: tg-change { open }. Keyboard semantics and OS reduced-motion preference apply. See the isolated demo for working usage.

## Local package

Create the tarball from the repository root with `npm run pack:components`. Then install the specific local artifact into a consumer:

```sh
npm install ./brajesh31-dev-tideglass-ui-trench-1.3.0.tgz
```

```js
import '@brajesh31-dev/tideglass-ui-trench';
```

Alternatively, the umbrella package supports `import '@brajesh31-dev/tideglass-ui/trench';`. A local tarball does not establish publication to a public registry. Do not load both entrypoints for the same tag in an application. Keep the license notice when redistributing.
