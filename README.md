# Allura Events website

Static website for Allura Events: tradeshow strategy and planning, custom booth design and builds,
live and hybrid events, interactive experiences and event activations.

## Run locally
```
npx -y http-server@14.1.1 . -p 5184 -c-1
```
Then open http://localhost:5184.

## Pages
* `index.html`: home page (hero slideshow, case studies, services, contact)
* `services.html` and `services/`: the five service sections
* `case-studies.html` and `case-study-*.html`: case studies
* `tools.html` and `tools/`: free trade show calculators and generators
* `blog.html` and `blog/`: guides

Shared styles and scripts: `site.css`, `menu.css`, `site.js`, `menu.js`. Photos are in `media/` and `blog/`.
