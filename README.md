# Tiny DFW

A tiny, playable Dallas/Fort Worth International Airport in your browser.

Open `index.html` in any modern browser. Everything is a single static file: a canvas map of DFW with terminals A to E, Skylink, seven runways, simulated arrivals and departures, day and night from Dallas time, summonable storms with ground stops, and a logbook of airlines you've spotted.

Planes in the air are live when the feed is up (see below), with the simulation as a fallback and a Traffic: Live/Sim switch. Planned next steps:

- DART and TEXRail trains
- TSA checkpoint wait times (no public API found yet)

## Tiny ATL

`atl.html` (served at `/atl`) is the same idea for Hartsfield-Jackson Atlanta: the Domestic Terminal (North and South), Concourses T and A to F on the underground Plane Train, five east-west runways in west flow, MARTA and the SkyTrain. The geometry is approximate. A small DFW | ATL switch in the top right moves between the two, and the concierge on `/atl` answers about ATL (`"airport": "atl"` in the chat request).

## Deploy

It's a static site, so any static host works. tinydfw.com runs on Cloudflare Pages.

## Ask the tower (visitor Q&A)

`_worker.js` runs the site in Cloudflare Pages advanced mode. `/api/chat` answers visitor questions with
Workers AI (`@cf/zai-org/glm-4.7-flash`, falling back to `@cf/mistralai/mistral-small-3.1-24b-instruct`).
It needs a Workers AI binding named `AI` on the Pages project. No API keys are stored here.

Limits: 8 questions per minute per visitor (best effort), replies capped at 320 tokens, the last 6 turns
sent as context, and the free Workers AI daily allowance (hard capped on the Free plan).

## Live data (for travellers)

`live.js` is shared by both pages and only talks to the Worker. No API keys are needed.

| Endpoint | What | Source | Cache |
| --- | --- | --- | --- |
| `GET /api/live?apt=dfw\|atl` | aircraft within 30 nm | [adsb.lol](https://adsb.lol) and [adsb.fi](https://adsb.fi) (raced), then OpenSky; last good snapshot for 90 s if all fail | 8 s |
| `POST /api/routes` `{"cs":["AAL1234"]}` | airline and usual route per callsign (max 40) | [adsbdb](https://www.adsbdb.com) | 6 h |
| `GET /api/flight?apt=dfw&q=AA1234` | find a flight: live position, distance, rough ETA | adsb.lol + adsbdb | 20 s |
| `GET /api/conditions?apt=dfw\|atl` | METAR, TAF, FAA delays/ground stops/runway config, NWS alerts | aviationweather.gov, nasstatus.faa.gov, api.weather.gov | 2 min |

- Real planes are placed on the tiny map with piecewise-linear knots pinned to the real runway centerlines, so arrivals line up with the model runways even though the terminals are stretched. Positions are dead-reckoned between 10 s polls.
- Parked planes at gates stay simulated (gate data isn't public) and are labelled illustrative.
- If the live feed fails twice in a row the page falls back to the simulation and keeps retrying. `?traffic=sim` forces the simulation, `?travel` opens the Travel panel.
- The Travel panel shows FAA status and runway config, weather now and the TAF in local time, Find my flight, landing-soon and just-departed lists, delays at other airports, and links.
- The tower chatbot gets the same live conditions in its system prompt, so "Any delays at DFW right now?" is answered from FAA and NWS data.
- Route data can be stale. Near the airport, a route that doesn't involve the airport is ignored.

Local dev: `npx wrangler pages dev . --compatibility-date=2025-01-01` (the chatbot needs the `AI` binding; the live endpoints work without it).

## Auto-deploy

The Cloudflare Pages project is linked to this repo: every push to `main` builds and deploys tinydfw.com (no build step; the repo root is the site).
