import { objects, mods, scenes, tasks } from "./evidence";
import { variants, words, party, instruction } from "./caseRules";
import type { Room } from "./server";
import type { DatabaseSync } from "node:sqlite";
type DB = DatabaseSync;
type Stage =
  | "setup"
  | "write"
  | "vote"
  | "review"
  | "follow"
  | "verdict"
  | "reveal"
  | "results";
type Card = { name: string; icon: string; tag: string };
type Prompt = { scene: string; cards: Card[] };
type Entry = {
  id: string;
  text: string;
  task: string;
  passed: boolean;
  votes: number;
  points: number;
  winner: boolean;
};
type Match = {
  key: string;
  prompt: Prompt;
  answers: Entry[];
  ask: string;
  reply: string;
  counts: number[];
};
type Settings = { rounds: number[]; rating: number; save: boolean };
export type Saved = {
  id: string;
  author: string;
  date: string;
  prompt: Prompt;
  text: string;
  votes: number;
  favorite: boolean;
  rating: number;
};
export function emptyCase() {
  return {
    stage: "setup" as Stage,
    opts: { rounds: party, rating: 0, save: true } as Settings,
    custom: [] as { id: string; owner: string; name: string; rating: number }[],
    ids: [] as string[],
    scores: {} as Record<string, number>,
    round: 0,
    index: 0,
    matches: [] as Match[],
    ballots: {} as Record<string, number[]>,
    recent: [] as string[],
    situations: [] as string[],
    combinations: [] as string[],
    paused: 0,
  };
}
type State = ReturnType<typeof emptyCase>;
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
function shuffled<T>(arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function need(
  v: unknown,
  msg = "This action is no longer available.",
): asserts v {
  if (!v) throw Error(msg);
}
const selected = (s: State) => s.matches[s.index];
const finale = (s: State) => s.round === s.opts.rounds.length;
const mode = (s: State) => (finale(s) ? 7 : s.opts.rounds[s.round]);
const factor = (s: State) => (finale(s) ? 3 : s.round >= 2 ? 2 : 1);
const who = (r: Room, id: string) =>
  r.players.find((p) => p.id === id)?.name ?? "Unknown";
// A Hamiltonian cycle for each odd roster round. Even rosters combine two consecutive perfect matchings.
export function pairs(ids: string[], round: number) {
  const n = ids.length,
    a = ids.slice(0, -1),
    last = ids[n - 1],
    m = a.length;
  const at = (k: number) => a[((k % m) + m) % m];
  const edges: string[][] = [];
  if (n % 2) {
    const order = [last, at(round)];
    for (let i = 1; i < n / 2; i++) {
      order.push(at(round - i));
      if (order.length < n) order.push(at(round + i));
    }
    order.forEach((p, i) => edges.push([p, order[(i + 1) % n]]));
  } else {
    for (const k of [round * 2, round * 2 + 1]) {
      edges.push([last, at(k)]);
      for (let i = 1; i < n / 2; i++) edges.push([at(k - i), at(k + i)]);
    }
  }
  return shuffled(edges);
}
function choosePrompt(r: Room, authors: string[]): Prompt {
  const s = r.cases,
    v = mode(s),
    rating = s.opts.rating;
  const custom = s.custom
    .filter((x) => x.rating <= rating)
    .map((x) => ({ cat: 10, icon: "📦", name: x.name, level: x.rating }));
  const pool = [...objects.filter((o) => o.level <= rating), ...custom].filter(
    (x) => !s.recent.includes(x.name),
  );
  let chosen: typeof pool = [];
  for (let attempt = 0; attempt < 50; attempt++) {
    const candidates = shuffled(pool);
    const take = (test: (x: (typeof pool)[number]) => boolean) => {
      const x = candidates.find(
        (o) => test(o) && !chosen.some((y) => y.cat === o.cat),
      );
      if (x) chosen.push(x);
    };
    chosen = [];
    take((x) => [0, 1, 3, 4, 7].includes(x.cat));
    take((x) => [2, 5, 8].includes(x.cat));
    if (Math.random() < 0.5) take((x) => x.cat === 10);
    if (rating && Math.random() < 0.65 && chosen.length < 3)
      take((x) => x.level === rating);
    const count =
      finale(s) || v === 3 || (v === 7 && Math.random() < 0.33) ? 5 : 3;
    while (chosen.length < count) take(() => true);
    const combo = chosen
      .map((x) => x.name)
      .sort()
      .join("|");
    if (!s.combinations.includes(combo)) {
      s.combinations.push(combo);
      break;
    }
  }
  s.recent = s.recent.concat(chosen.map((x) => x.name)).slice(-90);
  const used = new Set<string>();
  const cards = shuffled(chosen).map((x, i) => {
    const tags = mods.filter(
      (m) =>
        m.level <= rating &&
        m.tags.includes(String(x.cat)) &&
        !used.has(m.text),
    );
    const tag =
      tags.length &&
      (([2, 7].includes(v) && i === 0) ||
        (v !== 0 && Math.random() < (v === 7 ? 0.8 : 0.24)))
        ? pick(tags).text
        : "";
    used.add(tag);
    return { name: x.name, icon: x.icon, tag };
  });
  let scene = "These items were found together. Explain yourself!";
  if ([1, 2, 4, 6, 7].includes(v)) {
    const available = scenes.filter(
      (x) => x.level <= rating && !s.situations.includes(x.text),
    );
    scene = pick(available).text;
    s.situations = s.situations.concat(scene).slice(-36);
    if (v === 6)
      scene +=
        " and " +
        who(r, pick(s.ids.filter((id) => !authors.includes(id)))) +
        " says it was your idea";
    scene += "…";
  }
  return { scene, cards };
}
function phase(r: Room, st: Stage, seconds = 0) {
  const s = r.cases;
  s.stage = st;
  s.paused = 0;
  s.ballots = {};
  r.end = seconds ? Date.now() + seconds * 1000 : 0;
  r.stamp++;
}
function startRound(r: Room) {
  const s = r.cases,
    v = mode(s);
  s.index = 0;
  const secret = [2, 7].includes(v);
  s.matches = (finale(s) ? [s.ids] : pairs(s.ids, s.round)).map((ids) => {
    const prompt = choosePrompt(r, ids);
    const requirements = shuffled(
      tasks.filter((x) => x.level <= s.opts.rating),
    );
    const answers = shuffled(ids).map((id) => ({
      id,
      text: "",
      task: secret ? requirements.pop()!.text : "",
      passed: false,
      votes: 0,
      points: 0,
      winner: false,
    }));
    return {
      key: crypto.randomUUID(),
      prompt,
      answers,
      ask: "",
      reply: "",
      counts: [0, 0, 0],
    };
  });
  phase(r, "write", finale(s) ? 60 : v === 3 || v === 7 ? 120 : 90);
}
const valid = (m: Match) => m.answers.filter((x) => x.text);
const subjective = (x: Entry) => !!x.task && !/^[=#]/.test(x.task);
const winner = (m: Match) => m.answers.find((x) => x.winner);
function eligible(s: State) {
  const m = selected(s);
  if (s.stage === "verdict") return s.ids.filter((i) => i !== winner(m)?.id);
  if (finale(s)) return s.ids;
  return s.ids.filter((i) => !m.answers.some((x) => x.id === i));
}
function startVote(r: Room, db: DB) {
  const s = r.cases;
  while (s.index < s.matches.length && !valid(selected(s)).length) s.index++;
  if (s.index === s.matches.length) {
    nextRound(r);
    return;
  }
  phase(r, "vote", finale(s) ? 40 : 18);
  if (valid(selected(s)).length === 1) tally(r, db);
}
function nextRound(r: Room) {
  const s = r.cases;
  if (finale(s)) phase(r, "results");
  else {
    s.round++;
    startRound(r);
  }
}
function passes(answer: string, t: string) {
  const norm = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  return t.startsWith("#")
    ? words(answer) === Number(t.slice(1))
    : t.startsWith("=") &&
        (" " + norm(answer) + " ").includes(" " + norm(t.slice(1)) + " ");
}
function tally(r: Room, db: DB) {
  const s = r.cases,
    m = selected(s),
    entries = valid(m);
  for (const ballot of Object.values(s.ballots))
    for (const i of ballot) entries[i].votes++;
  const top = Math.max(...entries.map((x) => x.votes));
  const ties = entries.filter((x) => x.votes === top).length;
  for (const x of entries) {
    x.winner =
      entries.length === 1 ||
      (top > 0 && x.votes === top && (ties === 1 || finale(s)));
    x.passed = passes(x.text, x.task);
    x.points =
      100 * x.votes +
      (x.winner ? 300 : 0) +
      (!finale(s) &&
      entries.length === 2 &&
      eligible(s).length >= 2 &&
      x.votes === eligible(s).length
        ? 500
        : 0);
  }
  if (entries.some(subjective)) phase(r, "review", finale(s) ? 35 : 14);
  else afterReview(r, db);
}
function afterReview(r: Room, db: DB) {
  const s = r.cases,
    m = selected(s);
  if (mode(s) === 4 && winner(m)) {
    const item = pick(m.prompt.cards).name;
    m.ask =
      pick([
        "Why did customs find a second one?",
        "Why does the receipt say “nonrefundable”?",
        "Why is the mayor asking for it back?",
        "Why was it listed as your emergency contact?",
        "Why was it mentioned in your wedding vows?",
        "Why did the security camera cut out at exactly 3:17?",
      ]) +
      " Exhibit • " +
      item;
    phase(r, "follow", 20);
  } else settle(r, db);
}
function settle(r: Room, db: DB) {
  const s = r.cases,
    m = selected(s);
  for (const x of valid(m)) {
    x.points = (x.points + (x.passed ? 200 : 0)) * factor(s);
    s.scores[x.id] += x.points;
    if (s.opts.save && x.winner) {
      const rec: Saved = {
        id: m.key + x.id,
        author: who(r, x.id),
        date: new Date().toISOString(),
        prompt: m.prompt,
        text: x.text,
        votes: x.votes,
        rating: s.opts.rating,
        favorite: false,
      };
      db.prepare("INSERT OR IGNORE INTO hall VALUES(?,?,?)").run(
        rec.id,
        rec.rating,
        JSON.stringify(rec),
      );
    }
  }
  phase(r, "reveal", finale(s) ? 18 : 9);
}
export function tickCase(r: Room, db: DB) {
  const s = r.cases,
    m = selected(s);
  switch (s.stage) {
    case "write":
      startVote(r, db);
      break;
    case "vote":
      tally(r, db);
      break;
    case "review":
      valid(m).forEach((x, i) => {
        if (!subjective(x)) return;
        const voters = Object.entries(s.ballots).filter(([id]) => id !== x.id);
        x.passed =
          voters.filter(([, a]) => a.includes(i)).length > voters.length / 2;
      });
      afterReview(r, db);
      break;
    case "follow":
      if (m.reply) phase(r, "verdict", 12);
      else settle(r, db);
      break;
    case "verdict": {
      const votes = Object.values(s.ballots);
      for (const [i] of votes) m.counts[i]++;
      if (m.counts[0] > votes.length / 2) winner(m)!.points += 300;
      settle(r, db);
      break;
    }
    case "reveal":
      s.index++;
      startVote(r, db);
      break;
  }
}
function config(o: Settings) {
  need(
    o &&
      Number.isInteger(o.rating) &&
      o.rating >= 0 &&
      o.rating < 3 &&
      Array.isArray(o.rounds) &&
      o.rounds.length >= 1 &&
      o.rounds.length <= 8 &&
      o.rounds.every((v) => Number.isInteger(v) && variants[v]),
    "Pick one to eight rounds.",
  );
  return { rating: o.rating, rounds: o.rounds, save: !!o.save };
}
function answer(v: unknown, limit: number) {
  need(
    typeof v === "string" && v.trim() && v.length <= 200,
    "Write 1–200 characters.",
  );
  need(!limit || words(v) <= limit, "Twelve words maximum.");
  return v.trim();
}
export function caseAct(
  r: Room,
  id: string | undefined,
  pc: boolean,
  a: string,
  v: any,
  online: string[],
  db: DB,
) {
  const s = r.cases,
    m = selected(s);
  const player = id && s.ids.includes(id);
  if (a === "addObject" && id && s.stage === "setup") {
    need(
      typeof v === "string" &&
        v.trim() &&
        v.length <= 55 &&
        !s.custom.some(
          (x) => x.name.toLowerCase() === v.trim().toLowerCase(),
        ) &&
        !objects.some((x) => x.name.toLowerCase() === v.trim().toLowerCase()),
      "Enter a new item, up to 55 characters.",
    );
    need(
      s.custom.filter((x) => x.owner === id).length < 8,
      "Eight items per person.",
    );
    s.custom.push({
      name: v.trim(),
      owner: id,
      id: crypto.randomUUID(),
      rating: s.opts.rating,
    });
  } else if (a === "removeObject" && s.stage === "setup") {
    s.custom = s.custom.filter((x) => x.id !== v || (!pc && x.owner !== id));
  } else if (
    a === "write" &&
    id &&
    player &&
    !s.paused &&
    s.stage === "write"
  ) {
    const x = s.matches
      .find((y) => y.key === v.key)
      ?.answers.find((y) => y.id === id);
    need(x && !x.text);
    x.text = answer(v.text, mode(s) === 5 ? 12 : 0);
    if (s.matches.every((y) => y.answers.every((z) => z.text))) tickCase(r, db);
  } else if (
    a === "reply" &&
    player &&
    s.stage === "follow" &&
    !s.paused &&
    winner(m)?.id === id
  ) {
    m.reply = answer(v, 0);
    tickCase(r, db);
  } else if (
    a === "ballot" &&
    id &&
    !s.paused &&
    ["vote", "review", "verdict"].includes(s.stage)
  ) {
    const users = eligible(s),
      entries = valid(m);
    need(
      users.includes(id) &&
        !s.ballots[id] &&
        Array.isArray(v) &&
        new Set(v).size === v.length,
    );
    need(
      v.every(
        (i) =>
          Number.isInteger(i) &&
          i >= 0 &&
          (s.stage === "verdict"
            ? i < 3
            : entries[i] &&
              entries[i].id !== id &&
              (s.stage !== "review" || subjective(entries[i]))),
      ),
    );
    if (s.stage !== "review")
      need(v.length >= 1 && v.length <= (finale(s) ? 2 : 1));
    s.ballots[id] = v;
    if (users.every((u) => s.ballots[u])) tickCase(r, db);
  } else {
    need(pc);
    const idle = ["setup", "results"].includes(s.stage);
    if (idle && a === "configure") s.opts = config(v);
    else if (idle && a === "caseSetup") phase(r, "setup");
    else if (idle && a === "start") {
      need(
        online.length >= 3 && online.length <= 12,
        "Connect 3–12 phones first.",
      );
      Object.assign(s, {
        ids: shuffled(online),
        round: 0,
        combinations: [],
        scores: Object.fromEntries(online.map((x) => [x, 0])),
      });
      startRound(r);
    } else if (idle && ["favorite", "erase"].includes(a)) {
      const row = db
        .prepare("SELECT data FROM hall WHERE id=? AND rating<=?")
        .get(v, s.opts.rating);
      need(row);
      const rec = JSON.parse(String(row.data));
      rec.favorite = !rec.favorite;
      if (a === "erase") db.prepare("DELETE FROM hall WHERE id=?").run(v);
      else
        db.prepare("UPDATE hall SET data=? WHERE id=?").run(
          JSON.stringify(rec),
          v,
        );
    } else if (a === "pause" && r.end) {
      s.paused = Math.max(1, r.end - Date.now());
      r.end = 0;
      r.stamp++;
    } else if (a === "resume" && s.paused) {
      r.end = Date.now() + s.paused;
      s.paused = 0;
      r.stamp++;
    } else if (a === "finish" && !idle) phase(r, "results");
    else if (a === "advance" && r.end) tickCase(r, db);
    else if (a === "skip" && !idle) {
      if (s.stage === "write") nextRound(r);
      else {
        s.index++;
        startVote(r, db);
      }
    } else need(false);
  }
}
export function caseView(r: Room, id: string | undefined, pc: boolean, db: DB) {
  const s = r.cases,
    { stage, opts } = s,
    m = selected(s),
    idle = stage === "setup" || stage === "results";
  const ballot = ["vote", "review", "verdict"].includes(stage);
  const reveal = stage === "reveal",
    visible = !idle && stage !== "write";
  const gallery: Saved[] =
    pc && idle
      ? db
          .prepare("SELECT data FROM hall WHERE rating<=? ORDER BY rowid DESC")
          .all(opts.rating)
          .map((x) => JSON.parse(String(x.data)))
      : [];
  return {
    stage,
    opts,
    paused: s.paused,
    gallery,
    round: s.round + 1,
    mode: mode(s),
    final: finale(s),
    factor: factor(s),
    index: s.index + 1,
    count: s.matches.length,
    custom: s.custom
      .filter((x) => x.rating <= opts.rating && (pc || x.owner === id))
      .map(({ name, id }) => ({ name, id })),
    scores: s.ids
      .map((id) => ({ id, name: who(r, id), score: s.scores[id] }))
      .sort((a, b) => b.score - a.score),
    progress:
      stage === "write"
        ? s.matches.flatMap((x) => valid(x)).length
        : Object.keys(s.ballots).length,
    total:
      stage === "write"
        ? s.matches.reduce((n, x) => n + x.answers.length, 0)
        : ballot
          ? eligible(s).length
          : 0,
    assignments:
      stage === "write"
        ? s.matches.flatMap((y) => {
            const x = y.answers.find((z) => z.id === id);
            return x
              ? [
                  {
                    key: y.key,
                    prompt: y.prompt,
                    task: instruction(x.task),
                    text: x.text,
                  },
                ]
              : [];
          })
        : [],
    canVote: !!(id && ballot && eligible(s).includes(id) && !s.ballots[id]),
    voted: !!(id && s.ballots[id]),
    current: visible
      ? {
          prompt: m.prompt,
          ask: m.ask,
          reply: m.reply,
          counts: m.counts,
          responding: stage === "follow" && winner(m)?.id === id,
          answers: valid(m).map((x) => ({
            text: x.text,
            mine: x.id === id,
            task: stage !== "vote" ? instruction(x.task) : "",
            judge: stage === "review" && subjective(x),
            result: reveal
              ? {
                  name: who(r, x.id),
                  points: x.points,
                  passed: x.passed,
                  votes: x.votes,
                  winner: x.winner,
                }
              : undefined,
          })),
        }
      : undefined,
  };
}
