# Family Game Night

Host Trivia Night, The Price Is Probably Wrong and Explain Yourself! on one PC. Players join from phones on the same trusted Wi-Fi using the QR code. No accounts required.

GitHub's Download ZIP contains the source. To build the portable Windows package, follow the steps below.

For players, see [Play on Windows](Play%20on%20Windows.txt). The portable Windows ZIP includes its runtime.

## Development

Use Node 24 or later. Run `npm ci`, then `npm run bundle` to build the browser and standalone game.cjs server. Run `npm start` for the TypeScript server, or `node game.cjs` for the bundled server. The server serves dist on port 3000. Override PORT or DB in the environment as needed. No game assets or prices are fetched at play time.

Run `npm test` for pricing logic, all modes, actual Socket.IO traffic with 2, 6, 12 players, plus a trivia game with a separate PC and host. Set TEST_BUNDLE=1 to exercise the portable server. On Linux create a sibling scratch directory and run `PORT=3000 npm run smoke` against a running app for Chromium UI checks.

## Build the Windows x64 ZIP

After running `npm ci` and `npm run bundle`, download the [official Node.js Windows x64 archive](https://nodejs.org/dist/v24.24.0/node-v24.24.0-win-x64.zip). Keep it zipped. With Python 3 installed, run the following from the project folder.

```sh
python package-win.py node-v24.24.0-win-x64.zip
```

The script checks the runtime SHA-256 and writes `Family-Game-Night-Windows.zip` one folder above the project. Extract the package and double-click **Start Family Game Night.bat** to open the picker on port 4317. Keep the window open while playing.

Keep SQLite files private. They can contain session tokens, photos and saved answers. Only use this server on trusted networks.

## Explain Yourself!

The three games share a room and phone connections. The comedy game uses the local evidence.ts library and caseGame.ts for prompt generation, pairing, voting, scoring and the SQLite Hall of Shame. caseRules.ts supplies shared instructions. The server sends private assignments to their authors and withholds names on ballots until reveal. Content settings apply to curated material. Use only on a trusted network.

The test suite checks deck sizes, pairing for every supported player count, all eight modes and three ratings with 3, 4, 7 and 12 players, plus socket privacy and reconnection. Run `PORT=3000 node explain-smoke.mjs` against a running app for the three-phone browser test.

## Data notes

prices.json is bundled with the server only. It contains 20 price records per category, each with a reference URL, price in cents, context and reveal note. Do not ship it as a static browser asset. The server projects only the active public clue and each participant's own submission until the staged reveal. Answers represent source snapshots. Estimates and rounded sale reports are scored against the listed figure. Prices, online catalogs and rankings can change.

For January 1995 and January 2024 U.S. averages, the source is BLS AP series APU0000 with the item codes in https://download.bls.gov/pub/time.series/ap/ap.item. Prices were rounded to the nearest cent. Inflation examples use U.S. CPI-U (CPIAUCNS) in January of the named years. The Big Mac Index uses January 2024 dollar prices. The airline dataset uses Q2 2026 BTS average domestic fares by origin. Historical purchases focus on domain-name sales. Wikipedia references are secondary compilations of reported sales and costs. Product images are illustrative symbols from the bundled Noto Emoji font. Sound cues are synthesized in the browser.
