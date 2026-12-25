const { gameServer } = require("./game.cjs");
const url = "http://127.0.0.1:4317/?pick";
gameServer.once("listening", () => {
  console.log("If the picker does not open, visit " + url);
  if (process.platform === "win32") {
    require("node:child_process").exec('start "" "' + url + '"', (error) => {
      if (error) console.log("Open this link in your browser: " + url);
    });
  }
});
gameServer.once("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error("Port 4317 is busy. Close the other Family Game Night launcher and try again.");
  process.exit(1);
});
