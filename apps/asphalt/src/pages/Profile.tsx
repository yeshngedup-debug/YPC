import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useMembers, type Member } from "../lib/stores/members";
import { useUser } from "../lib/stores/session";
import { showToast } from "../lib/stores/toast";
import {
  fileToCv,
  fileToPhoto,
  hasCv,
  kb,
  screeningReady,
  shortDate,
  type Certificate,
  type CvDoc,
} from "../lib/domain/profile";
import { splitSkills } from "../lib/utils/splitList";
import { uid } from "../lib/utils/uid";
import { DISTRICTS } from "../lib/domain/boardModel";
import { Avatar } from "../components/Avatar";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { Reveal } from "../components/Reveal";
import { Check, Close, FileText, Plus, ShieldCheck } from "../components/Icons";

type ProfilePatch = Partial<Omit<Member, "email" | "joinedAt">>;

const EMPTY_CERT = { title: "", issuer: "", year: "", link: "" };

const cvNameFromLink = (link: string) => {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return "Linked CV";
  }
};

export function Profile() {
  const { user } = useUser();
  const { find, upsert, update } = useMembers();
  const member = user ? find(user.email) : null;

  const [photo, setPhoto] = useState(member?.photo ?? "");
  const [cvFile, setCvFile] = useState<CvDoc | undefined>(member?.cv?.data ? member.cv : undefined);
  const [cvLink, setCvLink] = useState(member?.cv?.link ?? "");
  const [cvMode, setCvMode] = useState<"file" | "link">(
    member?.cv?.link && !member.cv.data ? "link" : "file",
  );
  const [certs, setCerts] = useState<Certificate[]>(member?.certificates ?? []);
  const [draft, setDraft] = useState(EMPTY_CERT);
  const [form, setForm] = useState({
    headline: member?.headline ?? "",
    district: member?.district ?? "",
    skills: (member?.skills ?? []).join(", "),
    rate: member?.rate ?? "",
    availability: member?.availability ?? "",
    note: member?.note ?? "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // A signed-in user can exist without a registry row if the browser dropped
  // one localStorage key. Recreate the row so saving always has somewhere to go.
  useEffect(() => {
    if (user && !find(user.email)) upsert({ name: user.name, email: user.email });
  }, [user, find, upsert]);

  if (!user) return null;

  const resolvedCv: CvDoc | undefined =
    cvMode === "file" && cvFile
      ? cvFile
      : cvMode === "link" && cvLink.trim()
        ? {
            name: cvNameFromLink(cvLink.trim()),
            link: cvLink.trim(),
            at: member?.cv?.at ?? new Date().toISOString(),
          }
        : undefined;

  const ready = screeningReady({ photo, cv: resolvedCv });
  const verified = Boolean(member?.verified);

  const patch = (): ProfilePatch => ({
    photo: photo || undefined,
    cv: resolvedCv,
    certificates: certs,
    headline: form.headline.trim() || undefined,
    district: form.district.trim() || undefined,
    skills: splitSkills(form.skills),
    rate: form.rate.trim() || undefined,
    availability: form.availability.trim() || undefined,
    note: form.note.trim() || undefined,
  });

  const set =
    (k: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const pickPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setBusy(true);
      setPhoto(await fileToPhoto(file));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That image could not be read.");
    } finally {
      setBusy(false);
    }
  };

  const pickCv = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setBusy(true);
      setCvFile(await fileToCv(file));
      setCvLink("");
      setCvMode("file");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That file could not be read.");
    } finally {
      setBusy(false);
    }
  };

  const addCert = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) {
      setError("Give the certificate a title before adding it.");
      return;
    }
    setCerts((list) => [
      ...list,
      {
        id: uid("cert"),
        title: draft.title.trim(),
        issuer: draft.issuer.trim() || undefined,
        year: draft.year.trim() || undefined,
        link: draft.link.trim() || undefined,
      },
    ]);
    setDraft(EMPTY_CERT);
    setError("");
  };

  const save = () => {
    const ok = update(user.email, patch());
    if (!ok) {
      setError(
        "Your browser would not store that. Remove the CV file and use a link instead, then save again.",
      );
      return false;
    }
    showToast("Profile saved.");
    setError("");
    return true;
  };

  const submitScreening = () => {
    if (!photo) {
      setError("Add a profile image first. Screening checks that the person and the CV match.");
      return;
    }
    if (!resolvedCv || !hasCv(resolvedCv)) {
      setError("Add a CV, or a link to one, before asking to be screened.");
      return;
    }
    const ok = update(user.email, {
      ...patch(),
      verified: true,
      verifiedAt: new Date().toISOString(),
    });
    if (!ok) {
      setError("Your browser would not store that. Use a CV link instead of a file, then try again.");
      return;
    }
    setError("");
    showToast("Screening passed. Your badge is on. Nothing changed about what you can do.");
  };

  return (
    <>
      <section className="page-head page-head--compact" style={headImg(IMG.me)}>
        <span className="page-head__ghost" aria-hidden="true">
          You
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / <Link to="/me">My board</Link> / Profile
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> Profile · <span className="no-caps">{user.email}</span>
          </p>
          <h1 className="page-head__title display">
            Your face,
            <br />
            <span className="flare">your papers.</span>
          </h1>
          <p className="page-head__lead">
            A photo and a CV are what a poster reads before choosing. Certificates are optional. Screening
            adds a badge. It never takes a feature away.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell with-rail">
          <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
            {/* ------------------------------------------------------ photo */}
            <Reveal className="profile-card">
              <div className="profile-card__head">
                <div>
                  <p className="h3-label">Profile image</p>
                  <h2 className="h2-small" style={{ marginTop: 4 }}>
                    A face on the name
                  </h2>
                </div>
                <VerifiedBadge verified={verified} />
              </div>

              <div className="photo-row">
                <Avatar name={user.name} photo={photo} size="xl" />
                <div className="photo-row__body">
                  <p className="body-sm">
                    A square-ish photo works best. It is resized to 480 px and kept in this browser. Nothing
                    is uploaded to a server.
                  </p>
                  <div className="photo-row__actions">
                    <label className="btn btn--ghost btn--sm file-pick">
                      {photo ? "Replace photo" : "Upload photo"}
                      <input type="file" accept="image/*" hidden onChange={pickPhoto} />
                    </label>
                    {photo && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setPhoto("")}
                      >
                        Remove
                      </button>
                    )}
                    {busy && <span className="mono-sm">Reading file…</span>}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* --------------------------------------------------------- CV */}
            <Reveal className="profile-card">
              <div className="profile-card__head">
                <div>
                  <p className="h3-label">CV</p>
                  <h2 className="h2-small" style={{ marginTop: 4 }}>
                    Where the work is written down
                  </h2>
                </div>
                {hasCv(resolvedCv) && <span className="tag tag--volt">CV on file</span>}
              </div>

              <div className="seg" role="group" aria-label="How to add your CV">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={cvMode === "file"}
                  onClick={() => setCvMode("file")}
                >
                  Upload a file
                </button>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={cvMode === "link"}
                  onClick={() => setCvMode("link")}
                >
                  Paste a link
                </button>
              </div>

              {cvMode === "file" ? (
                <div className="cv-row">
                  <span className="cv-row__icon">
                    <FileText size={18} />
                  </span>
                  <div className="cv-row__body">
                    {cvFile ? (
                      <>
                        <b>{cvFile.name}</b>
                        <small>PDF or DOC · {kb(cvFile.size)}</small>
                      </>
                    ) : (
                      <>
                        <b>No file chosen</b>
                        <small>PDF, DOC or DOCX · under 1.5 MB</small>
                      </>
                    )}
                  </div>
                  <div className="cv-row__actions">
                    {cvFile?.data && (
                      <a
                        className="btn btn--ghost btn--sm"
                        href={cvFile.data}
                        download={cvFile.name}
                      >
                        Download
                      </a>
                    )}
                    <label className="btn btn--ghost btn--sm file-pick">
                      {cvFile ? "Replace" : "Choose file"}
                      <input type="file" accept=".pdf,.doc,.docx" hidden onChange={pickCv} />
                    </label>
                    {cvFile && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setCvFile(undefined)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="field">
                  <label className="field__label" htmlFor="p-cv-link">
                    CV link
                  </label>
                  <input
                    id="p-cv-link"
                    className="input"
                    value={cvLink}
                    onChange={(e) => setCvLink(e.target.value)}
                    placeholder="https://drive.google.com/… or your site/cv.pdf"
                    inputMode="url"
                  />
                  <p className="form-note">
                    Best for big files. The link is what the poster opens; nothing is copied into this
                    browser.
                  </p>
                </div>
              )}
            </Reveal>

            {/* ------------------------------------------------ certificates */}
            <Reveal className="profile-card">
              <div className="profile-card__head">
                <div>
                  <p className="h3-label">Certificates · optional</p>
                  <h2 className="h2-small" style={{ marginTop: 4 }}>
                    Proof you can point at
                  </h2>
                </div>
                <span className="tag tag--ghost">
                  {certs.length} added
                </span>
              </div>

              {certs.length > 0 && (
                <ul className="cert-list">
                  {certs.map((c) => (
                    <li className="cert-row" key={c.id}>
                      <span className="cert-row__icon">
                        <ShieldCheck size={15} />
                      </span>
                      <div className="cert-row__body">
                        <b>{c.title}</b>
                        <small>
                          {[c.issuer, c.year].filter(Boolean).join(" · ") || "No issuer given"}
                        </small>
                        {c.link && (
                          <a className="link-underline" href={c.link} target="_blank" rel="noreferrer">
                            Open certificate
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${c.title}`}
                        onClick={() => setCerts((list) => list.filter((x) => x.id !== c.id))}
                      >
                        <Close size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form className="cert-form" onSubmit={addCert}>
                <div className="form-grid">
                  <div className="field">
                    <label className="field__label" htmlFor="c-title">
                      Certificate
                    </label>
                    <input
                      id="c-title"
                      className="input"
                      value={draft.title}
                      onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                      placeholder="Google UX Design"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="c-issuer">
                      Issued by
                    </label>
                    <input
                      id="c-issuer"
                      className="input"
                      value={draft.issuer}
                      onChange={(e) => setDraft((d) => ({ ...d, issuer: e.target.value }))}
                      placeholder="Coursera"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="c-year">
                      Year
                    </label>
                    <input
                      id="c-year"
                      className="input"
                      value={draft.year}
                      onChange={(e) => setDraft((d) => ({ ...d, year: e.target.value }))}
                      placeholder="2024"
                      inputMode="numeric"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="c-link">
                      Link · optional
                    </label>
                    <input
                      id="c-link"
                      className="input"
                      value={draft.link}
                      onChange={(e) => setDraft((d) => ({ ...d, link: e.target.value }))}
                      placeholder="https://…"
                      inputMode="url"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn--ghost btn--sm">
                  <Plus size={14} /> Add certificate
                </button>
              </form>
            </Reveal>

            {/* ------------------------------------------------------- about */}
            <Reveal className="profile-card">
              <div className="profile-card__head">
                <div>
                  <p className="h3-label">About you</p>
                  <h2 className="h2-small" style={{ marginTop: 4 }}>
                    What the People page shows
                  </h2>
                </div>
              </div>

              <div className="form-grid">
                <div className="field span-2">
                  <label className="field__label" htmlFor="p-headline">
                    What you do
                  </label>
                  <input
                    id="p-headline"
                    className="input"
                    value={form.headline}
                    onChange={set("headline")}
                    placeholder="Product designer"
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="p-district">
                    District
                  </label>
                  <select id="p-district" className="input" value={form.district} onChange={set("district")}>
                    <option value="">Prefer not to say</option>
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="p-availability">
                    Availability
                  </label>
                  <input
                    id="p-availability"
                    className="input"
                    value={form.availability}
                    onChange={set("availability")}
                    placeholder="Open now · 2 days a week"
                  />
                </div>
                <div className="field span-2">
                  <label className="field__label" htmlFor="p-skills">
                    Skills · comma separated
                  </label>
                  <input
                    id="p-skills"
                    className="input"
                    value={form.skills}
                    onChange={set("skills")}
                    placeholder="Product design, Figma, Design systems"
                  />
                  <p className="form-note">
                    These are matched against every open brief. Up to eight, plain words.
                  </p>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="p-rate">
                    Rate
                  </label>
                  <input
                    id="p-rate"
                    className="input"
                    value={form.rate}
                    onChange={set("rate")}
                    placeholder="Nu 4,000 / day"
                  />
                </div>
                <div className="field span-2">
                  <label className="field__label" htmlFor="p-note">
                    One line about how you work
                  </label>
                  <textarea
                    id="p-note"
                    className="input"
                    value={form.note}
                    onChange={set("note")}
                    placeholder="Turns a WhatsApp thread into screens people can use…"
                  />
                </div>
              </div>

              {error && (
                <p className="apply-error" role="alert" style={{ marginTop: 16 }}>
                  {error}
                </p>
              )}

              <div className="profile-save">
                <button type="button" className="btn btn--flare" onClick={save}>
                  Save profile
                </button>
                <Link to="/me" className="btn btn--ghost">
                  Back to my board
                </Link>
                <span className="mono-sm">Stored in this browser only</span>
              </div>
            </Reveal>
          </div>

          <aside className="rail">
            {/* ------------------------------------------------- screening */}
            <Reveal className="rail-card">
              <p className="mono-sm" style={{ marginBottom: 10 }}>
                Screening
              </p>
              <div className="screening-status">
                <VerifiedBadge verified={verified} />
                <p className="body-sm">
                  {verified ? (
                    <>
                      Cleared on <b>{shortDate(member?.verifiedAt) || "file"}</b>. The badge shows on your
                      profile, applications and crew rows.
                    </>
                  ) : (
                    <>
                      Not screened yet. Add a photo and a CV, then send it in. Screening checks that the person
                      and the papers match.
                    </>
                  )}
                </p>
              </div>

              <ul className="check-list">
                <li className={photo ? "is-done" : ""}>
                  {photo ? <Check size={13} /> : <Close size={13} />} Profile image
                </li>
                <li className={hasCv(resolvedCv) ? "is-done" : ""}>
                  {hasCv(resolvedCv) ? <Check size={13} /> : <Close size={13} />} CV on file
                </li>
                <li className={certs.length ? "is-done" : ""}>
                  {certs.length ? <Check size={13} /> : <Close size={13} />} Certificates · optional
                </li>
              </ul>

              {verified ? (
                <p className="mono-sm">
                  Verification is a badge, not a gate. Every brief, crew and application stays open to
                  everyone.
                </p>
              ) : (
                <button
                  type="button"
                  className="btn btn--ghost btn--block btn--sm"
                  onClick={submitScreening}
                  disabled={!ready}
                  title={ready ? "Send your profile for screening" : "Photo and CV are needed first"}
                >
                  <ShieldCheck size={14} /> Submit for screening
                </button>
              )}

              {!verified && (
                <p className="mono-sm">
                  Unverified members can post, apply and join crews exactly the same. The badge never removes
                  a feature.
                </p>
              )}
            </Reveal>

            {/* --------------------------------------------------- preview */}
            <Reveal className="rail-card">
              <p className="mono-sm" style={{ marginBottom: 12 }}>
                On the People page
              </p>
              <div className="profile-preview">
                <Avatar name={user.name} photo={photo} size="lg" />
                <div>
                  <b>
                    {user.name} <VerifiedBadge verified={verified} compact />
                  </b>
                  <small>{form.headline.trim() || "What you do"}</small>
                </div>
              </div>
              <dl className="rail-card__facts">
                <div>
                  <dt>District</dt>
                  <dd>{form.district || "Not set"}</dd>
                </div>
                <div>
                  <dt>Availability</dt>
                  <dd>{form.availability || "Not set"}</dd>
                </div>
                <div>
                  <dt>Rate</dt>
                  <dd>{form.rate || "On request"}</dd>
                </div>
                <div>
                  <dt>Skills</dt>
                  <dd>{splitSkills(form.skills).length || 0}</dd>
                </div>
              </dl>
              <Link to="/talent" className="link-arrow">
                See the directory <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>
          </aside>
        </div>
      </section>
    </>
  );
}
