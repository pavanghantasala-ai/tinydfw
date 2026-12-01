# Tiny DFW

**A tiny, playable model of Dallas/Fort Worth (and Atlanta) with real planes, real weather and real FAA delays.**

[**tinydfw.com**](https://tinydfw.com) · [**tinydfw.com/atl**](https://tinydfw.com/atl) · [MIT license](LICENSE)

![Tiny DFW showing live American Airlines traffic around terminals A to E](demo.gif)

## What travellers get

- **Live planes** around the airport from open ADS-B data, drawn on the tiny map with callsign, airline, aircraft type, route and a rough arrival time.
- **Airport status at a glance:** current weather in the ATIS line, FAA ground stops and delay programs, runway configuration and NWS weather alerts.
- **Travel panel:** Find my flight (e.g. `AA1234`), landing-soon and just-departed lists, the forecast in local time, and delays at other airports for connections.
- **Ask the tower:** a chatbot that answers "Any delays at DFW right now?" from the same live data.
- **Just for fun:** day and night from local time, summonable storms with ground stops, and a logbook of airlines you've spotted.

Everything runs in the browser from static files plus one Cloudflare Worker. No accounts, no cookies, no API keys. If the live feed is down, the simulation takes over (`?traffic=sim` forces it).

Planned next: departure boards, "should I leave now?", shareable flight links, gate-to-gate walk times and more airports. TSA wait times are not included because no public API was found.

## Choosing an airport

`airports.js` holds the airport list and the picker. First-time visitors to tinydfw.com get a "Where are you flying?" screen: big airport cards you swipe or scroll through, each with its live FAA status, plus a "Your city?" card where people can request an airport. The choice is remembered, and the airport button in the top right reopens the picker. To add an airport, build its page and set `path` (and optionally `color` and `shade`) on its entry.

## Tiny ATL

`atl.html` (served at `/atl`) is the same idea for Hartsfield-Jackson Atlanta: the Domestic Terminal (North and South), Concourses T and A to F on the underground Plane Train, five east-west runways in west flow, MARTA and the SkyTrain. The geometry is approximate. The airport picker in the top right moves between the two, and the concierge on `/atl` answers about ATL (`"airport": "atl"` in the chat request).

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

Local dev: `npx wrangler pages dev . --port 8788 --compatibility-date=2025-01-01` (the chatbot needs the `AI` binding; the live endpoints work without it).

## Auto-deploy

The Cloudflare Pages project is linked to this repo: every push to `main` builds and deploys tinydfw.com (no build step; the repo root is the site).

## Limits and security

- No secrets live in this repo. Keys (for example `ADSBLOL_KEY`) and the Workers AI binding are set in the Cloudflare Pages project.
- `/api/chat`: origin check, 8 questions per minute per visitor, input and reply length caps.
- `/api/flight` and `/api/routes`: input validation, edge caching and 30 requests per minute per visitor. Over the limit, the Worker returns HTTP 429 with a JSON error.
- Limits are per Worker isolate, so they are best effort.

Found a security problem? Please open a [private security advisory](https://github.com/pavanghantasala-ai/tinydfw/security/advisories/new) rather than a public issue.

## Contributing

Issues and pull requests are welcome. Good places to start:

- Fix airport geometry (gates, taxiways, runway positions) against real charts.
- Add an airport: runway thresholds in `live.js`, coordinates and time zone in `_worker.js`, and a page like `atl.html`.
- Improve the Travel panel on phones.

To run it locally, clone the repo and run the local dev command above, then open http://localhost:8788. There is no build step. Please keep pages working without the live feed.

## Credits and license

Flight positions from [adsb.lol](https://adsb.lol), [adsb.fi](https://adsb.fi) and [OpenSky](https://opensky-network.org); routes from [adsbdb](https://www.adsbdb.com); weather from [aviationweather.gov](https://aviationweather.gov); airport status from the [FAA](https://nasstatus.faa.gov); alerts from the [National Weather Service](https://www.weather.gov). Not for navigation or operational use.

Code is released under the [MIT license](LICENSE).
