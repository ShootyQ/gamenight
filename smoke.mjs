import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright";
const browser = await pw.launch({
  args: [...chromium.args, "--disable-gpu"],
  executablePath: await chromium.executablePath(),
});
try {
  const ctx = await browser.newContext();
  const pc = await ctx.newPage();
  const base = "http://127.0.0.1:" + (process.env.PORT || 3344);
  pc.on("pageerror", console.error);
  await pc.goto(base);
  const shot = async (p, name) => {
    await p.bringToFront();
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: "../scratch/" + name + ".png", fullPage: true });
  };
  await pc.waitForSelector(".logo");
  await shot(pc, "desktop");
  await pc.click("text=Create game");
  await pc.click(".poster.trivia");
  const code = await pc.locator("h1").innerText();
  await shot(pc, "lobby");
  const h = await ctx.newPage();
  await h.setViewportSize({ width: 390, height: 844 });
  await h.goto(base + "/?join=" + code);
  await h.fill('input[placeholder="Your name"]', "Host phone");
  await h.click("text=Join game");
  await pc.waitForSelector(".chip");
  await pc.selectOption("select", { label: "Host phone" });
  await h.click("text=Customize");
  await h.click("text=Video Games >> nth=-1");
  await h.click("text=Architectural Designs");
  await h.click("text=Save board");
  await h.evaluate((code) => localStorage.removeItem("player" + code), code);
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(base);
  await p.waitForSelector(".logo");
  await shot(p, "mobile");
  await p.click("text=Join a game");
  await p.fill('input[placeholder="0000"]', code);
  await p.fill('input[placeholder="Your name"]', "Andy");
  await p.click("text=Join game");
  await h.click("text=Start game");
  await h.waitForSelector(".grid");
  await pc.waitForSelector(".grid");
  await shot(pc, "board");
  await shot(h, "host");
  await h.click(".grid button");
  await h.waitForSelector(".play");
  if (await h.locator("text=Lock in wager").count())
    await h.click("text=Lock in wager");
  await h.click(".play button.gold");
  await p.waitForSelector(".timer");
  if (await p.locator(".buzz").count()) await p.click(".buzz");
  await h.getByText("Correct", { exact: true }).click();
  await p.reload();
  await p.waitForSelector(".answer");
  console.log("UI OK");
} finally {
  await browser.close();
}
