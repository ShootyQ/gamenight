import { useState, useEffect, type FormEvent } from "react";
import {
  Fingerprint,
  Star,
  Trash2,
  Plus,
  Check,
  Pause,
  Play,
  ArrowRight,
  FolderOpen,
  Gavel,
  Lock,
  Trophy,
} from "lucide-react";
import { Join, Roster } from "./Market";
import type { Game } from "./main";
import { variants, party, rules, ratings, verdicts, words } from "./caseRules";
import type { Saved } from "./caseGame";
import "./case.css";
type Act = (a: string, v?: any, done?: (r: any) => void) => void;
type Props = { g: Game; act: Act };
type Case = NonNullable<Game["investigation"]>;
function Clock({ end }: { end: number }) {
  const [time, S] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => S(Date.now()), 200);
    return () => clearInterval(t);
  }, []);
  return (
    <b className="caseClock">{Math.max(0, Math.ceil((end - time) / 1000))}s</b>
  );
}
function Gallery({ c, act }: { c: Case; act: Act }) {
  const [fav, F] = useState(false);
  return (
    <details className="gallery">
      <summary>Hall of Shame · {c.gallery.length} saved</summary>
      <button onClick={() => F(!fav)}>
        <Star />
        {fav ? "Show all" : "Favorites"}
      </button>
      {c.gallery
        .filter((x) => !fav || x.favorite)
        .map((x) => (
          <div key={x.id} className="note">
            <small>
              {ratings[x.rating]} · {new Date(x.date).toLocaleDateString()}
            </small>
            <p>
              {x.prompt.scene}{" "}
              {x.prompt.cards
                .map((k) => k.name + (k.tag ? " (" + k.tag + ")" : ""))
                .join(" • ")}
            </p>
            <h3>“{x.text}”</h3>
            <div className="between wrap">
              <b>
                {x.author} · {x.votes} votes
              </b>
              <div className="row">
                <button
                  aria-label="Favorite"
                  onClick={() => act("favorite", x.id)}
                >
                  <Star fill={x.favorite ? "gold" : "none"} />
                </button>
                <button
                  aria-label="Delete entry"
                  onClick={() => {
                    if (confirm("Delete this saved answer?"))
                      act("erase", x.id);
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
          </div>
        ))}
      {!c.gallery.length && (
        <p>Winning answers will appear here when saving is on.</p>
      )}
    </details>
  );
}
function Briefing({ g, act }: Props) {
  const c = g.investigation!,
    o = c.opts;
  const [edit, E] = useState(false);
  function update(changes: Partial<typeof o>) {
    act("configure", { ...o, ...changes });
  }
  const [input, I] = useState("");
  return (
    <section className="dossier setupCase">
      <div>
        {!g.me && <Join g={g} />}
        <Roster g={g} />
        {g.me && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act("addObject", input, (r) => {
                if (r.ok) I("");
              });
            }}
          >
            <label>
              Plant a piece of evidence
              <input
                placeholder="A jar of pickled shoelaces"
                required
                maxLength={55}
                value={input}
                onChange={(e) => I(e.target.value)}
              />
            </label>
            <button>
              <Plus />
              Add object
            </button>
          </form>
        )}
        {c.custom.length > 0 && (
          <details open>
            <summary>Custom objects · {c.custom.length}</summary>
            {c.custom.map((x) => (
              <div className="between" key={x.id}>
                {x.name}
                <button
                  aria-label="Remove object"
                  onClick={() => act("removeObject", x.id)}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </details>
        )}
      </div>
      <div>
        <small>Case briefing · 3–12 players</small>
        {g.display ? (
          <>
            <h2>Build your lineup</h2>
            <div className="row wrap">
              <button
                className={!edit && o.rounds.length > 1 ? "inked" : ""}
                onClick={() => {
                  E(false);
                  update({ rounds: party });
                }}
              >
                Party mix
              </button>
              <select
                aria-label="Single mode"
                value={o.rounds.length === 1 && !edit ? o.rounds[0] : ""}
                onChange={(e) => {
                  E(false);
                  update({ rounds: [+e.target.value] });
                }}
              >
                <option value="" disabled>
                  Single mode
                </option>
                {variants.map((v, i) => (
                  <option key={i} value={i}>
                    {v}
                  </option>
                ))}
              </select>
              <button className={edit ? "inked" : ""} onClick={() => E(!edit)}>
                Custom
              </button>
            </div>
            {edit && (
              <div className="row wrap modeButtons">
                {variants.map((v, i) => (
                  <button
                    key={i}
                    disabled={o.rounds.length === 8}
                    onClick={() => update({ rounds: [...o.rounds, i] })}
                  >
                    + {v}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <h2>{g.me ? "You’re on the case!" : "Case lineup"}</h2>
        )}
        <ol>
          {o.rounds.map((i, j) => (
            <li key={j}>
              <b>
                {variants[i]} {j >= 2 ? "×2" : ""}
              </b>{" "}
              — {rules[i]}{" "}
              {edit && o.rounds.length > 1 && (
                <button
                  onClick={() =>
                    update({ rounds: o.rounds.filter((_, k) => j !== k) })
                  }
                  aria-label={"Remove round " + (j + 1)}
                >
                  ×
                </button>
              )}
            </li>
          ))}
          <li>
            <b>Finale ×3</b> — One shared case. Five items.
          </li>
        </ol>
        {g.display ? (
          <>
            <div className="between wrap">
              <select
                aria-label="Humor"
                value={o.rating}
                onChange={(e) => update({ rating: +e.target.value })}
              >
                {ratings.map((v, i) => (
                  <option key={i} value={i}>
                    {v}
                  </option>
                ))}
              </select>
              <label>
                <input
                  type="checkbox"
                  checked={o.save}
                  onChange={() => update({ save: !o.save })}
                />{" "}
                Save winners on PC
              </label>
            </div>
            <button className="caseStart" onClick={() => act("start")}>
              <Play />
              Open the case
            </button>
            <div className="between wrap">
              <button onClick={() => act("game", "hub")}>Game picker</button>
              <span>Phones can add objects</span>
            </div>
            <Gallery c={c} act={act} />
          </>
        ) : (
          <p>
            {ratings[o.rating]} ·{" "}
            {o.save
              ? "Winning answers will be saved on this PC."
              : "Saving is off."}{" "}
            Waiting for the PC…
          </p>
        )}
        <details>
          <summary>How to play</summary>Write two explanations before time runs
          out. Include all the evidence. The funniest answer wins the vote. A
          private task can earn you an extra 200 points. The jury checks
          creative tasks. Each vote earns 100, winning earns 300, and a clean
          sweep of at least two votes adds 500. Survive an interrogation for
          300. Ties keep vote points, and tied finalists each get the win bonus.
          Player-written material is unfiltered.
        </details>
      </div>
    </section>
  );
}
function Evidence({ prompt }: { prompt: Saved["prompt"] }) {
  return (
    <div className="evidence">
      <h3>{prompt.scene}</h3>
      <div className="exhibits">
        {prompt.cards.map((x, i) => (
          <div key={i}>
            <span>{x.icon}</span>
            <div>
              <b>{x.name}</b>
              {x.tag && <em>{x.tag}</em>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function WriteCase({ c, act }: { c: Case; act: Act }) {
  const [draft, D] = useState<Record<string, string>>({});
  const [index, I] = useState(() =>
    Math.max(
      0,
      c.assignments.findIndex((x) => !x.text),
    ),
  );
  const row = c.assignments[index];
  if (!row || c.assignments.every((x) => x.text))
    return <div className="stamp">Filed · Hang tight</div>;
  const text = row.text || draft[row.key] || "";
  function submit(e: FormEvent) {
    e.preventDefault();
    act("write", { key: row.key, text }, (res) => {
      if (res.ok && c.assignments.length > 1) I(1 - index);
    });
  }
  return (
    <div className="writer">
      {c.assignments.length > 1 && (
        <div className="row center">
          {c.assignments.map((x, i) => (
            <button
              key={x.key}
              className={i === index ? "inked" : ""}
              onClick={() => I(i)}
            >
              Case {i + 1}
              {x.text && <Check />}
            </button>
          ))}
        </div>
      )}
      <Evidence prompt={row.prompt} />
      {row.task && (
        <p className="secret">
          <Lock size={15} /> Secret bonus · {row.task}
        </p>
      )}
      <form onSubmit={submit}>
        <label>
          Explain yourself!
          <textarea
            required
            maxLength={200}
            value={text}
            disabled={!!row.text}
            rows={4}
            onChange={(e) => D({ ...draft, [row.key]: e.target.value })}
            placeholder="In my defense…"
          />
        </label>
        <div className="between">
          <span>
            {text.length}/200 • {words(text)}
            {c.mode === 5 ? "/12" : ""} words
          </span>
          <button
            disabled={
              !!row.text || !text.trim() || (c.mode === 5 && words(text) > 12)
            }
          >
            {row.text ? "Locked" : "File answer"}
            <ArrowRight />
          </button>
        </div>
      </form>
    </div>
  );
}
function Hearing({ c, act }: { c: Case; act: Act }) {
  const [votes, V] = useState<number[]>([]),
    [text, T] = useState("");
  const m = c.current!,
    review = c.stage === "review",
    vote = c.stage === "vote",
    follow = c.stage === "follow",
    verdict = c.stage === "verdict";
  function toggle(i: number) {
    if (vote && !c.final) return act("ballot", [i]);
    V(
      votes.includes(i)
        ? votes.filter((x) => x !== i)
        : vote && votes.length >= 2
          ? votes
          : [...votes, i],
    );
  }
  return (
    <>
      <h2>
        {vote
          ? c.final
            ? "Pick up to two favorites"
            : "Who said it best?"
          : review
            ? "Which tasks did they pull off?"
            : follow || verdict
              ? "One more question…"
              : "Case closed"}
      </h2>
      <Evidence prompt={m.prompt} />
      <div className="answerGrid">
        {m.answers.map((x, i) => (
          <div
            className={
              "note " +
              (votes.includes(i) ? "picked" : "") +
              (x.result?.winner ? " winning" : "")
            }
            key={i}
          >
            <small>
              {x.result
                ? x.result.name
                : "Statement " + String.fromCharCode(65 + i)}
              {x.mine ? " · You" : ""}
            </small>
            <h3>{x.text}</h3>
            {x.task && (
              <p>
                {x.task}{" "}
                {x.result &&
                  (x.result.passed ? "✓ +200 before multiplier" : "• Missed")}
              </p>
            )}
            {x.result && (
              <b>
                {x.result.winner ? "★ Winner • " : ""}
                {x.result.votes} votes • +{x.result.points} pts
              </b>
            )}
            {c.canVote && !x.mine && (vote || x.judge) && (
              <button onClick={() => toggle(i)}>
                {votes.includes(i)
                  ? "✓ Selected"
                  : review
                    ? "They did it"
                    : "Vote " + String.fromCharCode(65 + i)}
              </button>
            )}
          </div>
        ))}
      </div>
      {c.canVote && (review || (vote && c.final)) && (
        <button
          className="caseStart"
          disabled={vote && !votes.length}
          onClick={() => act("ballot", votes)}
        >
          {review
            ? votes.length
              ? "Approve selected"
              : "None passed"
            : "Lock in votes"}
        </button>
      )}
      {m.ask && (
        <div className="question">
          <b>{m.ask}</b>
          {m.reply && <h3>{m.reply}</h3>}
          {follow && m.responding && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                act("reply", text);
              }}
            >
              <input
                placeholder="Think fast…"
                autoFocus
                required
                maxLength={200}
                value={text}
                onChange={(e) => T(e.target.value)}
              />
              <button>Respond</button>
            </form>
          )}
          {verdict && c.canVote && (
            <div className="row center wrap">
              {verdicts.map((label, i) => (
                <button key={i} onClick={() => act("ballot", [i])}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {c.stage === "reveal" && (
            <p>{verdicts.map((v, i) => v + " " + m.counts[i]).join(" • ")}</p>
          )}
        </div>
      )}
      {c.voted && <p>Ballot sealed</p>}
    </>
  );
}
export function Explain({ g, act }: Props) {
  const c = g.investigation!,
    s = c.stage;
  const live = !["setup", "results"].includes(s);
  const title =
    s === "write"
      ? "Taking statements"
      : s === "reveal"
        ? "Verdict"
        : s === "review"
          ? "Task review"
          : s === "follow"
            ? "Interrogation"
            : "Jury vote";
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [s, c.index, c.round]);
  return (
    <main className="detective">
      <div className="caseLogo">
        <Fingerprint />
        Explain <em>Yourself!</em>
      </div>
      {s === "setup" ? (
        <Briefing g={g} act={act} />
      ) : (
        <>
          {live && (
            <div className="caseBar between wrap">
              <span>
                {c.final ? "Finale" : "Round " + c.round} · {variants[c.mode]} ×
                {c.factor}{" "}
                {s !== "write" && " • Case " + c.index + "/" + c.count}
              </span>
              {!!g.end && <Clock end={g.end} />}
              {g.display && (
                <div className="row wrap">
                  <button onClick={() => act(c.paused ? "resume" : "pause")}>
                    {c.paused ? <Play /> : <Pause />}
                    {c.paused ? "Resume" : "Pause"}
                  </button>
                  {!c.paused && (
                    <button onClick={() => act("advance")}>
                      {s === "reveal" ? "Next" : "Close phase"}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          s === "write"
                            ? "Skip this whole round?"
                            : "Skip this case?",
                        )
                      )
                        act("skip");
                    }}
                  >
                    Skip
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("End the game now?")) act("finish");
                    }}
                  >
                    Finish
                  </button>
                </div>
              )}
            </div>
          )}
          <section className="dossier playCase">
            {live ? (
              <>
                <small>
                  {c.paused ? "Paused • " : ""}
                  {title} {c.total > 0 && " • " + c.progress + " / " + c.total}
                </small>
                <fieldset disabled={!!c.paused}>
                  {s === "write" ? (
                    c.assignments.length ? (
                      <WriteCase key={c.round} c={c} act={act} />
                    ) : (
                      <div className="waiting">
                        <div className="stamp">Classified</div>
                        <h2>Suspects are writing…</h2>
                        <p>
                          {rules[c.mode]}{" "}
                          {c.final
                            ? "One shared case."
                            : "Two cases per phone."}
                        </p>
                        <progress value={c.progress} max={c.total} />
                      </div>
                    )
                  ) : (
                    <Hearing key={s + c.index} c={c} act={act} />
                  )}
                </fieldset>
              </>
            ) : (
              <>
                <Trophy size={54} />
                <h2>
                  {c.scores
                    .filter((x) => x.score === c.scores[0]?.score)
                    .map((x) => x.name)
                    .join(" & ")}
                </h2>
                <div className="stamp">Best alibi</div>
                {g.display && (
                  <>
                    <div className="row wrap center">
                      <button onClick={() => act("start")}>Replay</button>
                      <button onClick={() => act("caseSetup")}>Setup</button>
                      <button onClick={() => act("game", "hub")}>
                        Game picker
                      </button>
                    </div>
                    <Gallery c={c} act={act} />
                  </>
                )}
              </>
            )}
          </section>
          <div className="standings">
            {c.scores.map((x, i) => (
              <div key={x.id} className={x.id === g.me ? "picked" : ""}>
                {i + 1}. {x.name}
                <b>{x.score.toLocaleString()}</b>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
