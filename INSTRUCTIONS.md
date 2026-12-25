# Family Game Night contributor handoff

Start with [README.md](README.md) for development and [Play on Windows.txt](Play%20on%20Windows.txt) for player instructions. The working baseline is commit `1cac9bd`. Check the current branch and recent changes before editing.

## How the family plays

Keep the game free to run on a Windows x64 PC, with a shared TV display and phones on the same trusted Wi-Fi. The PC runs the server. GitHub stores the project and can build downloads. GitHub Pages alone cannot run the live game server.

Players scan the QR code or enter a four-digit code and nickname. Keep the same room and phones connected when switching games. Built-in play works offline without accounts or API keys. Only optional AI trivia generation needs a server-side key.

## What's working

- **Trivia Night** lets the PC select a phone host. The TV shows the board while the host runs clues, buzzing and scoring. See `main.tsx`, `board.ts`, `library.ts` and `style.css`.
- **The Price Is Probably Wrong** supports 2–12 players. Closest wins even over the price. Includes historical prices, auctions and family purchases. See `Market.tsx`, `dealer.ts`, `pricing.ts`, `prices.json` and `market.css`.
- **Explain Yourself!** supports 3–12 players with anonymous voting, eight modes, three content settings, 500 objects and a local Hall of Shame. See `Explain.tsx`, `caseGame.ts`, `caseRules.ts`, `evidence.ts` and `case.css`.

The shared game picker lives in `Market.tsx`. Start with `main.tsx` for client routing and `server.ts` for Socket.IO events, room persistence, permissions and timers. Keep scoring and turn validation on the server. Send each device only the information it should see. Keep answers, prices, private prompts and authors hidden until the appropriate reveal.

## Build and verify

Run from the repository root with Node.js 24 and npm.

```sh
npm ci
npm run bundle
npm test
node game.cjs
```

Open http://127.0.0.1:3000/?pick to create a room directly. Rebuild after source edits. The bundle command type-checks and builds the React client in `dist/` and the server in `game.cjs`.

For Linux browser checks, start the server with `DB=:memory: node game.cjs` instead of the last command above. In a second terminal run the following.

```sh
mkdir -p ../scratch
TEST_BUNDLE=1 npm test
PORT=3000 npm run smoke
```

Check the three game tiles, phone joining, host controls, private screens, reconnects and switching back to the picker. The baseline passed automated tests and Linux Chromium checks. Native Windows launcher behavior still needs a Windows check.

## Windows distribution

Follow the [packaging steps](README.md#build-the-windows-x64-zip) with Python 3 and the pinned official Node archive. Keep the checksum verification in `package-win.py`. The packaged ZIP includes Node. GitHub's **Download ZIP** contains source only.

Players extract the package and double-click **Start Family Game Night.bat**. It sets port **4317** and runs `launch.cjs`, which opens http://127.0.0.1:4317/?pick once the server is listening. Keep this separate from the old trivia-only launcher on port 3000. If only Trivia Night appears, check the launcher, URL and any old open tabs.

The repository is public. Never commit or package live SQLite files, room credentials, family photos, API keys or environment files. Preserve `app/trivia.sqlite` across upgrades. Stop the running server before backing up or moving that database.

## Ideas discussed, still unbuilt

- **Suggested next task** — GitHub Actions could build and test on pushes to main, verify the pinned Node runtime, run the packaging script and upload `../Family-Game-Night-Windows.zip` as a workflow artifact. Tagged releases could later provide a simple download link.
- **Windows launcher** — A future desktop app could hide the console, check for updates, preserve saves and work offline. The current batch launcher keeps a console open.
- **Future games** — The family especially likes visual comedy. PUNCHLINE! could feature original comic panels with missing dialogue, fake news headlines, text conversations and a saved Family Funny Pages gallery. Artistic License is a separate drawing-game concept. Neither is in the picker yet.
- **Music** — The preferred direction is modern, quirky comedy with playful percussion. The app currently uses synthesized cues. The soundtrack ideas are prompts only.

Treat these as options for the next request. Keep the three existing games playable when adding features.
