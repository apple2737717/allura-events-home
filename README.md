# Allura Events — product homepage

A standalone one-page website that introduces Allura Events (the event-discovery app in `../allura-events-v2`).
Every "Explore / Trade shows / Pricing / Create event" button links into the app.

## Run locally
```
npx -y http-server@14.1.1 . -p 5182 -c-1
```
Then open http://localhost:5182. The app runs separately on http://localhost:5181.

## Settings
* **App address:** `assets/config.js` → `window.ALLURA_APP_URL`. Change it when the app is deployed.
* **Live numbers:** `data/home-data.json` (about 2 KB) is written by the daily trade-show scan
  (`../tradeshow-scanner`, setting `landingDataDir`). It holds the counts, this month's calendar
  heat-map, the alert and compare examples, and the next shows.

## Files
`index.html` · `assets/site.css` · `assets/site.js` · `assets/config.js` · `assets/brand/` · `assets/media/` · `data/`
