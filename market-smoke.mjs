import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright";
import assert from "node:assert/strict";
const browser = await pw.launch({
  args: [...chromium.args, "--disable-gpu"],
  executablePath: await chromium.executablePath(),
});
const ctx = await browser.newContext({
  viewport: { width: 1366, height: 768 },
});
ctx.setDefaultTimeout(45000);
const errors = [];
ctx.on("page", (p) =>
  p.on("pageerror", (e) => {
    console.log(e);
    errors.push(e);
  }),
);
const pc = await ctx.newPage();
const base = "http://127.0.0.1:" + (process.env.PORT || 3344);
async function shot(p, name) {
  await p.bringToFront();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(550);
  await p.screenshot({ path: "../scratch/" + name + ".png", fullPage: true });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
}
try {
  await pc.goto(base);
  await pc.waitForSelector(".logo");
  await shot(pc, "family");
  await pc.click("text=Create game");
  await pc.waitForSelector(".hub");
  await shot(pc, "picker");
  const code = await pc.locator(".joinbox h2").innerText();
  const phones = [];
  for (const name of ["Popsy", "Violet"]) {
    const p = await ctx.newPage();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(base + "/?join=" + code);
    await p.evaluate((id) => localStorage.removeItem("player" + id), code);
    await p.fill('input[placeholder="Your name"]', name);
    await p.click("text=Join game");
    await p.waitForSelector(".hub");
    phones.push(p);
  }
  await pc.click(".poster.price");
  await pc.waitForSelector(".setup");
  await shot(pc, "setup");
  await pc.selectOption(".setup select >> nth=0", "60");
  await pc.click("text=Start show");
  await pc.waitForSelector(".products");
  await shot(pc, "show");
  for (const p of phones) {
    await p.click('button[aria-label="5"]');
    await p.click('button[aria-label="."]');
    await p.click('button[aria-label="9"]');
    if (p === phones[0]) await shot(p, "pad");
    await p.click("text=Lock in price");
  }
  await pc.bringToFront();
  await pc.waitForSelector(".tiles");
  await pc.waitForSelector(".jackpot");
  await pc.waitForTimeout(1400);
  await shot(pc, "reveal");
  pc.once("dialog", (d) => d.accept());
  await pc.click("text=Finish");
  await pc.click("text=Game picker");
  await pc.click(".poster.trivia");
  await pc.waitForSelector(".hostPick");
  assert.equal(await pc.locator(".chip").count(), 2);
  assert.equal(errors.length, 0);
  console.log("PASS browser");
} finally {
  await browser.close();
}
