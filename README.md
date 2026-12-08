# Storefront Release Controls

A small storefront example that applies one publication rule to a product listing, direct product URLs and the sitemap. It models a common launch problem: hiding a product card alone leaves the direct URL discoverable. All products and release dates are synthetic.

## Try it

With Node.js 22 or later, run `node server.mjs` and open `http://localhost:8080`. The demo uses a fixed clock, so every run shows the same launch state. Visit `/products/field-notebook`, then try `/products/studio-tray` and compare the result with `/sitemap.xml`.

Run `node --test` for tests covering the release boundary and all three public surfaces. In production, inject a trusted clock and configure the canonical origin at deployment. The fixture is embedded in the server and the HTTP API returns only eligible records.
