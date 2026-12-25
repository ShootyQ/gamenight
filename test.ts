import assert from "node:assert/strict";
import { io } from "socket.io-client";
import { fork } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { library, finals } from "./library";
import { setTimeout as pause } from "node:timers/promises";
assert.equal(new Set(library.map((c) => c.name)).size, 30);
assert(
  library.every(
    (c) => c.cards.length === 5 && c.cards.every((x) => x.q && x.a),
  ),
);
const server = fork(
  process.env.TEST_BUNDLE ? "./game.cjs" : "./server.ts",
  [],
  {
    env: { ...process.env, PORT: "3322", DB: ":memory:", OPENAI_API_KEY: "" },
    silent: true,
  },
);
server.stderr?.pipe(process.stderr);
const clients: any[] = [];
async function client() {
  const s = io("http://localhost:3322");
  const c = {
    s,
    r: null as any,
    token: randomBytes(16).toString("hex"),
    async enter(data: any) {
      const update = once(s as any, "state");
      const r = await s.emitWithAck("enter", { ...data, token: this.token });
      assert(!r.error, r.error);
      await update;
    },
    async act(action: string, value?: any, stamp?: number) {
      return s.emitWithAck("act", {
        action,
        value,
        stamp: stamp ?? this.r.stamp,
      });
    },
  };
  s.on("state", (v) => (c.r = v));
  clients.push(c);
  return c;
}
async function waitFor(condition: () => boolean) {
  for (let i = 0; i < 500; i++) {
    if (condition()) return;
    await pause(5);
  }
  assert.fail("state sync timed out");
}
try {
  await once(server.stdout!, "data");
  const pc = await client();
  await pc.enter({ create: true });
  const code = pc.r.code;
  assert(!(await pc.act("game", "trivia")).error);
  const h = await client();
  await h.enter({ code, name: "Host phone" });
  assert(!(await pc.act("presenter", h.r.me)).error);
  await waitFor(() => h.r.admin);
  assert(!pc.r.board && !pc.r.admin && !h.r.me);
  assert((await pc.act("start")).error);
  const tv = await client();
  await tv.enter({ code });
  const ps = await Promise.all(
    Array.from({ length: 6 }, async (_, i) => {
      const p = await client();
      await p.enter({ code, name: "player" + i });
      return p;
    }),
  );
  async function go(a: string, v?: any) {
    const res = await h.act(a, v);
    assert(!res.error, res.error);
  }
  assert((await tv.act("start")).error);
  assert((await h.act("generate", { names: [], difficulty: "Kids" })).error);
  await go("start");
  let doubles = 0,
    miss = false,
    sum = 0;
  for (let i = 0; i < 30; i++) {
    await go("pick", i);
    await waitFor(() => tv.r.stamp === h.r.stamp && pc.r.stamp === h.r.stamp);
    assert(!pc.r.a && !pc.r.board);
    assert(!tv.r.a && !tv.r.board && !tv.r.doubles);
    if (h.r.daily) {
      doubles++;
      assert(!tv.r.q);
      await go("bet", 100);
      await go("open");
      assert.equal(h.r.active, h.r.picker);
      sum += 100;
    } else {
      await go("open");
      const st = h.r.stamp;
      const replies = await Promise.all(ps.map((p) => p.act("buzz", null, st)));
      assert.equal(replies.filter((x) => !x.error).length, 1);
      await waitFor(() => h.r.phase === "respond");
      if (!miss) {
        const first = ps.find((p) => p.r.me === h.r.active)!;
        await go("grade", false);
        assert((await first.act("buzz", null, h.r.stamp)).error);
        assert(
          !(await ps.find((p) => p !== first)!.act("buzz", null, h.r.stamp))
            .error,
        );
        await waitFor(() => h.r.phase === "respond");
        miss = true;
      } else sum += ((i % 5) + 1) * 100;
    }
    await go("grade", true);
    assert.equal(h.r.phase, "reveal");
    await go("next");
    assert((await h.act("pick", i)).error);
  }
  assert.equal(doubles, 2);
  assert.equal(
    h.r.players.reduce((n: number, x: any) => n + x.score, 0),
    sum,
  );
  const old = ps[0].r.me;
  ps[0].s.disconnect();
  ps[0].s.connect();
  await ps[0].enter({ code });
  assert.equal(ps[0].r.me, old);
  await go("final");
  for (const p of ps) {
    assert(!(await p.act("wager", 0, h.r.stamp)).error);
    await pause(4);
  }
  await waitFor(() => h.r.phase === "answers");
  for (const p of ps) {
    assert(!tv.r.players[0].answer);
    assert(!(await p.act("submit", finals[0].a, h.r.stamp)).error);
    await pause(4);
  }
  await waitFor(() => h.r.phase === "judge");
  for (const p of ps) await go("judge", { id: p.r.me, ok: true });
  assert.equal(h.r.phase, "results");
  await go("again", true);
  assert.equal(h.r.round, 2);
  console.log(
    "Passed 30 clues, 6 players, TV privacy, 2 doubles, scoring, lockouts, reconnect, final and replay.",
  );
} finally {
  clients.forEach((c) => c.s.disconnect());
  server.kill();
}
