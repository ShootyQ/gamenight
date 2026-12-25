import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fork } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { io } from "socket.io-client";
import { score, cats, modes, specials, defaults } from "./pricing";
import { fresh, priceAct, project, tickPrice } from "./dealer";
import type { Room } from "./server";
const data = JSON.parse(readFileSync("prices.json", "utf8"));
for (const [i, c] of cats.entries()) {
  const items = data.filter((x: any) => x.c === i);
  assert.equal(items.length, 20, c);
  for (const x of items)
    assert(
      x.icon &&
        x.source &&
        new URL(x.url) &&
        x.fact &&
        x.name &&
        x.info &&
        Number.isSafeInteger(x.price) &&
        x.price > 0,
    );
}
assert.equal(new Set(data.map((x: any) => x.name + x.info)).size, 300);
const bids = (...vs: number[]) =>
  vs.map((v, i) => ({ id: String(i), v, bet: 0, mult: 1 }));
assert.deepEqual(
  score(bids(100, 99, 101, 105, 110), 100, "Price Check").map((x) => x.points),
  [2000, 1000, 1000, 250, 100],
);
assert.deepEqual(
  score(
    bids(15000000000, 5000000000).map((x) => ({ ...x, bet: 50 })),
    10000000000,
    "Grand Finale",
  ).map((x) => x.points),
  [2050, 2050],
);
assert.deepEqual(
  score(bids(1, 0), 0, specials[0]).map((x) => x.points),
  [0, 500],
);
assert.equal(
  score([{ ...bids(300)[0], mult: 3 }], 300, specials[2])[0].points,
  6000,
);
for (const [i, mode] of modes.entries()) {
  const r = { price: fresh(), stamp: 0, players: [] } as unknown as Room;
  const act = (a: string, v?: any) =>
    priceAct(r, undefined, true, a, v, ["red", "blue"]);
  if (i === 3)
    priceAct(
      r,
      "red",
      false,
      "receipt",
      { name: "A", price: 500, date: "2023", fact: "story" },
      [],
    );
  act("start", {
    ...defaults,
    mode,
    count: 60,
    cats: i === 4 ? [1] : defaults.cats,
  });
  const seen = new Set();
  while (r.price.stage !== "awards") {
    const p = r.price;
    assert(p.round <= 101);
    seen.add(p.type);
    if (p.type === specials[2]) {
      assert.equal(project(r).items[0].icon, "🎁");
      tickPrice(r);
      assert.equal(p.step, 1);
      tickPrice(r);
      assert.equal(p.step, 2);
    }
    if (i === 4) assert(p.items.every((x) => x.c === 1));
    if (p.type === specials[0]) assert.notEqual(p.items[0].price, p.hint);
    if (p.type === specials[1])
      assert.notEqual(p.items[0].price, p.items[1].price);
    tickPrice(r);
    assert.equal(p.stage, "guesses");
    tickPrice(r);
    assert.equal(p.stage, "price");
    tickPrice(r);
    if (i === 5 && p.round > 100) act("finish");
  }
  assert.equal(r.price.round, [10, 20, 30, 1, 60, 101][i]);
  if (i === 1) for (const type of specials) assert(seen.has(type));
}
const server = fork(
  process.env.TEST_BUNDLE ? "./game.cjs" : "./server.ts",
  [],
  { env: { ...process.env, PORT: "3323", DB: ":memory:" }, silent: true },
);
server.stderr?.pipe(process.stderr);
const sockets: any[] = [];
async function client(code?: string, name?: string) {
  const s = io("http://127.0.0.1:3323", { transports: ["websocket"] });
  sockets.push(s);
  const token = randomBytes(16).toString("hex");
  const c = {
    r: null as any,
    async enter() {
      const ready = once(s as any, "state");
      const ack = await s
        .timeout(5000)
        .emitWithAck("enter", { code, token, name, create: !code });
      assert(!ack.error, ack.error);
      await ready;
    },
    async run(action: string, value?: any, bad = false) {
      const ack = await s
        .timeout(5000)
        .emitWithAck("act", { action, value, stamp: c.r.stamp });
      assert.equal(!!ack.error, bad, action + " " + (ack.error || ""));
    },
    async reconnect() {
      s.disconnect();
      s.connect();
      await c.enter();
    },
  };
  s.on("state", (r) => (c.r = r));
  await c.enter();
  return c;
}
async function until(fn: () => boolean) {
  for (let i = 0; i < 500; i++) {
    if (fn()) return;
    await wait(4);
  }
  throw Error("sync timeout");
}
try {
  await once(server.stdout!, "data");
  for (const n of [2, 6, 12]) {
    const pc = await client(),
      code = pc.r.code,
      ps = await Promise.all(
        Array.from({ length: n }, (_, i) => client(code, "Player " + i)),
      );
    const sync = () => until(() => ps.every((x) => x.r.stamp === pc.r.stamp));
    await pc.run("game", "price");
    await sync();
    await ps[0].run("receipt", {
      name: "Lamp",
      date: "2020",
      price: 1213,
      show: false,
      fact: "secret story",
      photo: "",
    });
    await pc.run("start", { ...defaults, mode: modes[1] });
    const m = () => pc.r.market;
    while (m().stage !== "awards") {
      await sync();
      assert(!JSON.stringify(pc.r).includes("secret story"));
      assert(!pc.r.price && !m().items[0].price);
      if (m().round === 1) {
        await pc.run("pause");
        assert(!pc.r.end);
        await pc.run("resume");
        await sync();
        await ps[0].run("lock", { v: -1, bet: 0 }, true);
        await ps[0].run("finish", null, true);
      }
      const fam = m().type === "Family Receipt";
      if (fam) await ps[0].run("lock", { v: 5, bet: 0 }, true);
      const voters = fam ? ps.slice(1) : ps;
      for (const [i, x] of voters.entries()) {
        const v = specials.slice(0, 2).includes(m().type)
          ? i % 2
          : 123456700 + i;
        await x.run("lock", { v, bet: 0 });
        if (!i && voters.length > 1) {
          await x.run("lock", { v, bet: 0 }, true);
          assert(
            !pc.r.market.self &&
              !JSON.stringify(pc.r).includes('"v":123456700'),
          );
          if (m().round === 1) {
            await x.reconnect();
            assert.equal(x.r.market.self.v, v);
          }
        }
      }
      await until(() => m().stage === "guesses");
      assert.equal(m().guesses.length, voters.length);
      assert(!m().result && !m().items[0].price);
      await pc.run("advance");
      assert.equal(m().stage, "price");
      if (fam) {
        assert(!m().result.owner);
        assert(m().result.rows.every((x: any) => x.points === 0));
      }
      await pc.run("advance");
    }
    assert.equal(m().round, 21);
    await sync();
    await ps[0].run("delete", ps[0].r.market.mine[0].id);
    await pc.run("game", "trivia");
    await sync();
    await pc.run("presenter", ps[0].r.me);
    await pc.run("game", "price");
    assert.equal(pc.r.players.length, n);
    console.log(n, "players passed");
  }
} finally {
  for (const s of sockets) s.disconnect();
  server.kill();
}
