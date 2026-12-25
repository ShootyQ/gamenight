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
  await pc.click("text=Create game");
  const code = await pc.locator(".joinbox h2").innerText();
  await shot(pc, "games");
  await pc.click(".poster.explain");
  const phones = [];
  for (const name of ["Violet", "Popsy", "Grandma"]) {
    const p = await ctx.newPage();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(base + "/?join=" + code);
    await p.evaluate((id) => localStorage.removeItem("player" + id), code);
    await p.fill('input[placeholder="Your name"]', name);
    await p.click("text=Join game");
    await p.waitForSelector(".setupCase");
    phones.push(p);
  }
  await phones[0].fill(
    'input[placeholder="A jar of pickled shoelaces"]',
    "A government-issued duck",
  );
  await phones[0].click("text=Add object");
  await pc.waitForSelector("text=A government-issued duck");
  await shot(pc, "briefing");
  await pc.selectOption('select[aria-label="Single mode"]', "2");
  await pc.click("text=Open the case");
  await pc.waitForSelector(".waiting");
  const answers = [
    "It was bring-your-own-evidence day. I was trying to win the raffle.",
    "Grandma said to bring a side dish. She never specified which side of the law.",
    "I have a coupon and a very short window to return all of this.",
    "I was told the position came with benefits. These are the benefits.",
    "This is the last time I let the dog pack for me.",
    "My lawyer says this is technically a parade.",
  ];
  for (const p of phones) {
    await p.bringToFront();
    for (let k = 0; k < 2; k++) {
      await p.fill("textarea", answers.shift());
      if (p === phones[0] && !k) await shot(p, "statement");
      await p.click("text=File answer");
      await p.waitForFunction(
        () =>
          document.querySelector(".stamp") ||
          document.querySelector(".answerGrid") ||
          document.querySelector("textarea")?.value === "",
      );
    }
  }
  await pc.waitForSelector(".answerGrid");
  await pc.click("text=Pause");
  await shot(pc, "evidence");
  await pc.click("text=Resume");
  const eligible = await Promise.all(
    phones.map((p) => p.locator(".answerGrid button").count()),
  );
  const voter = phones[eligible.findIndex(Boolean)];
  await voter.locator(".answerGrid button").first().click();
  await pc.waitForFunction(
    () => !document.body.innerText.includes("Who said it best?"),
  );
  if (await pc.locator("text=Close phase").count())
    await pc.click("text=Close phase");
  await pc.waitForSelector(".winning");
  await pc.click("text=Pause");
  await shot(pc, "verdict");
  pc.once("dialog", (d) => d.accept());
  await pc.click("text=Finish");
  await pc.click("summary");
  await pc.waitForSelector(".gallery .note");
  await pc.click("text=Game picker");
  await pc.waitForSelector(".poster.price");
  assert.equal(errors.length, 0);
  console.log(
    "PASS PC, three phones, submissions, vote, reveal, gallery and picker",
  );
} finally {
  await browser.close();
}
