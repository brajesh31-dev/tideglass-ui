# From setup to production

1. **Source and scope:** review all components, original asset notice, license, types, and docs.
2. **Interaction gates:** run `npm test` and `npm run test:browser`. Check mobile sizes, keyboard navigation, and reduced motion.
3. **Package gates:** run `npm run build`, `npm run pack:check`, and `npm run pack:components`. The latter creates six separately checked, offline-installable tarballs and SHA256SUMS in `component-dist/`. For the umbrella, install its own tarball in an empty project; check both the bundle and each `/component` import in separate consumers.
4. **Pages:** in GitHub Settings → Pages, choose GitHub Actions as the source. Push the approved commit to `main` or dispatch the Pages workflow there. Inspect the live gallery; the workflow checks version.json against the exact deployment SHA.
5. **GitHub Release:** only after required checks pass for the release commit, tag its version, attach the verified umbrella and individual component tarballs and its SHA-256 checksum, then double-check the public downloads. Do not replace an existing stable tag.
6. **Registry/CDN:** package tarballs do not mean npm publication. Publish only with an authorized registry account, then validate the exact version and distribution URLs separately.
