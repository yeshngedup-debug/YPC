import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useRouter } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useBoard } from "../lib/stores/board";
import { showToast } from "../lib/stores/toast";
import { useUser } from "../lib/stores/session";
import { CATEGORIES, DISTRICTS, DURATIONS, type WorkCategory, type WorkMode } from "../lib/domain/boardModel";
import { Reveal } from "../components/Reveal";
import { ArrowLeft, Check, Plus } from "../components/Icons";

const today = () => new Date().toISOString().slice(0, 10);
const inWeeks = (n: number) =>
  new Date(Date.now() + n * 7 * 86_400_000).toISOString().slice(0, 10);

interface Draft {
  title: string;
  org: string;
  category: WorkCategory;
  blurb: string;
  brief: string;
  deliverables: string;
  skills: string;
  budgetMin: string;
  budgetMax: string;
  duration: string;
  district: string;
  remote: boolean;
  mode: WorkMode;
  teamSize: string;
  dueAt: string;
}

const blank = (): Draft => ({
  title: "",
  org: "",
  category: "website",
  blurb: "",
  brief: "",
  deliverables: "",
  skills: "",
  budgetMin: "",
  budgetMax: "",
  duration: DURATIONS[1],
  district: DISTRICTS[0],
  remote: false,
  mode: "either",
  teamSize: "2 people",
  dueAt: inWeeks(3),
});

export function PostWork() {
  const { postWork } = useBoard();
  const { user } = useUser();
  const { navigate } = useRouter();
  const [d, setD] = useState<Draft>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});
  const fields = useRef<Partial<Record<keyof Draft, HTMLElement | null>>>({});

  const set =
    (k: keyof Draft) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = e.target.value;
      setD((f) => ({ ...f, [k]: value }));
      setErrors((prev) => (prev[k] ? { ...prev, [k]: undefined } : prev));
    };

  // Every field is wired the same way: a ref so submit can send focus to the
  // first thing that failed, aria-invalid, and a describedby that points at the
  // message directly under it.
  const fieldRef =
    (k: keyof Draft) =>
    (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null) => {
      fields.current[k] = el;
    };
  const aria = (k: keyof Draft) =>
    errors[k]
      ? { "aria-invalid": true as const, "aria-describedby": `p-${k}-error` }
      : {};
  const err = (k: keyof Draft) =>
    errors[k] ? (
      <p className="field__error" id={`p-${k}-error`}>
        <span aria-hidden="true">!</span>
        {errors[k]}
      </p>
    ) : null;

  const ORDER: (keyof Draft)[] = ["title", "org", "blurb", "brief", "budgetMin", "budgetMax", "dueAt"];
  const errorCount = Object.values(errors).filter(Boolean).length;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const min = Number(d.budgetMin);
    const max = Number(d.budgetMax);
    const found: Partial<Record<keyof Draft, string>> = {};

    if (d.title.trim().length < 6) found.title = "Give the brief a title. Six characters or more.";
    if (d.org.trim().length < 2) found.org = "Who is posting this? Put the business or your name.";
    if (d.blurb.trim().length < 20)
      found.blurb = "One clear sentence about the work, at least twenty characters.";
    if (d.brief.trim().length < 40)
      found.brief = "The brief needs a little more detail. A paragraph is enough.";
    if (!Number.isFinite(min) || min <= 0)
      found.budgetMin = "Set a real budget in Ngultrum, above zero.";
    if (!Number.isFinite(max) || max <= 0)
      found.budgetMax = "Set a real budget in Ngultrum, above zero.";
    if (!found.budgetMin && !found.budgetMax && max < min)
      found.budgetMax = "The top of the range is below the bottom. Swap them.";
    if (!d.dueAt || new Date(d.dueAt).getTime() < Date.now())
      found.dueAt = "Pick a closing date in the future.";

    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      fields.current[first]?.focus();
      return;
    }
    const split = (s: string) =>
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

    const work = postWork(
      {
        title: d.title,
        category: d.category,
        org: d.org,
        blurb: d.blurb,
        brief: d.brief,
        deliverables: d.deliverables
          .split("\n")
          .map((x) => x.replace(/^[-•]\s*/, "").trim())
          .filter(Boolean),
        skills: split(d.skills),
        budgetMin: min,
        budgetMax: max,
        duration: d.duration,
        district: d.district,
        remote: d.remote,
        mode: d.mode,
        teamSize: d.mode === "solo" ? undefined : d.teamSize,
        dueAt: new Date(`${d.dueAt}T18:00:00`).toISOString(),
      },
      user.name,
    );

    showToast("Brief posted. It is on the board and open to the network.");
    navigate(`/works/${work.id}`);
  };

  // App renders MemberGate for signed-out visitors on this route; this is only
  // a type guard so the rest of the page can rely on `user`.
  if (!user) return null;

  return (
    <>
      <section className="page-head" style={headImg(IMG.postWork)}>
        <span className="page-head__ghost" aria-hidden="true">
          Post
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / <Link to="/works">Work board</Link> / Post a brief
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> Free to post · no commission · {user.name}
          </p>
          <h1 className="page-head__title display">
            Put the work
            <br />
            <span className="flare">on the board.</span>
          </h1>
          <p className="page-head__lead">
            A brief with a deliverable, a deadline and a real range gets taken. Vague ones sit. Write it the
            way you would explain it to one person across a table.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell post-layout">
          <Reveal className="form-card">
            <form onSubmit={submit} noValidate>
              <div style={{ marginBottom: 22 }}>
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> The brief
                </p>
                <h2 className="display d-3" style={{ marginTop: 8 }}>
                  What needs doing
                </h2>
              </div>

              <div className="form-grid">
                <div className="field span-2">
                  <label className="field__label" htmlFor="p-title">
                    Title
                  </label>
                  <input
                    id="p-title"
                    ref={fieldRef("title")}
                    className="input"
                    value={d.title}
                    onChange={set("title")}
                    placeholder="Website for a farm-to-table café"
                    required
                    {...aria("title")}
                  />
                  {err("title")}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-org">
                    Posted by
                  </label>
                  <input
                    id="p-org"
                    ref={fieldRef("org")}
                    className="input"
                    value={d.org}
                    onChange={set("org")}
                    placeholder="Business, project or your name"
                    required
                    {...aria("org")}
                  />
                  {err("org")}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-cat">
                    Category
                  </label>
                  <select id="p-cat" className="input" value={d.category} onChange={set("category")}>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="p-blurb">
                    One-line summary
                  </label>
                  <input
                    id="p-blurb"
                    ref={fieldRef("blurb")}
                    className="input"
                    value={d.blurb}
                    onChange={set("blurb")}
                    placeholder="Five pages, a booking form, warm not corporate."
                    required
                    {...aria("blurb")}
                  />
                  {err("blurb")}
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="p-brief">
                    The brief
                  </label>
                  <textarea
                    id="p-brief"
                    ref={fieldRef("brief")}
                    className="input"
                    style={{ minHeight: 150 }}
                    value={d.brief}
                    onChange={set("brief")}
                    placeholder="What exists now, what is missing, and what good looks like. Leave a blank line between paragraphs."
                    required
                    {...aria("brief")}
                  />
                  {err("brief")}
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="p-deliv">
                    Deliverables (optional)
                  </label>
                  <textarea
                    id="p-deliv"
                    className="input"
                    value={d.deliverables}
                    onChange={set("deliverables")}
                    placeholder="One per line: what gets handed over at the end."
                  />
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="p-skills">
                    Skills, comma separated
                  </label>
                  <input
                    id="p-skills"
                    className="input"
                    value={d.skills}
                    onChange={set("skills")}
                    placeholder="React, Responsive design, Copy polish"
                  />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-min">
                    Budget from (Nu)
                  </label>
                  <input
                    id="p-min"
                    ref={fieldRef("budgetMin")}
                    className="input"
                    type="number"
                    min={1}
                    value={d.budgetMin}
                    onChange={set("budgetMin")}
                    placeholder="45000"
                    required
                    {...aria("budgetMin")}
                  />
                  {err("budgetMin")}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-max">
                    Budget to (Nu)
                  </label>
                  <input
                    id="p-max"
                    ref={fieldRef("budgetMax")}
                    className="input"
                    type="number"
                    min={1}
                    value={d.budgetMax}
                    onChange={set("budgetMax")}
                    placeholder="60000"
                    required
                    {...aria("budgetMax")}
                  />
                  {err("budgetMax")}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-duration">
                    Timeline
                  </label>
                  <select id="p-duration" className="input" value={d.duration} onChange={set("duration")}>
                    {DURATIONS.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-due">
                    Closes
                  </label>
                  <input
                    id="p-due"
                    ref={fieldRef("dueAt")}
                    className="input"
                    type="date"
                    min={today()}
                    value={d.dueAt}
                    onChange={set("dueAt")}
                    required
                    {...aria("dueAt")}
                  />
                  {err("dueAt")}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-district">
                    District
                  </label>
                  <select id="p-district" className="input" value={d.district} onChange={set("district")}>
                    {DISTRICTS.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="p-mode">
                    Who should take it
                  </label>
                  <select id="p-mode" className="input" value={d.mode} onChange={set("mode")}>
                    <option value="either">Solo or a team</option>
                    <option value="solo">One person</option>
                    <option value="team">Needs a team</option>
                  </select>
                </div>

                {d.mode !== "solo" && (
                  <div className="field">
                    <label className="field__label" htmlFor="p-team">
                      Team size
                    </label>
                    <input
                      id="p-team"
                      className="input"
                      value={d.teamSize}
                      onChange={set("teamSize")}
                      placeholder="2–3 people"
                    />
                  </div>
                )}

                <label className="check-row span-2">
                  <input
                    type="checkbox"
                    checked={d.remote}
                    onChange={(e) => setD((f) => ({ ...f, remote: e.target.checked }))}
                  />
                  <span>Can be done remotely</span>
                </label>
              </div>

              {errorCount > 0 && (
                <p role="alert" className="form-error">
                  {errorCount === 1
                    ? "One field needs attention before this can post."
                    : `${errorCount} fields need attention before this can post.`}
                </p>
              )}

              <button type="submit" className="btn btn--flare btn--lg btn--block" style={{ marginTop: 20 }}>
                Post the brief · free <Plus size={14} />
              </button>
              <p className="form-note">
                Posted as {user.name}. The brief is stored in your browser in this demo, and payment terms
                are agreed directly between you and whoever takes it.
              </p>
            </form>
          </Reveal>

          <aside className="rail">
            <Reveal className="panel">
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> What gets taken
              </p>
              <ul className="bullet-list">
                <li>
                  <Check size={14} />
                  <span>A named deliverable: a site, a deck, a set of prints.</span>
                </li>
                <li>
                  <Check size={14} />
                  <span>A real range in Ngultrum, not "negotiable".</span>
                </li>
                <li>
                  <Check size={14} />
                  <span>A date the work has to be done, not just posted.</span>
                </li>
                <li>
                  <Check size={14} />
                  <span>Who you are and how to reach you.</span>
                </li>
              </ul>
            </Reveal>

            <Reveal className="panel" delay={1}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> Small print
              </p>
              <p className="body-sm">
                YPC does not take a commission, hold the money or arbitrate the work. The board exists to put
                the two of you in the same room. Agree the scope in writing before anyone starts.
              </p>
            </Reveal>

            <Link to="/works" className="link-arrow">
              <ArrowLeft size={12} /> Back to the board
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
