import {
  defaults,
  cats,
  modes,
  score,
  specials,
  type Bid,
  type Result,
  type Receipt,
  type Item,
} from "./pricing";
import data from "./prices.json";
import type { Room } from "./server";
import { lines } from "./lines";
const [higher, which, mystery, past, cart] = specials,
  final = "Grand Finale",
  family = "Family Receipt",
  normal = "Price Check";
type Stage = "setup" | "bid" | "guesses" | "price" | "awards";
type Stat = {
  id: string;
  score: number;
  errors: number[];
  grocery: number;
  lucky: number;
  exact: number;
};
export function fresh() {
  return {
    opts: defaults,
    stage: "setup" as Stage,
    round: 0,
    queue: [] as string[],
    receipts: [] as Receipt[],
    pending: [] as string[],
    stats: [] as Stat[],
    items: [] as Item[],
    used: [] as number[],
    type: "",
    bids: [] as Bid[],
    rows: [] as Result[],
    except: "",
    target: 0,
    hint: 0,
    step: 0,
    paused: 0,
    line: "",
    history: [] as string[],
  };
}
export type Price = ReturnType<typeof fresh>;
function need(ok: unknown, msg = "Unavailable right now."): asserts ok {
  if (!ok) throw Error(msg);
}
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T>(a: T[]) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
function go(r: Room, stage: Stage, seconds = 0) {
  r.price.stage = stage;
  r.price.paused = 0;
  r.stamp++;
  r.end = seconds ? Date.now() + seconds * 1000 : 0;
}
const name = (r: Room, id: string) =>
  r.players.find((x) => x.id === id)?.name || "Anonymous";
function options(o: typeof defaults) {
  need(
    modes.includes(o.mode) &&
      [15, 25, 40, 60].includes(o.seconds) &&
      Number.isInteger(o.count) &&
      o.count >= 1 &&
      o.count <= 100 &&
      Array.isArray(o.cats) &&
      o.cats.length &&
      o.cats.every((i) => Number.isInteger(i) && cats[i]) &&
      Array.isArray(o.specials) &&
      o.specials.every((x) => specials.includes(x)),
    "Select at least one category and 1–100 rounds.",
  );
  return {
    mode: o.mode,
    seconds: o.seconds,
    count: o.count,
    cats: o.cats,
    specials: o.specials,
    roast: !!o.roast,
  };
}
function schedule(p: Price) {
  const m = modes.indexOf(p.opts.mode),
    n = [10, 20, 30, 0, p.opts.count, 0][m];
  p.pending = shuffle(p.receipts.map((a) => a.id));
  const q: string[] = Array(n).fill(normal);
  if (m === 4) {
    const available = p.opts.specials.filter(
      (x) => x !== past || p.opts.cats.includes(4),
    );
    if (available.length)
      for (let i = 2; i < n; i += 3)
        q[i] = available[Math.floor(i / 3) % available.length];
  } else if (n) {
    const order = [
      higher,
      which,
      mystery,
      past,
      which,
      mystery,
      higher,
      mystery,
      which,
      mystery,
    ];
    for (let i = 0; i < [2, 6, 10][m]; i++)
      q[1 + Math.floor((i * (n - 3)) / [2, 6, 10][m])] = order[i];
    q[n - 2] = cart;
    q[n - 1] = final;
  }
  if (m !== 5)
    for (let i = 0; i < p.pending.length; i++)
      q.splice(
        Math.min(i * 4 + 2, Math.max(0, q.length - Number(q.at(-1) === final))),
        0,
        family,
      );
  return q;
}
function next(r: Room) {
  const p = r.price;
  const type =
    p.queue.shift() ??
    (p.opts.mode === modes[5]
      ? p.pending.length && p.round % 4 === 2
        ? family
        : pick([normal, normal, normal, ...specials])
      : "");
  if (!type) {
    p.items = [];
    go(r, "awards");
    return;
  }
  p.type = type;
  p.step = 0;
  p.round++;
  p.bids = [];
  p.rows = [];
  p.items = [];
  p.except = "";
  p.hint = 0;
  p.line = "";
  if (type === family) {
    const rec = p.receipts.find((x) => x.id === p.pending.shift())!;
    p.items = [rec];
    p.except = rec.owner;
  } else {
    const custom = p.opts.mode === modes[4];
    const pool = data
      .map((x, i) => i)
      .filter((i) => (custom ? p.opts.cats.includes(data[i].c) : true));
    const count =
      type === cart ? 5 : type === which ? 2 : type === final ? 3 : 1;
    while (p.items.length < count) {
      const eligible = pool.filter((i) => {
        const x = data[i];
        if (
          p.items.includes(x) ||
          (type === which && x.price === p.items[0]?.price)
        )
          return false;
        if (type === past) return x.c === 4;
        if (type === cart)
          return (custom && !p.opts.cats.includes(0)) || x.c === 0;
        if (type === final) return x.price >= 1000000;
        return true;
      });
      const unused = eligible.filter((i) => !p.used.includes(i));
      let choices = unused.length
        ? unused
        : eligible
            .sort((a, b) => p.used.indexOf(a) - p.used.indexOf(b))
            .slice(0, 1);
      if (
        p.round === 1 &&
        p.opts.mode === modes[1] &&
        choices.some((i) => data[i].name.startsWith("A banana duct"))
      )
        choices = choices.filter((i) =>
          data[i].name.startsWith("A banana duct"),
        );
      if (
        p.opts.mode === modes[2] &&
        choices.some((i) => data[i].price >= 1000000) &&
        Math.random() < 0.85
      )
        choices = choices.filter((i) => data[i].price >= 1000000);
      const i = pick(choices);
      need(i !== undefined, "No matching items.");
      p.items.push(data[i]);
      p.used = p.used.filter((x) => x !== i).concat(i);
    }
  }
  const total = p.items.reduce((n, x) => n + x.price, 0);
  if (type === higher)
    p.hint = Math.max(1, Math.round(total * pick([0.52, 0.78, 1.21, 1.6])));
  p.target =
    type === higher
      ? Number(total > p.hint)
      : type === which
        ? Number(p.items[1].price > p.items[0].price)
        : total;
  go(
    r,
    "bid",
    type === mystery ? Math.ceil(p.opts.seconds / 3) : p.opts.seconds,
  );
}
function reveal(r: Room) {
  const p = r.price;
  if (p.stage !== "bid") return;
  p.rows = score(p.bids, p.target, p.type).sort((a, b) => a.v - b.v);
  go(r, "guesses", 3 + Math.min(6, p.rows.length * 0.55));
}
function settle(r: Room) {
  const p = r.price;
  const binary = [higher, which].includes(p.type);
  for (const x of p.rows) {
    const s = p.stats.find((y) => y.id === x.id)!;
    s.score += x.points;
    if (p.type === family) continue;
    if (p.items.some((i) => i.c === 0)) s.grocery += x.points;
    if (binary) continue;
    s.errors.push((x.v - p.target) / p.target);
    if (x.diff === 0) s.exact++;
    if (x.rank === 1 && x.diff > p.target * 0.5) s.lucky++;
  }
  const win = p.rows.find((x) => x.rank === 1),
    out = p.rows.slice().sort((a, b) => b.diff - a.diff)[0];
  if (!binary && win) {
    const mood =
      win.diff === 0
        ? "exact"
        : win.diff * 20 <= p.target
          ? "close"
          : win.diff * 2 > p.target
            ? "all"
            : out.v > p.target
              ? "high"
              : "low";
    const id = ["high", "low"].includes(mood) ? out.id : win.id;
    p.line = lines(mood, name(r, id), p.opts.roast);
    if (p.type === family) p.line = "Just for fun • no points this round";
    else if (p.rows.filter((x) => x.rank === 1).length > 1)
      p.line = "Photo finish! A tie for the closest guess.";
  } else p.line = binary ? "The votes are in!" : "No bids this time.";
  p.history.push(
    p.type === family
      ? "Family receipt"
      : p.items
          .map(
            (i) =>
              i.name +
              " • " +
              (i.price / 100).toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              }),
          )
          .join(" + "),
  );
  go(r, "price", Math.max(12, p.items.length * 3.5));
}
export function tickPrice(r: Room) {
  const p = r.price;
  if (p.stage === "bid") {
    if (p.type === mystery && p.step < 2) {
      p.step++;
      go(r, "bid", Math.ceil(p.opts.seconds / 3));
    } else reveal(r);
  } else if (p.stage === "guesses") settle(r);
  else if (p.stage === "price") next(r);
}
export function priceAct(
  r: Room,
  id: string | undefined,
  pc: boolean,
  a: string,
  v: any,
  online: string[],
) {
  const p = r.price;
  if (a === "receipt" && id && p.stage === "setup") {
    need(
      p.receipts.filter((x) => x.owner === id).length < 5,
      "Five purchases per person maximum.",
    );
    need(
      typeof v.name === "string" &&
        v.name.trim() &&
        v.name.length <= 80 &&
        typeof v.date === "string" &&
        v.date.length <= 30 &&
        v.date.trim() &&
        typeof v.fact === "string" &&
        v.fact.length <= 220 &&
        Number.isSafeInteger(v.price) &&
        v.price > 0 &&
        v.price <= 99999999999999,
      "Check the purchase details.",
    );
    need(
      !v.photo ||
        (typeof v.photo === "string" &&
          v.photo.length < 240000 &&
          /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(v.photo)),
      "Use a smaller photo.",
    );
    p.receipts.push({
      id: crypto.randomUUID(),
      owner: id,
      show: !!v.show,
      name: v.name.trim(),
      info: v.date,
      price: v.price,
      fact: v.fact,
      photo: v.photo || "",
      icon: "🎁",
      source: "Family purchase",
      url: "",
      c: -1,
    });
  } else if (a === "delete" && id && ["setup", "awards"].includes(p.stage)) {
    p.receipts = p.receipts.filter((x) => x.owner !== id || x.id !== v);
  } else if (a === "lock" && id) {
    need(
      p.stage === "bid" &&
        !p.paused &&
        p.stats.some((x) => x.id === id) &&
        p.except !== id &&
        !p.bids.some((x) => x.id === id),
    );
    need(
      Number.isSafeInteger(v.v) &&
        v.v >= 0 &&
        v.v <= ([higher, which].includes(p.type) ? 1 : 99999999999999),
      "Enter a valid price.",
    );
    need(
      Number.isSafeInteger(v.bet) &&
        v.bet >= 0 &&
        v.bet <=
          (p.type === final
            ? Math.floor(p.stats.find((x) => x.id === id)!.score / 2)
            : 0),
      "Check your wager.",
    );
    p.bids.push({
      id,
      v: v.v,
      bet: v.bet,
      mult: p.type === mystery ? 3 - p.step : 1,
    });
    if (
      p.stats.every(
        (x) => p.except === x.id || p.bids.some((y) => y.id === x.id),
      )
    )
      reveal(r);
  } else {
    need(pc);
    if (a === "start" && ["setup", "awards"].includes(p.stage)) {
      const opts = options(v);
      need(online.length >= 2 && online.length <= 12, "Connect 2–12 players.");
      need(
        opts.mode !== modes[3] || p.receipts.length,
        "Add a family purchase first.",
      );
      Object.assign(p, fresh(), {
        opts,
        used: p.used,
        receipts: p.receipts,
        stats: online.map((id) => ({
          id,
          score: 0,
          errors: [],
          grocery: 0,
          lucky: 0,
          exact: 0,
        })),
      });
      p.queue = schedule(p);
      next(r);
    } else if (a === "setup" && p.stage === "awards") go(r, "setup");
    else if (a === "pause" && r.end) {
      p.paused = Math.max(1, r.end - Date.now());
      r.end = 0;
      r.stamp++;
    } else if (a === "resume" && p.paused) {
      r.end = Date.now() + p.paused;
      p.paused = 0;
      r.stamp++;
    } else if (a === "finish" && p.stage !== "setup") {
      p.items = [];
      go(r, "awards");
    } else if (a === "advance" && r.end) tickPrice(r);
    else if (a === "skip" && p.stage === "bid") next(r);
    else need(false);
  }
}
function awards(r: Room) {
  const s = r.price.stats;
  const award = (label: string, metric: (x: Stat) => number) => {
    const best = Math.max(...s.map(metric));
    return best > 0
      ? label +
          " • " +
          s
            .filter((x) => metric(x) === best)
            .map((x) => name(r, x.id))
            .join(", ")
      : "";
  };
  return [
    award("The Financial Genius", (x) => x.score),
    award("Money Is No Object", (x) => Math.max(...x.errors)),
    award("Still Living in 1985", (x) => -Math.min(...x.errors)),
    award(
      "Human Cash Register",
      (x) =>
        x.exact || x.errors.filter((v) => Math.abs(v) <= 0.01).length * 0.01,
    ),
    award("Grocery Store Employee of the Month", (x) => x.grocery),
    award("Blind Luck", (x) => x.lucky),
    award(
      "Never Give This Person a Credit Card",
      (x) =>
        x.errors.reduce((n, e) => n + Math.abs(e), 0) / (x.errors.length || 1),
    ),
  ].filter(Boolean);
}
export function project(r: Room, id?: string) {
  const p = r.price,
    show = p.stage === "price",
    playing = ["bid", "guesses", "price"].includes(p.stage);
  const { stage, opts, round, type, step, paused, hint } = p;
  return {
    stage,
    opts,
    round,
    type,
    step,
    paused,
    hint,
    total: opts.mode === modes[5] ? 0 : round + p.queue.length,
    receiptCount: p.receipts.length,
    mine: !playing
      ? p.receipts
          .filter((x) => x.owner === id)
          .map((x) => ({ name: x.name, id: x.id }))
      : [],
    scores: p.stats.map(({ id, score }) => ({
      id,
      score,
      locked: p.bids.some((b) => b.id === id),
    })),
    self: p.bids.find((x) => x.id === id),
    sitOut: p.except === id,
    items: playing
      ? p.items.map(
          ({
            name: label,
            info,
            c,
            icon,
            price,
            fact,
            source,
            url,
            photo,
            inflationUrl,
          }) => {
            if (type === mystery && step < 2 && !show)
              return {
                name: cats[c],
                info: step === 1 ? info : "A category is your only clue…",
                icon: "🎁",
                c,
              };
            return {
              name: label,
              info,
              c,
              icon,
              photo,
              ...(show ? { price, fact, source, url, inflationUrl } : {}),
            };
          },
        )
      : [],
    guesses: stage === "guesses" ? p.rows.map(({ v, id }) => ({ v, id })) : [],
    result: show
      ? {
          rows: p.rows,
          target: p.target,
          line: p.line,
          owner:
            type === family && (p.items[0] as Receipt).show
              ? name(r, p.except)
              : "",
        }
      : undefined,
    awards: stage === "awards" ? awards(r) : [],
    history: stage === "awards" ? p.history : [],
  };
}
