import { Fingerprint } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  Camera,
  Check,
  Copy,
  Delete,
  Pause,
  Play,
  Settings,
  Trash2,
  Trophy,
  Users,
  ShoppingCart,
  Zap,
  SkipForward,
} from "lucide-react";
import { cats, defaults, modes, specials, usd } from "./pricing";
import type { project } from "./dealer";
import type { Game } from "./main";
import "@fontsource/noto-emoji/400.css";
import "@fontsource/bungee/latin-400.css";
import "./market.css";
type Market = ReturnType<typeof project>;
type Act = (action: string, value?: any, done?: (r: any) => void) => void;
type Props = { g: Game; act: Act };
function Back({ act }: { act: Act }) {
  return <button onClick={() => act("game", "hub")}>Game picker</button>;
}
export function Join({ g }: { g: Game }) {
  const url = new URL("/?join=" + g.code, location.origin);
  if (g.lan && ["127.0.0.1", "localhost"].includes(url.hostname))
    url.hostname = g.lan;
  const [copy, set] = useState(false);
  return (
    <div className="joinbox">
      <div className="qr">
        <QRCodeSVG value={url.href} size={134} />
      </div>
      <div>
        <small>Scan to join</small>
        <h2>{g.code}</h2>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url.href);
              set(true);
              setTimeout(() => set(false), 2000);
            } catch {
              prompt("Join link", url.href);
            }
          }}
        >
          <Copy />
          {copy ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
export function Roster({ g }: { g: Game }) {
  return (
    <div className="roster">
      <h3>
        <Users /> {g.players.filter((x) => x.online).length} connected
      </h3>
      <div className="row wrap">
        {g.players.map((x) => (
          <span className="chip" key={x.id}>
            {x.name}
            {x.id === g.me ? " • you" : ""}
            {!x.online ? " • offline" : ""}
          </span>
        ))}
        {!g.players.length && <p>Waiting for phones to join…</p>}
      </div>
    </div>
  );
}
export function Hub({ g, act }: Props) {
  return (
    <main className="hub">
      <small>Family Game Night</small>
      <h2>
        {g.display ? "Pick a game" : g.me ? "You’re in!" : "Choose on the PC"}
      </h2>
      <div className="games">
        {["explain", "price", "trivia"].map((x) => (
          <button
            key={x}
            className={"poster " + x}
            disabled={!g.display}
            onClick={() => act("game", x)}
          >
            <span>
              {x === "explain" ? (
                <Fingerprint />
              ) : x === "price" ? (
                <ShoppingCart />
              ) : (
                <Zap />
              )}
            </span>
            <strong>
              {x === "explain" ? (
                <>
                  Explain
                  <br />
                  <em>Yourself!</em>
                </>
              ) : x === "price" ? (
                <>
                  The Price Is
                  <br />
                  <em>Probably Wrong</em>
                </>
              ) : (
                <>
                  Trivia
                  <br />
                  <em>Night</em>
                </>
              )}
            </strong>
            <span>
              {x === "explain"
                ? "3–12 players • Comedy"
                : x === "price"
                  ? "2–12 players • Everyone guesses"
                  : "6 categories • Live buzzers"}
              {g.display && <ArrowRight />}
            </span>
          </button>
        ))}
      </div>
      <section className="panel joinPanel">
        {!g.me && <Join g={g} />}
        <Roster g={g} />
      </section>
      {!g.display && <p>The game will start here when selected on the PC.</p>}
    </main>
  );
}
function Receipt({ act, m }: { act: Act; m: Market }) {
  const [open, O] = useState(false),
    [busy, B] = useState(false),
    [msg, E] = useState("");
  return (
    <div className="receipts">
      {m.stage === "setup" && (
        <button onClick={() => O(!open)}>
          <Camera />
          {open ? "Cancel" : "Add a family purchase"}
        </button>
      )}
      {open && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            B(true);
            E("");
            try {
              const fd = new FormData(e.currentTarget),
                file = fd.get("image") as File;
              let photo = "";
              if (file.size) {
                const bmp = await createImageBitmap(file);
                const canvas = document.createElement("canvas"),
                  scale = Math.min(1, 620 / Math.max(bmp.width, bmp.height));
                canvas.width = Math.max(1, Math.round(scale * bmp.width));
                canvas.height = Math.max(1, Math.round(scale * bmp.height));
                canvas
                  .getContext("2d")!
                  .drawImage(bmp, 0, 0, canvas.width, canvas.height);
                bmp.close();
                photo = canvas.toDataURL("image/jpeg", 0.72);
              }
              act(
                "receipt",
                {
                  photo,
                  name: fd.get("item"),
                  date: fd.get("date"),
                  price: Math.round(Number(fd.get("amount")) * 100),
                  fact: fd.get("fact"),
                  show: !!fd.get("show"),
                },
                (r) => {
                  B(false);
                  if (r.ok) O(false);
                },
              );
            } catch {
              B(false);
              E("Try a smaller JPEG or submit without a photo.");
            }
          }}
        >
          <p>
            Unscored bonus. Your photo and details stay on the PC. Hide any
            price tags!
          </p>
          <label>
            Item
            <input name="item" maxLength={80} required />
          </label>
          <label>
            What you paid ($)
            <input
              type="number"
              min=".01"
              step=".01"
              name="amount"
              required
              inputMode="decimal"
            />
          </label>
          <label>
            When & where
            <input
              name="date"
              placeholder="Christmas 2024 • Ohio"
              maxLength={30}
              required
            />
          </label>
          <label>
            Photo (optional)
            <input name="image" type="file" accept="image/*" />
          </label>
          <label>
            Backstory for the reveal
            <textarea maxLength={220} name="fact" />
          </label>
          <label>
            <input type="checkbox" name="show" /> Reveal my name
          </label>
          {msg}
          <button className="gold" disabled={busy}>
            Submit purchase
          </button>
        </form>
      )}
      {m.mine.map((x) => (
        <div key={x.id} className="between">
          {x.name}
          <button
            aria-label="Delete purchase"
            onClick={() => act("delete", x.id)}
          >
            <Trash2 />
          </button>
        </div>
      ))}
    </div>
  );
}
function Setup({ g, act, m }: Props & { m: Market }) {
  const [o, S] = useState(m.opts);
  const custom = o.mode === modes[4],
    pc = g.display;
  return (
    <section className="panel setup">
      <div>
        {!g.me && <Join g={g} />}
        <Roster g={g} />
        <p>{m.receiptCount} family purchases • unscored</p>
        {g.me && <Receipt act={act} m={m} />}
      </div>
      <div>
        <h2>{pc ? "Set up the show" : "Closest price wins"}</h2>
        {pc ? (
          <>
            <div className="modeGrid">
              {modes.map((name, i) => (
                <button
                  key={name}
                  className={o.mode === name ? "selected" : ""}
                  onClick={() => S({ ...o, mode: name })}
                >
                  {name}
                  <span>
                    {
                      [
                        "10 rounds",
                        "20 rounds",
                        "30 • big prices",
                        "Personal items only",
                        "Build your mix",
                        "Play until stopped",
                      ][i]
                    }
                  </span>
                </button>
              ))}
            </div>
            {custom && (
              <>
                <label>
                  Rounds
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={o.count || ""}
                    onChange={(e) => S({ ...o, count: +e.target.value })}
                  />
                </label>
                <details open>
                  <summary>Categories • {o.cats.length} selected</summary>
                  <button
                    onClick={() =>
                      S({ ...o, cats: o.cats.length ? [] : defaults.cats })
                    }
                  >
                    {o.cats.length ? "Clear" : "All"}
                  </button>
                  <div className="modeGrid">
                    {cats.map((n, i) => (
                      <label key={i}>
                        <input
                          type="checkbox"
                          checked={o.cats.includes(i)}
                          onChange={(e) =>
                            S({
                              ...o,
                              cats: e.target.checked
                                ? [...o.cats, i]
                                : o.cats.filter((x) => x !== i),
                            })
                          }
                        />
                        {n}
                      </label>
                    ))}
                  </div>
                </details>
                <details>
                  <summary>Special rounds</summary>
                  {specials.map((n) => (
                    <label key={n}>
                      <input
                        type="checkbox"
                        checked={o.specials.includes(n)}
                        onChange={(e) =>
                          S({
                            ...o,
                            specials: e.target.checked
                              ? [...o.specials, n]
                              : o.specials.filter((x) => x !== n),
                          })
                        }
                      />
                      {n}
                    </label>
                  ))}
                </details>
              </>
            )}
            <div className="between wrap">
              <label>
                Timer{" "}
                <select
                  value={o.seconds}
                  onChange={(e) => S({ ...o, seconds: +e.target.value })}
                >
                  {[15, 25, 40, 60].map((n) => (
                    <option value={n} key={n}>
                      {n}s
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Host{" "}
                <select
                  value={+o.roast}
                  onChange={(e) => S({ ...o, roast: !!+e.target.value })}
                >
                  <option value="0">Gentle</option>
                  <option value="1">Roast</option>
                </select>
              </label>
            </div>
            <button
              className="gold start"
              onClick={() =>
                act(
                  "start",
                  custom
                    ? o
                    : {
                        ...defaults,
                        mode: o.mode,
                        seconds: o.seconds,
                        roast: o.roast,
                      },
                )
              }
            >
              <Play />
              Start show
            </button>
            <Back act={act} />
          </>
        ) : (
          <>
            <p>
              Enter a price in US dollars. Lock in before time runs out. Going
              over is fine!
            </p>
            <p>Waiting for the PC to start…</p>
          </>
        )}
        <details>
          <summary>How to score</summary>
          <p>
            Closest wins 1,000. Second gets 500, third gets 250. Within 10%, 5%
            or 1% earns an extra 100, 250 or 500. Exact price earns 1,000 extra.
            Ties share placement.
          </p>
          <p>
            Two-choice rounds pay 500. Mystery Box multiplies the points by 3, 2
            or 1 depending on how early you lock in. The finale pays 2,000 plus
            your wager if closest, otherwise you lose the wager. Family
            purchases are just for fun.
          </p>
        </details>
      </div>
    </section>
  );
}
function Pad({ act, m, max }: { act: Act; m: Market; max: number }) {
  const [price, P] = useState(""),
    [bet, B] = useState(0);
  const choices =
    m.type === specials[0]
      ? ["Lower", "Higher"]
      : m.type === specials[1]
        ? ["A", "B"]
        : null;
  function lock(v: number) {
    act("lock", { v, bet }, (r) => {
      if (r.ok) navigator.vibrate?.(50);
    });
  }
  if (m.sitOut) return <h3>Your purchase • sit this one out!</h3>;
  if (m.self)
    return (
      <h3>
        <Check /> Locked • {choices ? choices[m.self.v] : usd(m.self.v)}{" "}
        {m.self.mult > 1 ? "×" + m.self.mult : ""}
      </h3>
    );
  if (choices)
    return (
      <div className="row center">
        {choices.map((label, i) => (
          <button className="gold big" key={i} onClick={() => lock(i)}>
            {label}
          </button>
        ))}
      </div>
    );
  return (
    <div className="keypad">
      {m.type === "Grand Finale" && (
        <label>
          Wager • {bet} of {max} points
          <input
            type="range"
            min="0"
            max={max}
            value={bet}
            onChange={(e) => B(+e.target.value)}
          />
        </label>
      )}
      <output aria-live="polite">
        $
        {price
          ? Number(price.split(".")[0]).toLocaleString("en-US") +
            (price.includes(".") ? "." + price.split(".")[1] : "")
          : "0"}
      </output>
      <div>
        {"123456789.0<".split("").map((k) => (
          <button
            key={k}
            aria-label={k === "<" ? "Backspace" : k}
            onClick={() =>
              P((x) => {
                const s = k === "<" ? x.slice(0, -1) : x + k;
                return /^\d{0,12}(\.\d{0,2})?$/.test(s) ? s : x;
              })
            }
          >
            {k === "<" ? <Delete /> : k}
          </button>
        ))}
      </div>
      <button
        disabled={!/\d/.test(price)}
        className="gold"
        onClick={() => lock(Math.round(Number(price) * 100))}
      >
        Lock in price {m.type === specials[2] ? "×" + (3 - m.step) : ""}
      </button>
    </div>
  );
}
function Counter({ price }: { price: number }) {
  const [v, S] = useState(0);
  useEffect(() => {
    const t = performance.now();
    let a = 0;
    function step() {
      const f = Math.min(1, (performance.now() - t) / 1300);
      S(Math.round(price * f));
      if (f < 1) a = requestAnimationFrame(step);
    }
    step();
    return () => cancelAnimationFrame(a);
  }, [price]);
  return <strong className="jackpot">{usd(v)}</strong>;
}
function Clock({ end }: { end: number }) {
  const [now, S] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => S(Date.now()), 150);
    return () => clearInterval(t);
  }, []);
  return (
    <strong className="clock">
      {Math.max(0, Math.ceil((end - now) / 1000))}s
    </strong>
  );
}
function Show({ g, m, act }: Props & { m: Market }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [m.stage]);
  const self = m.scores.find((x) => x.id === g.me);
  const name = (id: string) => g.players.find((x) => x.id === id)?.name;
  const bin =
    m.type === specials[0]
      ? ["Lower", "Higher"]
      : m.type === specials[1]
        ? ["A", "B"]
        : null;
  const format = (v: number) => (bin ? bin[v] : usd(v));
  const results = m.result,
    ranked = [...m.scores].sort((a, b) => b.score - a.score);
  const [a, b, box] = specials;
  const prompt =
    m.type === a
      ? "Higher or lower than " + usd(m.hint) + "?"
      : m.type === b
        ? "Which costs more?"
        : m.type === box
          ? "Mystery box • " + (3 - m.step) + "×"
          : m.items.length > 1
            ? "Guess the total"
            : m.type === "Family Receipt"
              ? "What did they pay?"
              : "Guess the price";
  return (
    <>
      <div className="between wrap marketbar">
        <small>
          {m.stage === "awards"
            ? m.opts.mode
            : "Round " +
              m.round +
              (m.total ? " / " + m.total : "") +
              " • " +
              m.type}
        </small>
        {g.end > 0 && <Clock end={g.end} />}
        {g.display && m.stage !== "awards" && (
          <div className="row wrap">
            <button onClick={() => act(m.paused ? "resume" : "pause")}>
              {m.paused ? <Play /> : <Pause />}
              {m.paused ? "Resume" : "Pause"}
            </button>
            {!m.paused && (
              <button onClick={() => act("advance")}>
                <SkipForward />
                {m.stage === "bid" ? "Close bids" : "Next"}
              </button>
            )}
            {m.stage === "bid" && (
              <button onClick={() => act("skip")}>Skip item</button>
            )}
            <button
              onClick={() => {
                if (confirm("End the show now?")) act("finish");
              }}
            >
              Finish
            </button>
          </div>
        )}
      </div>
      <section className={"panel theater " + (results ? "revealed" : "")}>
        {m.paused ? (
          <h2>Show paused</h2>
        ) : m.stage === "awards" ? (
          <>
            <Trophy className="winner" size={62} />
            <h2>
              {m.opts.mode === modes[3]
                ? "Thanks for sharing!"
                : ranked[0]?.score
                  ? ranked
                      .filter((s) => s.score === ranked[0].score)
                      .map((s) => name(s.id))
                      .join(" & ") + " take the crown!"
                  : "That’s a wrap!"}
            </h2>
            {m.awards.map((x) => (
              <p key={x}>{x}</p>
            ))}
            {g.display && (
              <div className="row center wrap">
                <button className="gold" onClick={() => act("start", m.opts)}>
                  Play again
                </button>
                <button onClick={() => act("setup")}>
                  <Settings />
                  Setup
                </button>
                <Back act={act} />
              </div>
            )}
            {g.me && <Receipt act={act} m={m} />}
            <details>
              <summary>Round history</summary>
              {m.history.map((x, i) => (
                <p key={i}>
                  {i + 1}. {x}
                </p>
              ))}
            </details>
          </>
        ) : (
          <>
            {results ? (
              <>
                <small>
                  Actual {m.items.length > 1 && !bin ? "total" : "price"}{" "}
                  {bin ? "• " + bin[results.target] : ""}
                </small>
                {bin ? (
                  <h2>
                    {m.items
                      .map((x) => usd("price" in x ? x.price! : 0))
                      .join(" vs ")}
                  </h2>
                ) : (
                  <Counter price={results.target} />
                )}
                {results.rows.some((x) => x.diff === 0) && !bin && (
                  <div className="confetti">
                    {Array.from({ length: 40 }, (_, i) => (
                      <i
                        key={i}
                        style={{
                          left: i * 2.5 + "%",
                          animationDelay: (i % 7) * 0.23 + "s",
                        }}
                      />
                    ))}
                  </div>
                )}
                <h3>
                  {results.owner && results.owner + " paid for this! "}
                  {results.line}
                </h3>
              </>
            ) : (
              <h2>{m.stage === "guesses" ? "The guesses are in…" : prompt}</h2>
            )}
            {m.stage === "guesses" ? (
              <div className="tiles">
                {m.guesses.map((x, i) => (
                  <div
                    key={x.id}
                    style={{ animationDelay: Math.min(i * 0.46, 5) + "s" }}
                  >
                    {name(x.id)}
                    <b>{format(x.v)}</b>
                  </div>
                ))}
                {!m.guesses.length && "No bids"}
              </div>
            ) : (
              <>
                <div
                  className={"products " + (m.items.length === 1 ? "solo" : "")}
                >
                  {m.items.map((x, i) => (
                    <div
                      key={i}
                      style={{ "--delay": i * 0.35 + "s" } as CSSProperties}
                    >
                      {"photo" in x && x.photo ? (
                        <img src={x.photo} alt="Family purchase" />
                      ) : (
                        <span className="productArt">{x.icon}</span>
                      )}
                      <div>
                        <small>
                          {m.type === b ? ["A", "B"][i] + " • " : ""}
                          {cats[x.c] || "Bonus"}
                        </small>
                        <h3>{x.name}</h3>
                        <p>{x.info}</p>
                        {results && "price" in x && (
                          <>
                            <b className="receiptPrice">{usd(x.price!)}</b>
                            <p>{x.fact}</p>
                            {x.url ? (
                              <a target="_blank" rel="noreferrer" href={x.url}>
                                {x.source} ↗
                              </a>
                            ) : (
                              x.source
                            )}
                            {x.inflationUrl && (
                              <>
                                {" "}
                                •{" "}
                                <a
                                  href={x.inflationUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  CPI-U
                                </a>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {m.stage === "bid" && self && (
                  <Pad m={m} act={act} max={Math.floor(self.score / 2)} />
                )}
                {results && (
                  <div className="tiles">
                    {results.rows
                      .slice()
                      .sort((x, y) => y.points - x.points)
                      .map((x) => (
                        <div
                          className={
                            (bin ? !x.diff : x.rank === 1) &&
                            m.type !== "Family Receipt"
                              ? "topBid"
                              : ""
                          }
                          key={x.id}
                        >
                          {(bin ? !x.diff : x.rank === 1) &&
                          m.type !== "Family Receipt"
                            ? "★ "
                            : ""}
                          {name(x.id)} • {format(x.v)}
                          <b>
                            {!bin ? usd(x.diff) + " off • " : ""}
                            {x.points > 0 ? "+" : ""}
                            {x.points} pts
                          </b>
                        </div>
                      ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>
      <div className="standings">
        {ranked.map((s) => (
          <div key={s.id} className={s.id === g.me ? "selected" : ""}>
            {name(s.id)}
            <b>{s.score.toLocaleString()} pts</b>
            {m.stage === "bid" && s.locked ? "✓ Locked" : ""}
          </div>
        ))}
      </div>
    </>
  );
}
export function MarketGame({ g, act }: Props) {
  const m = g.market!;
  return (
    <main className={"market " + (g.me ? "handset" : "screen")}>
      <div className="brand">
        <ShoppingCart /> The Price Is <em>Probably Wrong</em>
      </div>
      {m.stage === "setup" ? (
        <Setup {...{ g, m, act }} />
      ) : (
        <Show key={m.round} {...{ g, m, act }} />
      )}
    </main>
  );
}
