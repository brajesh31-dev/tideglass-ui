# Component API

The module registers all six autonomous elements when loaded in a browser. The exported `registerTideglass()` function is idempotent. Import separately in each browser realm. SSR may import values, but does not upgrade markup until the browser loads the module.

| Element | Attributes and properties | User events |
|---|---|---|
| `tide-current` | `label`, `checked` (boolean attribute/property), `disabled` | `tg-change` with `{ checked }` |
| `tide-depth` | `label`, `value` (numeric, writable), `max` (integer attribute, 1–11000; defaults to 1000), `disabled` | `tg-input` while editing and `tg-change` on commit, each with `{ value }` |
| `tide-ping` | `label`, `disabled` | `tg-ping` with `{ count, bearing, strength, returns }` |
| `tide-buoys` | `label`, `value` (shelf, slope, basin), corresponding named slots | `tg-change` with `{ value }` |
| `tide-trench` | `label`, `open` (boolean attribute/property), default slot | `tg-change` with `{ open }` |
| `tide-progress` | `label`, `value` (numeric, writable), `max` (attribute, defaults to 100) | None |

User events bubble and cross the shadow boundary. Setting a property programmatically does not emit a user event. Numeric controls clamp values to their documented range. Empty or invalid numeric attributes use their defaults. Boolean attributes are true when present, even if their text is `false`.

```html
<tide-buoys label="Choose a route">
  <span slot="shelf">Shallow-water route</span>
  <span slot="slope">Intermediate route</span>
  <span slot="basin">Deep-water route</span>
</tide-buoys>
```

## Sonar field

Sweep or tap the plot to set bearing, then click the trigger to fire. Holding the trigger increases power before release. A focused trigger accepts Left/Right to steer 8° per press, Home to center it, and Enter or Space for a full-strength pulse. Bearing is reported clockwise from zero (north); the local field spans 304° through 000° to 056°. Strength is within 0.56–1. Five fixed illustrative contacts return only if they lie within the selected bearing and the pulse’s power-limited range. `returns` lists their stable fixture identifiers; it is not sonar or navigation data. Each dispatch updates a text status and leaves return markers visible when motion is disabled. The existing count begins at 1.

## Theme

Set inherited custom properties on a container or a single component:

```css
.survey {
  --tg-ink: #e5f8f5;
  --tg-muted: #b9d7d1;
  --tg-accent: #99f0cf;
  --tg-button: #143b40;
  --tg-edge: #548a87;
}
```
