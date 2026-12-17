import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useRouter } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useBoard } from "../lib/stores/board";
import { showToast } from "../lib/stores/toast";
import { useUser } from "../lib/stores/session";
import { DISTRICTS, type CrewKind } from "../lib/domain/boardModel";
import { Reveal } from "../components/Reveal";
import { ArrowLeft, ArrowRight, Check, Plus } from "../components/Icons";

interface Draft {
  name: string;
  kind: CrewKind;
  tagline: string;
  idea: string;
  district: string;
  offer: string;
  needs: string;
  seats: string;
}

const blank: Draft = {
  name: "",
  kind: "crew",
  tagline: "",
  idea: "",
  district: DISTRICTS[0],
  offer: "",
  needs: "",
  seats: "2",
};

export function CreateCrew() {
  const { createCrew } = useBoard();
  const { user } = useUser();
  const { navigate, query } = useRouter();
  const [d, setD] = useState<Draft>(blank);
  const [error, setError] = useState("");

  useEffect(() => {
    const k = query.get("kind");
    if (k === "startup" || k === "crew") setD((f) => ({ ...f, kind: k }));
  }, [query]);

  const set =
    (k: keyof Draft) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setD((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const seats = Number(d.seats);

    if (d.name.trim().length < 3) return setError("Give it a name. Three characters or more.");
    if (d.tagline.trim().length < 20) return setError("One line that says what the crew actually does.");
    if (d.idea.trim().length < 40)
      return setError("More on the idea. What is the work, and why now?");
    if (!Number.isFinite(seats) || seats < 1 || seats > 12)
      return setError("Open between one and twelve seats.");

    setError("");
    const split = (s: string) =>
      s
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

    const crew = createCrew(
      {
        name: d.name,
        kind: d.kind,
        tagline: d.tagline,
        idea: d.idea,
        district: d.district,
        offer: split(d.offer),
        needs: split(d.needs),
        seats,
      },
      user.name,
    );

    showToast("Crew started. Invite the missing skill from the crew page.");
    navigate(`/crews/${crew.id}`);
  };

  if (!user) {
    return (
      <section
        className="page-head"
        style={{ ...headImg(IMG.createCrew), minHeight: "60vh", display: "grid", alignItems: "center" }}
      >
        <span className="page-head__ghost" aria-hidden="true">
          Crew
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/crews">Crews</Link> / Start one
          </p>
          <h1 className="page-head__title display">
            Start with
            <br />
            <span className="flare">a name.</span>
          </h1>
          <p className="page-head__lead">
            A crew needs a lead, and a lead needs a profile. Create yours, then start the crew and invite the
            skill you are missing.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
            <Link to="/signup" className="btn btn--flare">
              Create a profile <ArrowRight size={14} />
            </Link>
            <Link to="/crews" className="btn btn--ghost">
              Browse crews
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isStartup = d.kind === "startup";

  return (
    <>
      <section className="page-head" style={headImg(IMG.createCrew)}>
        <span className="page-head__ghost" aria-hidden="true">
          {isStartup ? "Startup" : "Crew"}
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / <Link to="/crews">Crews</Link> / Start one
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> Led by {user.name} · {d.district}
          </p>
          <h1 className="page-head__title display">
            {isStartup ? "Post the bet." : "Form the crew."}
            <br />
            <span className="flare">Recruit the gap.</span>
          </h1>
          <p className="page-head__lead">
            Say what you bring, what is missing and how the split works. The people who join are the ones who
            read the second paragraph, not the first.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell post-layout">
          <Reveal className="form-card">
            <form onSubmit={submit} noValidate>
              <div style={{ marginBottom: 22 }}>
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> {isStartup ? "Startup crew" : "Working crew"}
                </p>
                <h2 className="display d-3" style={{ marginTop: 8 }}>
                  Who you are
                </h2>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label className="field__label" htmlFor="c-name">
                    Name
                  </label>
                  <input
                    id="c-name"
                    className="input"
                    value={d.name}
                    onChange={set("name")}
                    placeholder={isStartup ? "Kewa" : "Norzin Studio"}
                  />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="c-kind">
                    Kind
                  </label>
                  <select id="c-kind" className="input" value={d.kind} onChange={set("kind")}>
                    <option value="crew">Crew · takes briefs together</option>
                    <option value="startup">Startup · building an idea</option>
                  </select>
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="c-tag">
                    One-line tagline
                  </label>
                  <input
                    id="c-tag"
                    className="input"
                    value={d.tagline}
                    onChange={set("tagline")}
                    placeholder="Four builders who take web briefs together and split the invoice."
                  />
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="c-idea">
                    {isStartup ? "The idea and the ask" : "How the crew works"}
                  </label>
                  <textarea
                    id="c-idea"
                    className="input"
                    style={{ minHeight: 160 }}
                    value={d.idea}
                    onChange={set("idea")}
                    placeholder={
                      isStartup
                        ? "The problem, what exists today, who is already on board, and what a co-founder gets."
                        : "What work you take, how you split it, and what you will not do."
                    }
                  />
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="c-district">
                    District
                  </label>
                  <select id="c-district" className="input" value={d.district} onChange={set("district")}>
                    {DISTRICTS.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="c-seats">
                    Open seats
                  </label>
                  <input
                    id="c-seats"
                    className="input"
                    type="number"
                    min={1}
                    max={12}
                    value={d.seats}
                    onChange={set("seats")}
                  />
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="c-offer">
                    What you already have, comma separated
                  </label>
                  <input
                    id="c-offer"
                    className="input"
                    value={d.offer}
                    onChange={set("offer")}
                    placeholder="Full-stack, Product design, Copy"
                  />
                </div>

                <div className="field span-2">
                  <label className="field__label" htmlFor="c-needs">
                    What you need, comma separated
                  </label>
                  <input
                    id="c-needs"
                    className="input"
                    value={d.needs}
                    onChange={set("needs")}
                    placeholder="Mobile developer, Operations"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}

              <button type="submit" className="btn btn--flare btn--lg btn--block" style={{ marginTop: 20 }}>
                {isStartup ? "Post the startup" : "Start the crew"} <Plus size={14} />
              </button>
              <p className="form-note">
                You will be listed as the lead. Everything here stays in your browser in this demo; invites
                are a record on the page, not an email.
              </p>
            </form>
          </Reveal>

          <aside className="rail">
            <Reveal className="panel">
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> Crews that last
              </p>
              <ul className="bullet-list">
                <li>
                  <Check size={14} />
                  <span>Name the lead and the split before the first invoice.</span>
                </li>
                <li>
                  <Check size={14} />
                  <span>One person talks to the client; everyone knows who.</span>
                </li>
                <li>
                  <Check size={14} />
                  <span>Small and specific beats big and vague.</span>
                </li>
              </ul>
            </Reveal>

            <Reveal className="panel" delay={1}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> For startups
              </p>
              <p className="body-sm">
                Say what a co-founder actually gets: equity, a stipend, a share of pilot revenue. "Passion"
                is not a currency. A named pilot and a customer are.
              </p>
            </Reveal>

            <Link to="/crews" className="link-arrow">
              <ArrowLeft size={12} /> All crews
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
