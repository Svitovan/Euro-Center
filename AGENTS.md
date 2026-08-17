## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Interactive Map

The interactive office map is stored in `public/map` and is embedded on the homepage.

- Keep map resources under `public/map` so they remain available at `/map/...`.
- The embedded map must load its stylesheet from `/map/css/styles.css`.
- Map data is loaded from `/map/*.json`; keep it synchronized with the fallback data in `public/map/js/offices-structured-data.js`.
- When changing office details, update both data sources and verify the rendering logic in `public/map/js/main.js`.
- All offices use `public/map/assets/dark-blue.svg` as their default pin. Use `pin-green.svg` only for the selected office state.
- Do not restore type-based pin selection or references to the former `pin-1`, `pin-2`, or `pin-3` assets.
- Validate map JavaScript with `node --check` and run `npm run build` after map changes.
