import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { caseAct, caseView, emptyCase, pairs, tickCase } from "./caseGame";
import { objects, mods, tasks, scenes } from "./evidence";
import type { Room } from "./server";
import { io } from "socket.io-client";
import { fork } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE hall(id TEXT PRIMARY KEY,rating INTEGER,data TEXT)");
for (const list of [
  objects.map((x) => x.name),
  ...[mods, tasks, scenes].map((a) => a.map((x) => x.text)),
]) {
  assert.equal(list.length, list[0] === objects[0].name ? 500 : 100);
  assert.equal(new Set(list).size, list.length);
}
for (let n = 3; n <= 12; n++) {
  const ids = Array.from({ length: n }, (_, i) => String(i)),
    seen = new Set();
  for (let round = 0; round < 8; round++) {
    const edges = pairs(ids, round);
    for (const id of ids)
      assert.equal(edges.flat().filter((x) => x === id).length, 2);
    assert(edges.every(([a, b]) => a !== b));
    if (round < Math.floor((n - 1) / 2))
      for (const e of edges) {
        const key = e.sort().join("/");
        assert(!seen.has(key));
        seen.add(key);
      }
  }
}
function room(n: number) {
  const players = Array.from({ length: n }, (_, i) => ({
    id: String(i),
    name: "P" + i,
  }));
  const r = {
    players,
    cases: emptyCase(),
    stamp: 0,
    end: 0,
  } as unknown as Room;
  const s = r.cases;
  function doIt(a: string, v?: unknown, id?: string) {
    caseAct(
      r,
      id,
      !id,
      a,
      v,
      players.map((x) => x.id),
      db,
    );
  }
  const show = (id?: string) => caseView(r, id, !id, db);
  const tick = () => tickCase(r, db);
  return { r, s, doIt, show, tick };
}
for (const n of [3, 4, 7, 12]) {
  for (let rating = 0; rating < 3; rating++) {
    const { s, doIt, show, tick } = room(n);
    doIt("configure", { rounds: [0, 1, 2, 3, 4, 5, 6, 7], save: true, rating });
    doIt("addObject", "Custom exhibit", "0");
    doIt("start");
    let rounds = 0,
      count = 0;
    while (s.stage !== "results") {
      if (++count > 600) throw Error("stalled");
      const view = show();
      if (s.stage === "write") {
        rounds++;
        assert.equal(view.assignments.length, 0);
        for (const m of s.matches) {
          const cats = new Set();
          for (const x of m.prompt.cards) {
            const item = objects.find((o) => o.name === x.name);
            assert(!item || item.level <= rating);
            assert(!cats.has(item?.cat));
            cats.add(item?.cat);
            if (x.tag)
              assert(
                mods.some(
                  (t) =>
                    t.text === x.tag &&
                    t.level <= rating &&
                    t.tags.includes(String(item!.cat)),
                ),
              );
          }
          assert.equal(
            m.prompt.cards.length,
            view.final || view.mode === 3
              ? 5
              : view.mode === 7
                ? m.prompt.cards.length
                : 3,
          );
          assert.equal(
            new Set(m.answers.map((x) => x.task)).size,
            m.answers[0].task ? m.answers.length : 1,
          );
        }
        for (const id of s.ids) {
          const mine = show(id).assignments;
          assert.equal(mine.length, view.final ? 1 : 2);
          for (const row of mine) {
            if (view.mode === 5)
              assert.throws(() =>
                doIt("write", { key: row.key, text: "a ".repeat(13) }, id),
              );
            doIt("write", { key: row.key, text: "It was the goose." }, id);
          }
        }
      } else if (["vote", "review", "verdict"].includes(s.stage)) {
        const phase = s.stage;
        if (phase === "vote")
          assert(view.current!.answers.every((x) => !x.task && !x.result));
        const eligible = s.ids.filter((id) => show(id).canVote);
        for (const id of eligible) {
          const rows = show(id).current!.answers;
          const choices = rows.flatMap((x, i) => (x.mine ? [] : [i]));
          if (view.final && phase === "vote")
            assert.throws(() =>
              doIt("ballot", [rows.findIndex((x) => x.mine)], id),
            );
          doIt(
            "ballot",
            phase === "verdict"
              ? [0]
              : phase === "review"
                ? choices.filter((i) => rows[i].judge)
                : choices.slice(0, 1),
            id,
          );
        }
        assert.notEqual(s.stage, phase);
      } else if (s.stage === "follow") {
        const id = s.ids.find((x) => show(x).current?.responding)!;
        assert(id);
        doIt("reply", "Good question!", id);
      } else if (s.stage === "reveal") {
        const a = view.current!.answers;
        assert(a.some((x) => x.result));
        if (view.mode === 4 && a.some((x) => x.result!.winner))
          assert(view.current!.counts[0] > 0);
        tick();
      } else throw Error(s.stage);
    }
    assert.equal(rounds, 9);
    assert.equal(new Set(s.combinations).size, n * 8 + 1);
    assert(show().gallery.every((x) => x.rating <= rating));
    assert.equal(show("1").gallery.length, 0);
    const entry = show().gallery[0];
    doIt("favorite", entry.id);
    assert(show().gallery[0].favorite);
    doIt("erase", entry.id);
    assert(!show().gallery.some((x) => x.id === entry.id));
  }
  console.log("All modes and ratings passed for", n);
}
{
  const { s, doIt, show, tick } = room(4);
  doIt("start");
  const m = s.matches[0],
    authors = m.answers.map((x) => x.id);
  for (const id of authors) doIt("write", { key: m.key, text: "foo" }, id);
  tick();
  const voters = s.ids.filter((id) => !authors.includes(id));
  assert.throws(() => doIt("ballot", [0], authors[0]));
  doIt("ballot", [0], voters[0]);
  assert.throws(() => doIt("ballot", [0], voters[0]));
  doIt("ballot", [1], voters[1]);
  assert(show().current!.answers.every((x) => x.result?.points === 100));
  tick();
  const a = s.matches[0].answers[0];
  doIt("write", { key: s.matches[0].key, text: "sole entry" }, a.id);
  tick();
  assert.equal(show().current!.answers[0].result?.points, 300);
  doIt("finish");
  doIt("caseSetup");
  doIt("start");
  const x = s.matches[0];
  x.answers.forEach((a) => doIt("write", { key: x.key, text: "answer" }, a.id));
  tick();
  s.ids
    .filter((id) => show(id).canVote)
    .forEach((id) => doIt("ballot", [0], id));
  assert.equal(show().current!.answers[0].result?.points, 1000);
}
const server = fork(
  process.env.TEST_BUNDLE ? "./game.cjs" : "./server.ts",
  [],
  { env: { ...process.env, PORT: "3325", DB: ":memory:" }, silent: true },
);
const sockets: any[] = [];
async function add(code?: string, name?: string) {
  const sock = io("http://localhost:3325");
  sockets.push(sock);
  const token = randomBytes(16).toString("hex");
  const c = {
    r: null as any,
    async join() {
      const ok = once(sock as any, "state");
      const ack = await sock
        .timeout(4000)
        .emitWithAck("enter", { token, code, name, create: !code });
      assert(!ack.error);
      await ok;
    },
    async reconnect() {
      sock.disconnect();
      sock.connect();
      await c.join();
    },
    async act(action: string, value?: any, bad = false) {
      const res = await sock
        .timeout(4000)
        .emitWithAck("act", { action, value, stamp: c.r.stamp });
      assert.equal(!!res.error, bad, res.error);
    },
  };
  sock.on("state", (s) => (c.r = s));
  await c.join();
  return c;
}
try {
  await once(server.stdout!, "data");
  const pc = await add(),
    code = pc.r.code;
  const ps = await Promise.all(
    ["Ana", "Bill", "Claire"].map((n) => add(code, n)),
  );
  await pc.act("game", "explain");
  await pc.act("start");
  await pc.act("pause");
  await pc.act("resume");
  const sync = async () => {
    for (let i = 0; i < 400; i++) {
      if (ps.every((p) => p.r.stamp === pc.r.stamp)) return;
      await delay(5);
    }
    throw Error("sync timeout");
  };
  await sync();
  const p = ps[0],
    row = p.r.investigation.assignments[0];
  await p.act("advance", null, true);
  await p.act("write", { key: row.key, text: "PRIVATE TEXT" });
  await p.reconnect();
  assert.equal(p.r.investigation.assignments[0].text, "PRIVATE TEXT");
  for (const x of [pc, ...ps.slice(1)])
    assert(!x.r.cases && !JSON.stringify(x.r).includes("PRIVATE TEXT"));
  await pc.act("finish");
  await pc.act("game", "price");
  await pc.act("game", "trivia");
  assert.equal(pc.r.players.length, 3);
  console.log("PASS private projections, reconnect, control and switch");
} finally {
  sockets.forEach((x) => x.disconnect());
  server.kill();
}
