import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright";
import assert from "node:assert/strict";
const browser = await pw.launch({
  args: [...chromium.args, "--disable-gpu"],
  executablePath: await chromium.executablePath(),
});
try {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const pc = await ctx.newPage();
  const base = "http://127.0.0.1:" + (process.env.PORT || 3344);
  await pc.goto(base);
  await pc.click("text=Create game");
  const code = await pc.locator(".joinbox h2").innerText();
  await pc.click(".poster.price");
  const phones = [];
  for (const name of ["Andy", "Violet"]) {
    const p = await ctx.newPage();
    await p.goto(base + "/?join=" + code);
    await p.evaluate((id) => localStorage.removeItem("player" + id), code);
    await p.fill('input[placeholder="Your name"]', name);
    await p.click("text=Join game");
    await p.waitForSelector(".setup");
    phones.push(p);
  }
  const [a, b] = phones;
  await a.click("text=Add a family purchase");
  for (const [k, v] of Object.entries({
    item: "Garden gnome",
    amount: "23.50",
    date: "April 2025",
    fact: "Half price",
  }))
    await a.fill("[name=" + k + "]", v);
  await a.setInputFiles("input[type=file]", "../scratch/pad.png");
  await a.click("text=Submit purchase");
  await pc.waitForSelector("text=1 family purchases");
  await pc.click("text=Family Receipts");
  await pc.click("text=Start show");
  await a.waitForSelector("text=Your purchase");
  assert.equal(await a.locator(".keypad").count(), 0);
  await b.waitForSelector(".keypad");
  assert(
    await b
      .locator(".products img")
      .evaluate(
        (x) =>
          x.naturalHeight > 0 &&
          x.naturalHeight <= 620 &&
          x.src.startsWith("data:image/jpeg"),
      ),
  );
  await b.click('button[aria-label="5"]');
  await b.click("text=Lock in price");
  await pc.waitForSelector(".jackpot");
  await pc.waitForSelector("text=Half price");
  await pc.click("text=Next");
  await a.click('[aria-label="Delete purchase"]');
  await pc.click("text=Setup");
  await pc.waitForSelector("text=0 family purchases");
  console.log("PASS family image, exclusion, guessing, reveal, delete");
} finally {
  await browser.close();
}
