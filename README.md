# Workshop Ready

A workshop organizer can check a venue and an independently published equipment library in the same browser session. Both sites use a fictional Friday–Sunday weekly schedule. The guided planner needs no account or API key.

[Workshop planner](https://workshop-ready-planner.taupecricket64.chatgpt.site/) · [Equipment library](https://workshop-ready-library.taupecricket64.chatgpt.site/)

## Run locally

Use Node.js 22 or later. From this folder, run the following command.

```sh
node start.mjs
```

Open [the planner](http://127.0.0.1:4173). The [equipment library](http://localhost:4174) also works independently. Use the exact hostnames shown so the bridge recognizes the caller. The local server rewrites just the deployment origins in the published metadata, navigation and configuration.

## Try the demo

1. Use the default Saturday brief for 20 people, 14:00–16:00, with step-free access, projector and microphones, and pickup from 13:00.
2. Select **Find a workshop plan**. Review the equipment, weekday and times in the partner prompt. Select **Allow this check**.
3. Follow the Print Hall and Forum Kit listing links. Pickup at 13:00 allows arrival by 13:20. Open the exclusions to see why the Field Kit misses the pickup window.
4. Try pickup at 14:00 to see a room with no suitable kit. Select **Keep rooms only** in a fresh search to see the result when sharing is declined.

## Implementation

Each site's `dist/` is a complete static distribution with its own catalog, manifest, HOCON source, resolved network JSON, runtime and action bridge. Venue capacity, accessibility, kit contents, desk hours, return times and the sample 20-minute transfer are evaluated in JavaScript. These are planning estimates. The app does not reserve a room or kit.

The guided form uses a bounded, deterministic tool selector for the structured brief. Cognizant's runtime runs both agent graphs, obtains consent and invokes the library action through a frame on its own origin. Matching data comes from that action at request time. The planner only sends the day, start, end, earliest pickup and requested equipment. A separate optional chat panel uses the standard runtime and a visitor-selected model. It requires a compatible provider and credentials.

## Sources and verification

The [Cognizant starter](https://github.com/cognizant-ai-labs/agentic-web/tree/973af218c654c3da30b013b7361a5f002bad2f94) supplies the unmodified runtime and network builder. The [opening specification](https://github.com/cognizant-ai-labs/agentic-web/blob/e4a8727d5c6807233b8976f28494bbdac7bc1c6e/docs/worldwide_agentic_web_mvp_spec.md) was MVP Profile 0.2. The pinned starter documents Profile 0.3. The diff updates references and editorial wording.

Run the domain checks with `node --test catalog.test.mjs`. To rebuild either graph after editing the HOCON, use the pinned starter's `skills/agentify-website/scripts/build_network.mjs` with the HOCON path and `--manifest` followed by the adjacent manifest path. Add `--check` to verify the generated files. Screenshots are in `screenshots/`. Each site includes the Apache 2.0 license and the upstream runtime notices.

For other hosts, replace the two deployment origins in config, navigation, manifests, network sources and the local server. Rebuild the generated JSON. Deploy the two distributions to separate HTTPS origins. Serve public network JSON with CORS and allow the venue origin to frame the library's action bridge. The supplied `_headers` file targets hosts supporting that convention.

## Hosting and browser tests

Sites static hosting served the library's JSON without its declared CORS header. For Sites, run `node scripts/build-worker.mjs` from the repository root and deploy each generated `dist/server/index.js` as a Worker. The Worker sets the CORS header on the actual HTTP response and serves the action bridge at its declared URL. When packaging an existing Sites project, keep its project ID in its hosting manifest and omit the static-directory field.

To test those same Workers locally, stop any existing preview and run `node start.mjs --worker` after building. In another terminal, run `npm ci`, then `npm run test:browser` with Google Chrome installed. The suite checks a fresh browser session, approval and refusal, scheduling conflicts, missing rooms, the library being offline, mobile layout, and the assistant's model transport with an intercepted test provider. To verify a release, pass both origins to the suite as positional arguments after `npm run test:browser --`.

