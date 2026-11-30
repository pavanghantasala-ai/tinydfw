# Tiny DFW

A tiny, playable Dallas/Fort Worth International Airport in your browser.

Open `index.html` in any modern browser. Everything is a single static file: a canvas map of DFW with terminals A to E, Skylink, seven runways, simulated arrivals and departures, day and night from Dallas time, summonable storms with ground stops, and a logbook of airlines you've spotted.

The traffic is simulated for now. Planned next steps:

- live aircraft positions through a small Cloudflare Worker
- a visitor Q&A assistant
- DART and TEXRail trains

## Tiny ATL

`atl.html` (served at `/atl`) is the same idea for Hartsfield-Jackson Atlanta: the Domestic Terminal (North and South), Concourses T and A to F on the underground Plane Train, five east-west runways in west flow, MARTA and the SkyTrain. Traffic is simulated and the geometry is approximate. A small DFW | ATL switch in the top right moves between the two, and the concierge on `/atl` answers about ATL (`"airport": "atl"` in the chat request).

## Deploy

It's a static site, so any static host works. tinydfw.com runs on Cloudflare Pages.

## Ask the tower (visitor Q&A)

`_worker.js` runs the site in Cloudflare Pages advanced mode. `/api/chat` answers visitor questions with
Workers AI (`@cf/zai-org/glm-4.7-flash`, falling back to `@cf/mistralai/mistral-small-3.1-24b-instruct`).
It needs a Workers AI binding named `AI` on the Pages project. No API keys are stored here.

Limits: 8 questions per minute per visitor (best effort), replies capped at 320 tokens, the last 6 turns
sent as context, and the free Workers AI daily allowance (hard capped on the Free plan).

## Auto-deploy

The Cloudflare Pages project is linked to this repo: every push to `main` builds and deploys tinydfw.com (no build step; the repo root is the site).
