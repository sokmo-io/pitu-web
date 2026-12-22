# Pitu website

The site for pitu.sokmo.io: a front page, a speed page and the documentation from the Pitu repository.

```bash
npm install
npm run sync -- ../pitu     # path to a clone of sokmo-io/pitu; add a ref to use another commit
npm run dev                 # or: npm run build && npm start
```

`npm start` serves the build on http://127.0.0.1:8851 with the headers of `public/_headers`.

- `npm run sync` writes `app/generated/` and the images in `public/` from committed files of Pitu. Do not edit that
  folder. Run it after a change to Pitu's documents and commit the result, so every build is the same. It stops when a
  document has a new shape or is missing from `docs/README.md`.
- `app/data/benchmark.ts` holds every number about speed. Its header says how to add the final run.
- `npm run typecheck`, `npm run build` and `npm run check:links` must pass.

Cloudflare Pages builds `main` with `npm run build` and serves `build/client`. A host that does not read `_headers` needs
the same headers in its own configuration. The build writes the script hashes of the content security policy into
`build/client/_headers`.

## Licence

[MIT](LICENSE).
