# Contributing

Start with the affected [standalone instrument](README.md#try-it), then reproduce it in the umbrella. Change the source, regenerate intentional component output with `npm run build:components`, and record what changed. Keep one file per commit.

- For Depth, check live `tg-input` versus committed `tg-change`. For Sonar, check pointer cancellation, keyboard steering and the reduced-motion returns. For Buoys, test selected tab and focus separately.
- Update the [API](docs/api.md) when changing attributes, properties or event payloads. Treat a tag or payload change as an integration change, not a visual refactor.
- Follow [verification](docs/verification.md) and state the exact SHA, browser and input paths checked. Use original or compatible documented artwork only; preserve the [asset notice](NOTICE.md).
