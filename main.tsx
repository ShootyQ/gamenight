import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import { QRCodeSVG } from "qrcode.react";
import {
  BookOpen,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Monitor,
  Users,
  ArrowLeft,
  Play,
  X,
  Shuffle,
  Settings,
  Check,
  Sparkles,
  Trophy,
  Copy,
  Radio,
  Gamepad2,
} from "lucide-react";
import { Sky, Logo } from "./Art";
import { library, finals } from "./library";
import type { Board } from "./board";
import "@fontsource-variable/outfit";
import "@fontsource/anton/latin-400.css";
import "./style.css";
import { Hub, MarketGame } from "./Market";
import { Explain } from "./Explain";
type Player = {
  name: string;
  id: string;
  score: number;
  online: boolean;
  wagered: boolean;
  submitted: boolean;
  answer?: string;
  wager?: number;
  judged?: boolean;
};
export type Game = {
  game: string;
  investigation?: ReturnType<typeof import("./caseGame").caseView>;
  market?: ReturnType<typeof import("./dealer").project>;
  serverTime: number;
  code: string;
  phase: string;
  players: Player[];
  admin: boolean;
  display: boolean;
  presenter?: string;
  presenterOnline: boolean;
  me?: string;
  board: Board;
  names: string[];
  end: number;
  active: string;
  picker: string;
  index: number;
  round: number;
  used: number[];
  missed: string[];
  q: string;
  a: string;
  bet: number;
  daily: boolean;
  finalQ: string;
  finalA: string;
  finalName: string;
  stamp: number;
  lan: string;
  ai: boolean;
};
const params = new URLSearchParams(location.search);
const tv = params.has("tv");
const sock = io({ autoConnect: false });
const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
const cash = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
let audio: AudioContext;
function sound(notes: number[] = [560]) {
  if (localStorage.mute === "yes" || !window.AudioContext) return;
  audio ??= new AudioContext();
  notes.forEach((f, i) => {
    const a = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime + i * 0.12;
    a.frequency.value = f;
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    a.connect(g).connect(audio.destination);
    a.start(t);
    a.stop(t + 0.25);
  });
}
let stamp = 0;
let error: (s: string) => void;
function act(action: string, value?: any, done?: (result: any) => void) {
  if (!sock.connected) {
    error("Reconnecting…");
    return;
  }
  sock
    .timeout(action === "generate" ? 95000 : 5000)
    .emit("act", { action, value, stamp }, (err: any, result: any) => {
      if (err || result?.error) error(result?.error || "Connection timed out.");
      done?.(result || {});
    });
}
function Modal({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="shade" onClick={close}>
      <article role="dialog" onClick={(e) => e.stopPropagation()}>
        <button className="icon close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </div>
  );
}
function App() {
  const [game, set] = state<Game>(),
    [code, C] = state(params.get("join") || ""),
    [name, N] = state(""),
    [join, J] = state(params.has("join")),
    [help, H] = state(false),
    [mute, M] = state(localStorage.mute === "yes"),
    [full, F] = state(false),
    [msg, E] = state(""),
    [offline, O] = state(false),
    [busy, B] = state(false);
  error = E;
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => E(""), 4300);
      return () => clearTimeout(t);
    }
  }, [msg]);
  function enter(id: string, create = false, nick?: string) {
    const role = tv
      ? "tv"
      : create
        ? "host"
        : nick
          ? "player"
          : params.get("role") || "player";
    const secret = tv ? token() : localStorage[role + id] || token();
    B(true);
    sock
      .timeout(8000)
      .emit(
        "enter",
        { code: id, name: nick, create, token: secret },
        (err: any, r: any) => {
          B(false);
          if (err || r.error) {
            E(r?.error || "Unable to connect. Try again.");
            return;
          }
          if (!tv) {
            localStorage[role + r.code] = secret;
            params.delete("join");
            params.set("room", r.code);
            params.set("role", role);
            history.replaceState(null, "", "/?" + params);
          }
        },
      );
  }
  useEffect(() => {
    let last = "";
    sock.on("connect", () => {
      O(false);
      const id = params.get("tv") || params.get("room");
      if (id) enter(id);
      else if (params.has("pick") && !params.has("join")) {
        params.delete("pick");
        enter("", true);
      }
    });
    sock.on("disconnect", () => O(true));
    sock.on("state", (r: Game) => {
      stamp = r.stamp;
      if (r.end) r.end += Date.now() - r.serverTime;
      set(r);
      const cue = r.investigation?.stage ?? r.market?.stage ?? r.phase;
      if (r.investigation && last !== cue) {
        if (cue === "write") sound([392, 330, 294, 196]);
        if (cue === "vote") sound([196, 294, 392]);
        if (cue === "reveal") sound([523, 659, 784]);
        if (cue === "follow") sound([220, 165]);
      }
      if (last !== cue && r.market) {
        if (cue === "bid") sound([494, 659, 988]);
        if (cue === "guesses")
          sound([
            220, 247, 262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698,
            784, 880, 988,
          ]);
        if (cue === "price")
          sound(
            r.market.result?.rows.length
              ? [1047, 1568, 1319, 2093]
              : [294, 277, 196],
          );
        if (cue === "awards") sound([523, 659, 784, 1047, 784, 1047]);
      }
      if (last !== cue) {
        if (r.phase === "buzz") sound([730, 980]);
        if (r.phase === "respond") sound([260]);
        if (r.phase === "results") sound([440, 554, 659, 880]);
        if (r.phase === "bet") sound([330, 660, 330, 660]);
        last = cue;
      }
    });
    sock.connect();
    document.onfullscreenchange = () => F(!!document.fullscreenElement);
    document.onkeydown = (e) => {
      if (e.key === "Escape") H(false);
    };
  }, []);
  return (
    <>
      <Sky />
      <header>
        {game ? (
          <a className="home" href="/" title="Home">
            <ArrowLeft /> Game Night
          </a>
        ) : (
          <button className="pill" onClick={() => H(true)}>
            <BookOpen />
            How to play
          </button>
        )}
        <div className="row">
          {game && <strong>#{game.code}</strong>}
          <button
            className="icon"
            aria-label={mute ? "Enable sound" : "Mute sound"}
            onClick={() => {
              localStorage.mute = mute ? "no" : "yes";
              M(!mute);
              sound();
            }}
          >
            {mute ? <VolumeX /> : <Volume2 />}
          </button>
          {document.fullscreenEnabled && (
            <button
              className="icon"
              aria-label="Toggle fullscreen"
              onClick={() =>
                full
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
              }
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
        </div>
      </header>
      {game ? (
        game.game === "hub" ? (
          <Hub g={game} act={act} />
        ) : game.game === "explain" ? (
          <Explain g={game} act={act} />
        ) : game.game === "price" ? (
          <MarketGame g={game} act={act} />
        ) : (
          <Room g={game} />
        )
      ) : (
        <main className="landing">
          <Logo />
          <div className="choices">
            <button
              className="big gold"
              disabled={busy || offline}
              onClick={() => {
                sound();
                enter("", true);
              }}
            >
              <Monitor />
              Create game
            </button>
            <button
              className="big purple"
              onClick={() => {
                sound();
                J(true);
              }}
            >
              <Users />
              Join a game
            </button>
          </div>
        </main>
      )}
      {join && !game && (
        <Modal close={() => J(false)}>
          <h2>Join a game</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sound();
              enter(code, false, name.trim());
            }}
          >
            <label>
              Room code
              <input
                autoFocus={!code}
                required
                inputMode="numeric"
                pattern="[0-9]{4}"
                placeholder="0000"
                maxLength={4}
                value={code}
                onChange={(e) => C(e.target.value)}
              />
            </label>
            <label>
              Nickname
              <input
                autoFocus={!!code}
                required
                maxLength={22}
                value={name}
                onChange={(e) => N(e.target.value)}
                placeholder="Your name"
              />
            </label>
            <button className="gold" disabled={busy || offline}>
              Join game
            </button>
          </form>
        </Modal>
      )}
      {help && (
        <Modal close={() => H(false)}>
          <h2>How to play</h2>
          <p>
            <b>Explain Yourself!</b> • Write funny explanations for random
            evidence. Vote on anonymous answers and win bonus points for secret
            tasks.{" "}
          </p>
          <p>
            <b>Price game</b> • Pick a mode on the PC. Guess the price on your
            phone. Closest wins, even over. Add your own purchases before the
            show.
          </p>
          <p>
            <b>Trivia Night • Choose a host.</b> Create a game on the PC.
            Everyone joins on a phone, including the host. Select their name on
            the PC to send them the host controls. The PC becomes the public
            board.
          </p>
          <p>
            <b>2. Join on your phone.</b> Scan the QR code or enter the room
            code and a nickname. The first player chooses a category and value
            aloud.
          </p>
          <p>
            <b>3. Buzz in.</b> The host reads the clue and opens the buzzers.
            Answer aloud within 10 seconds. A right answer earns points and the
            next pick. A miss costs the value and lets others try.
          </p>
          <p>
            <b>4. Play the doubles.</b> Only the chooser wagers and answers. In
            the final, everyone wagers and submits a private answer. Highest
            score wins!
          </p>
        </Modal>
      )}
      {(offline || msg) && (
        <div role="alert">{offline ? "Reconnecting…" : msg}</div>
      )}
    </>
  );
}
function Editor({ g, close }: { g: Game; close: () => void }) {
  const [b, S] = state<Board>(() => structuredClone(g.board)),
    [tab, T] = state(-1),
    [diff, D] = state("Family"),
    [busy, B] = state(false);
  const change = () => S({ ...b });
  const selected = b.categories.map((c) => c.name);
  const c = b.categories[tab];
  return (
    <section className="panel wide">
      <div className="between">
        <h2>Build your board</h2>
        <button className="icon" onClick={close}>
          <X />
        </button>
      </div>
      <div className="row wrap">
        {["Library", ...selected, "Final"].map((n, i) => (
          <button
            className={tab === i - 1 ? "purple" : ""}
            key={i}
            onClick={() => T(i - 1)}
          >
            {n || "Custom"}
          </button>
        ))}
      </div>
      {tab === -1 ? (
        <>
          <div className="between">
            <p>
              Uncheck a category to swap it. Use the tabs above to edit names
              and clues.
            </p>
            <button
              onClick={() =>
                S({
                  categories: structuredClone(
                    [...library].sort(() => Math.random() - 0.5).slice(0, 6),
                  ),
                  final: structuredClone(
                    finals[Math.floor(Math.random() * finals.length)],
                  ),
                })
              }
            >
              <Shuffle />
              Shuffle
            </button>
          </div>
          <div className="library">
            {library.map((x) => (
              <button
                key={x.name}
                className={selected.includes(x.name) ? "selected" : ""}
                onClick={() => {
                  if (selected.includes(x.name))
                    b.categories[selected.indexOf(x.name)] = {
                      name: "",
                      cards: Array.from({ length: 5 }, () => ({
                        q: "",
                        a: "",
                      })),
                    };
                  else {
                    const i = selected.indexOf("");
                    if (i < 0)
                      return error("Deselect a category to make space.");
                    b.categories[i] = structuredClone(x);
                  }
                  change();
                }}
              >
                {selected.includes(x.name) && <Check />}
                {x.name}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <label>
            Category
            <input
              value={c?.name ?? b.final.name}
              onChange={(e) => {
                (c || b.final).name = e.target.value;
                change();
              }}
            />
          </label>
          {(c?.cards || [b.final]).map((k, i) => (
            <div key={i} className="edit">
              <b>{c ? cash(100 * (1 + i)) : "Final"}</b>
              <textarea
                aria-label="Clue"
                placeholder="Clue"
                value={k.q}
                onChange={(e) => {
                  k.q = e.target.value;
                  change();
                }}
              />
              <input
                aria-label="Expected response"
                placeholder="Expected response"
                value={k.a}
                onChange={(e) => {
                  k.a = e.target.value;
                  change();
                }}
              />
            </div>
          ))}
        </>
      )}
      <div className="between wrap">
        <div className="row">
          <select value={diff} onChange={(e) => D(e.target.value)}>
            {["Kids", "Family", "Challenging"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <button
            disabled={busy}
            onClick={() => {
              if (!g.ai)
                return error(
                  "AI generation needs OPENAI_API_KEY on the server. The library works offline.",
                );
              B(true);
              act("generate", { names: selected, difficulty: diff }, (r) => {
                B(false);
                if (r.board) {
                  S(r.board);
                  T(0);
                }
              });
            }}
          >
            <Sparkles />
            {busy ? "Writing clues…" : "Generate board"}
          </button>
        </div>
        <button
          className="gold"
          disabled={busy}
          onClick={() =>
            act("save", b, (r) => {
              if (r.ok) close();
            })
          }
        >
          Save board
        </button>
      </div>
    </section>
  );
}
function Amount({
  max,
  min = 0,
  action,
}: {
  max: number;
  min?: number;
  action: string;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        act(action, Number(new FormData(e.currentTarget).get("amount")));
      }}
    >
      <label>
        Wager • {cash(min)} to {cash(max)}
        <input
          type="number"
          name="amount"
          inputMode="numeric"
          min={min}
          max={max}
          defaultValue={max}
          required
        />
      </label>
      <button className="gold">Lock in wager</button>
    </form>
  );
}
function Timer({ end }: { end: number }) {
  const [now, S] = state(Date.now());
  useEffect(() => {
    const t = setInterval(() => S(Date.now()), 200);
    return () => clearInterval(t);
  }, []);
  return (
    <strong className="timer">
      {Math.max(0, Math.ceil((end - now) / 1000))}s
    </strong>
  );
}
function Room({ g }: { g: Game }) {
  const { phase: p, admin: h, players: ps, index: i } = g;
  const [edit, E] = state(false),
    [scores, S] = state(false),
    [copied, C] = state(false);
  const me = ps.find((x) => x.id === g.me),
    picker = ps.find((x) => x.id === g.picker),
    active = ps.find((x) => x.id === g.active);
  const url = new URL("/?join=" + g.code, location.origin);
  if (g.lan && ["localhost", "127.0.0.1"].includes(url.hostname))
    url.hostname = g.lan;
  const ranked = [...ps].sort((a, b) => b.score - a.score);
  const lobby = p === "lobby",
    results = p === "results";
  const clue = ["read", "respond", "buzz", "reveal"].includes(p);
  if (edit && lobby && h)
    return (
      <main>
        <Editor g={g} close={() => E(false)} />
      </main>
    );
  const displayBoard = !h && !me && p === "board";
  const canBuzz = p === "buzz" && me && !g.missed.includes(me.id);
  return (
    <main className={displayBoard ? "displayBoard" : ""}>
      <div className="between wrap toolbar">
        <b>
          {h
            ? "Host" + (g.presenter ? " • " + g.presenter : "")
            : me
              ? me.name + " • " + cash(me.score)
              : g.presenter
                ? "Host • " +
                  g.presenter +
                  (g.presenterOnline ? "" : " (offline)")
                : "TV display"}
          　/　Round {g.round}
        </b>
        {g.display && (
          <button
            onClick={() => {
              if (
                lobby ||
                results ||
                confirm("Return to the game picker? This ends the board.")
              )
                act("game", "hub");
            }}
          >
            Game picker
          </button>
        )}
        {h && (
          <div className="row">
            <button onClick={() => S(true)}>Edit scores</button>
            <a className="button" href={"/?tv=" + g.code} target="_blank">
              <Monitor />
              TV view
            </a>
          </div>
        )}
      </div>
      {lobby ? (
        <section className="panel lobby">
          <div>
            <small>Room code</small>
            <h1>{g.code}</h1>
            {h && g.presenter ? (
              <>
                <Trophy className="winner" size={54} />
                <h2>You’re the host!</h2>
                <p>
                  Pick the categories, then start the game. Keep your screen
                  private.
                </p>
              </>
            ) : !me ? (
              <>
                <div className="qr">
                  <QRCodeSVG value={url.href} size={160} />
                </div>
                <p>Scan to join on your phone</p>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(url.href);
                      C(true);
                      setTimeout(() => C(false), 2200);
                    } catch {
                      prompt("Join link", url.href);
                    }
                  }}
                >
                  <Copy />
                  {copied ? "Copied!" : "Copy join link"}
                </button>
              </>
            ) : (
              <>
                <Gamepad2 size={74} />
                <h2>You’re in!</h2>
                <p>Waiting for the host to start</p>
              </>
            )}
          </div>
          <div>
            <div className="between">
              <h2>Game lobby</h2>
              <b>
                <Users /> {ps.length}
              </b>
            </div>
            {g.display ? (
              <div className="hostPick">
                <label>
                  Choose a host
                  <select
                    aria-label="Choose a host"
                    value={g.presenter ? "current" : ""}
                    onChange={(e) => act("presenter", e.target.value)}
                  >
                    <option value="">Host on this device</option>
                    {g.presenter && (
                      <option value="current">
                        {g.presenter}
                        {g.presenterOnline ? "" : " (offline)"}
                      </option>
                    )}
                    {ps.map((x) => (
                      <option key={x.id} value={x.id} disabled={!x.online}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </label>
                <p>
                  {g.presenter
                    ? "This PC shows the board. " +
                      g.presenter +
                      " controls the game by phone."
                    : "Have the host join on a phone, then select their name here to use this PC as the board."}
                </p>
              </div>
            ) : null}
            <div className="row wrap">
              {ps.map((x) => (
                <span className="chip" key={x.id}>
                  {x.name}
                  {!x.online && " • offline"}
                </span>
              ))}
              {!ps.length && <p>Waiting for players to join…</p>}
            </div>
            <div className="between">
              <h3>Categories</h3>
              {h && (
                <button onClick={() => E(true)}>
                  <Settings />
                  Customize
                </button>
              )}
            </div>
            <div className="cats">
              {g.names.map((n, j) => (
                <strong key={j}>{n}</strong>
              ))}
            </div>
            {h && (
              <button
                className="gold start"
                disabled={!ps.length}
                onClick={() => act("start")}
              >
                <Play fill="currentColor" />
                Start game
              </button>
            )}
          </div>
        </section>
      ) : p === "board" ? (
        <>
          <div className="between wrap">
            <h2>
              {g.used.length === 30
                ? "Board complete"
                : picker?.name + " chooses"}
            </h2>
            {h && (
              <div className="row">
                <select
                  aria-label="Chooser"
                  value={g.picker}
                  onChange={(e) => act("picker", e.target.value)}
                >
                  {ps.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
                <button
                  className="gold"
                  onClick={() => {
                    if (
                      g.used.length === 30 ||
                      confirm("End this board early and start the final?")
                    )
                      act("final");
                  }}
                >
                  Final round
                </button>
              </div>
            )}
          </div>
          <div className="grid">
            {g.names.map((n, j) => (
              <div key={j}>
                <b>{n}</b>
                {[0, 1, 2, 3, 4].map((k) => {
                  const id = j * 5 + k,
                    used = g.used.includes(id);
                  return (
                    <button
                      key={id}
                      disabled={!h || used}
                      onClick={() => act("pick", id)}
                    >
                      {!used && cash((k + 1) * 100)}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      ) : (
        <section className="panel play">
          {!!g.end && <Timer key={g.stamp} end={g.end} />}
          {p === "bet" && (
            <>
              <h1>Daily Double!</h1>
              <h2>{picker?.name} wagers</h2>
              {h && (
                <Amount
                  action="bet"
                  min={1}
                  max={Math.max(500, picker!.score)}
                />
              )}
            </>
          )}
          {clue && (
            <>
              <small>
                {g.names[Math.floor(i / 5)]} • {g.bet ? "Daily Double • " : ""}
                {cash(g.bet || 100 * (1 + (i % 5)))}
              </small>
              <h2>{g.q}</h2>
              {p === "read" &&
                (h ? (
                  <button className="gold" onClick={() => act("open")}>
                    {g.bet ? "Start timer" : "Open buzzers"}
                  </button>
                ) : (
                  <p>{g.bet ? picker?.name + " answers" : "Get ready…"}</p>
                ))}
              {p === "buzz" && !me && (
                <h3>
                  <Radio /> Buzzers open
                </h3>
              )}
              {me && !g.daily && p !== "reveal" && (
                <button
                  className="buzz"
                  disabled={!canBuzz}
                  onClick={() => act("buzz")}
                >
                  {canBuzz ? "BUZZ!" : active === me ? "You’re up!" : "Locked"}
                </button>
              )}
              {p === "respond" && (
                <>
                  <h3>{active?.name} answers</h3>
                  {h && (
                    <div className="row center">
                      <button
                        className="yes"
                        onClick={() => act("grade", true)}
                      >
                        Correct
                      </button>
                      <button
                        className="no"
                        onClick={() => act("grade", false)}
                      >
                        Incorrect
                      </button>
                    </div>
                  )}
                </>
              )}
              {(p === "reveal" || h) && (
                <p className="answer">
                  {p === "reveal" ? "Answer" : "Host only"} • {g.a}
                </p>
              )}
              {h && p === "reveal" && (
                <button className="gold" onClick={() => act("next")}>
                  Back to board
                </button>
              )}
              {h && ["read", "buzz"].includes(p) && (
                <button onClick={() => act("reveal")}>Reveal & skip</button>
              )}
            </>
          )}
          {["wagers", "answers", "judge"].includes(p) && (
            <>
              <small>Final round • {g.finalName}</small>
              <h2>{p === "wagers" ? "Place your wagers" : g.finalQ}</h2>
              {me &&
                p === "wagers" &&
                (!me.wagered ? (
                  <Amount action="wager" max={Math.max(0, me.score)} />
                ) : (
                  <p>Wager locked • {cash(me.wager!)}</p>
                ))}
              {me &&
                p === "answers" &&
                (!me.submitted ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      act(
                        "submit",
                        new FormData(e.currentTarget).get("answer"),
                      );
                    }}
                  >
                    <input
                      placeholder="Your answer"
                      name="answer"
                      required
                      maxLength={200}
                    />
                    <button className="gold">Submit answer</button>
                  </form>
                ) : (
                  <p>Answer locked</p>
                ))}
              {p === "judge" ? (
                <>
                  <p className="answer">{g.finalA}</p>
                  {ps.map((x) => (
                    <div className="between wrap" key={x.id}>
                      <b>
                        {x.name} • {cash(x.wager!)}
                      </b>
                      {x.answer || "No answer"}
                      {x.judged == null ? (
                        h ? (
                          <div className="row">
                            {[true, false].map((ok) => (
                              <button
                                key={String(ok)}
                                className={ok ? "yes" : "no"}
                                onClick={() => act("judge", { id: x.id, ok })}
                              >
                                {ok ? "Correct" : "Incorrect"}
                              </button>
                            ))}
                          </div>
                        ) : null
                      ) : x.judged ? (
                        "Correct"
                      ) : (
                        "Incorrect"
                      )}
                    </div>
                  ))}
                </>
              ) : (
                h && <button onClick={() => act("advance")}>Close {p}</button>
              )}
            </>
          )}
          {results && (
            <>
              <Trophy className="winner" size={84} />
              <h1>
                {ranked
                  .filter((x) => x.score === ranked[0].score)
                  .map((x) => x.name)
                  .join(" & ")}
              </h1>
              <h2>
                {ranked[1]?.score === ranked[0].score ? "Tie!" : "Wins!"} •{" "}
                {cash(ranked[0].score)}
              </h2>
              {h && (
                <div className="row center wrap">
                  <button className="gold" onClick={() => act("again", true)}>
                    Next round
                  </button>
                  <button onClick={() => act("again", false)}>New game</button>
                </div>
              )}
            </>
          )}
        </section>
      )}
      {!lobby && (
        <div className="standings">
          {ranked.map((x) => (
            <div
              className={active === x || x === me ? "selected" : ""}
              key={x.id}
            >
              {x.name}
              {!x.online ? " ○" : ""}
              <b>{cash(x.score)}</b>
              {((p === "wagers" && x.wagered) ||
                (p === "answers" && x.submitted)) &&
                "✓ Locked"}
            </div>
          ))}
        </div>
      )}
      {scores && h && (
        <Modal close={() => S(false)}>
          <h2>Edit scores</h2>
          {!ps.length && <p>No players yet</p>}
          {ps.map((x) => (
            <form
              key={x.id}
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                act("score", {
                  id: x.id,
                  score: Number(new FormData(e.currentTarget).get("score")),
                });
              }}
            >
              <label>
                {x.name}
                <input
                  type="number"
                  name="score"
                  defaultValue={x.score}
                  required
                />
              </label>
              <button>Save</button>
            </form>
          ))}
        </Modal>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
