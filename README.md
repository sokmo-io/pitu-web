# Pitu website

The site for pitu.sokmo.io: a front page, a benchmarks page and the documentation from the Pitu repository.

```bash
npm install
npm run sync -- ../pitu     # path to a clone of sokmo-io/pitu; add a ref to use another commit
npm run dev                 # or: npm run build && npm start
```

`npm start` serves the build on http://127.0.0.1:8851 with the headers of `public/_headers`.

- `npm run sync` writes `app/generated/` and the images in `public/` from committed files of Pitu. Do not edit that
  folder. Run it after a change to Pitu's documents and commit the result, so every build is the same. It stops when a
  document has a new shape or is missing from `docs/README.md`.
- The Benchmarks page and the front page get every figure from `app/generated/bench.json`. The sync takes it from the raw
  results of the run that Pitu's document names under "Four servers in one run". Who is better is decided there too, and
  only when every round agrees. The build stops when the front page names another winner.
- `npm run typecheck`, `npm test`, `npm run build`, `npm run check:html` and `npm run check:links` must pass.
- `npm run check:builder -- <the pitu program>` gives every file that `/builder` can make to Pitu itself and notes the
  result in `app/builder/checked.json`. `npm test` asks for it after a change of the page or of Pitu's settings.

Cloudflare Pages builds `main` with `npm run build` and serves `build/client`. A host that does not read `_headers` needs
the same headers in its own configuration. The build writes the script hashes of the content security policy into
`build/client/_headers`.

### While a new version is published

For about a minute some machines of the host have the new version and others do not.

- Every page has its styles in itself, so it never waits for a style file. `scripts/static.mjs` puts them there.
- A build on Cloudflare Pages (`CF_PAGES`) brings back the scripts and styles of the version before from the live site, so
  that a page that is still open finds them. `scripts/files.mjs` compares each file with its hash in `/files.json`. Files
  stay for a day, or until the next version if that comes later. If the site does not answer, the build goes on without them.
- `npm run build && npm run check:live` waits until the live site has every page and file of your commit. It only reads,
  and after three minutes it stops and names what is missing. It sees the machines near you, not all of them.

To try the second point: `KEEP_FROM=http://127.0.0.1:8851 npm run build`, with another version at that address.

## Licence

[MIT](LICENSE).

The marks of PHP, Rust and Go on the front page are the versions of [Simple Icons](https://simpleicons.org/), each in one
colour. The [Rust logo](https://www.rust-lang.org/policies/media-guide) and the
[PHP logo](https://www.php.net/download-logos.php) are used under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Each mark belongs to its owner.
