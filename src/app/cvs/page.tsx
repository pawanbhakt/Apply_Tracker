"use client";
import { useEffect, useState } from "react";

export default function CvsPage() {
  const [cvs, setCvs] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [cvId, setCvId] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<any>(null);
  const [quota, setQuota] = useState<any>(null);
  const [message, setMessage] = useState("");

  function load() {
    fetch("/api/cvs").then((r) => r.json()).then((d) => { setCvs(d.cvs || []); setQuota(d.tailoring || null); });
  }
  useEffect(load, []);

  async function addCv(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/cvs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, content }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error || "Could not save CV");
    setName(""); setContent(""); load();
  }

  async function tailor(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    const cv = cvs.find((c) => c.id === cvId);
    const res = await fetch("/api/tailor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvText: cv ? cv.content : content, jobDescription: jd }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error || "Could not tailor");
    setResult(data);
    load();
  }

  return (
    <>
      <h1>CV library &amp; tailoring</h1>
      {quota && <p><span className="badge">CV tailoring today: {quota.used} / {quota.limit} (Free 1/day, Pro/Team 7/day)</span></p>}
      <div className="card">
        <h3>Add a CV</h3>
        <form onSubmit={addCv}>
          <label>Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Data Engineer CV" />
          <label>CV text</label>
          <textarea required rows={6} value={content} onChange={(e) => setContent(e.target.value)} />
          <button type="submit">Save CV</button>
        </form>
        {message && <p>{message}</p>}
      </div>
      <div className="card">
        <h3>Your CVs ({cvs.length})</h3>
        {cvs.map((c) => <p key={c.id}><b>{c.name}</b> — {new Date(c.createdAt).toLocaleDateString("en-GB")}</p>)}
        {cvs.length === 0 && <p className="muted">No CVs yet.</p>}
      </div>
      <div className="card">
        <h3>Tailor your CV to a job (PRO feature, Free gets 1/day)</h3>
        <p className="muted">
          Honest by design: it only reorders and reframes what is already in your CV.
          Skills the job asks for that are not in your CV are listed as gaps — never added.
        </p>
        <form onSubmit={tailor}>
          <label>Choose a CV</label>
          <select value={cvId} onChange={(e) => setCvId(e.target.value)}>
            <option value="">— use the CV text above —</option>
            {cvs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label>Job description</label>
          <textarea required rows={6} value={jd} onChange={(e) => setJd(e.target.value)} />
          <button type="submit">Tailor my CV</button>
        </form>
      </div>
      {result && (
        <div className="card">
          <h3>Tailored CV</h3>
          <p>Matched: {result.matched?.map((k: string) => <span key={k} className="badge">{k}</span>)}</p>
          <p>Gaps (not added): {result.gaps?.length ? result.gaps.map((k: string) => <span key={k} className="badge warn">{k}</span>) : "none"}</p>
          <pre>{result.tailored}</pre>
          <button className="secondary" onClick={() => navigator.clipboard.writeText(result.tailored)}>Copy tailored CV</button>
        </div>
      )}
    </>
  );
}
