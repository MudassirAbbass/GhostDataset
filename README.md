# GhostDataset

Synthetic data studio · by Mudassir Abbas

Generate 10 to 20,000 rows with an unsigned 32-bit seed. Export CSV to DataAutopsy. For DecisionLens, set missingness to zero and select signal and context. Reuse the seed to make controlled comparisons.

The two windows have independent Gaussian signal and context. Shift moves the current signal mean and the underlying decision boundary. Labels include residual noise and optional random inversion. A fixed classifier imputes missing signal as zero and optionally penalizes current group B. Groups A/B are arbitrary synthetic cohorts. Penalty and shift are strength sliders rather than target error percentages. JSON exports store normalized strengths from 0 to 1. The preview shows up to 1,500 regularly sampled points.

## Launch

Use Node.js 24 or newer. No package downloads are required. Extract the folder first. On Windows double-click **Start.cmd**, or run `node server.mjs` from this folder and open [the workspace](http://127.0.0.1:4318). Stop with Ctrl+C. Change the PORT environment variable when launching manually to pick another port.

## Verification and internals

Run `node --test test.mjs`. The suite checks the engine, a real HTTP round trip, local origin controls and storage behavior. The front end is in index.html, style.css and ui.js. The server calls run(input) in engine.mjs. See the sample object in test.mjs for a request. POST /api/run accepts JSON up to 8 MiB, with the X-Session value from the local page. Responses provide a title and project-specific fields.

Responses are retained locally in .data/history.sqlite in plain text. History can open or delete any of the latest 60 saved results. GET /api/history lists results, GET or DELETE /api/history/{id} opens or removes one. Send save=false as a JSON boolean to skip persistence. Keep the data folder private. This single-user tool listens on loopback. Do not expose it through a public tunnel or share the session token.
