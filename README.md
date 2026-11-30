# Tiny DFW

A tiny, playable Dallas/Fort Worth International Airport in your browser.

Open `index.html` in any modern browser. Everything is a single static file: a canvas map of DFW with terminals A to E, Skylink, seven runways, simulated arrivals and departures, day and night from Dallas time, summonable storms with ground stops, and a logbook of airlines you've spotted.

The traffic is simulated for now. Planned next steps:

- live aircraft positions through a small Cloudflare Worker
- a visitor Q&A assistant
- DART and TEXRail trains

## Deploy

It's a static site, so any static host works. tinydfw.com runs on Cloudflare Pages.
