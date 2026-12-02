"use client";
import { useEffect, useState } from "react";

export default function JobsPage() {
  const [query, setQuery] = useState("data engineer");
  const [location, setLocation] = useState("");
  const [cvText, setCvText] = useState("");
  const [result, setResult] = useState<any>(null);
  const [cvs, setCvs] = useState<any[]>([]);
  const [selectedCv, setSelectedCv] = useState("");
  const [message, setMessage] = useState("");
  const [assisted, setAssisted] = useState<any>(null);

  useEffect(() => {
    fetch("/api/cvs").then((r) => r.json()).then((d) => setCvs(d.cvs || []));
    fetch("/api/me").then((r) => r.json()).then((d) => setAssisted(d.assisted || null));
  }, []);

  async function search(e?: React.FormEvent) {
    e?.preventDefault();
    setMessage("");
    const cv = cvs.find((c) => c.id === selectedCv);
    const res = await fetch("/api/jobs/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, location, cvText: cv ? cv.content : cvText }),
    });
    setResult(await res.json());
  }

  async function saveJob(job: any) {
    const res = await fetch("/api/jobs/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(job),
    });
    const data = await res.json();
    setMessage(data.error || "Saved.");
  }

  async function assistedApprove(job: any) {
    const res = await fetch("/api/assisted/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job, cvUsed: selectedCv ? cvs.find((c) => c.id === selectedCv)?.name : "" }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error || "Could not log it");
    setMessage("Logged as applied — now open the listing and submit it on the job board yourself. Assisted Apply cannot submit it for you.");
    fetch("/api/me").then((r) => r.json()).then((d) => setAssisted(d.assisted || null));
  }

  return (
    <>
      <h1>Jobs — everywhere, every field</h1>
      <p className="muted">
        Jobs come from Adzuna when connected. There is no LinkedIn API for all jobs,
        so LinkedIn roles are found by searching the web like everyone else.
        Assisted Apply finds matches and gets you one tap away — it never claims
        to submit applications on external boards for you.
      </p>
      {assisted && <p><span className="badge">Assisted Apply today: {assisted.used} / {assisted.limit}</span></p>}
      <div className="card">
        <form onSubmit={search}>
          <label>What role?</label>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Data Engineer, Designer, Nurse…" />
          <label>Location (any country)</label>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="London, Berlin, remote…" />
          <label>Rank by a CV from your library (optional)</label>
          <select value={selectedCv} onChange={(e) => setSelectedCv(e.target.value)}>
            <option value="">— paste CV text below instead —</option>
            {cvs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label>Or paste your CV text for ranking</label>
          <textarea rows={3} value={cvText} onChange={(e) => setCvText(e.target.value)} />
          <button type="submit">Search jobs</button>
        </form>
        {message && <p>{message}</p>}
      </div>

      {result && !result.configured && (
        <div className="card">
          <h3>No job source connected yet</h3>
          <p>
            Set <code>ADZUNA_APP_ID</code> and <code>ADZUNA_APP_KEY</code> (free at
            developer.adzuna.com) in the Render environment to search live listings.
            No listings are shown until a real source is connected — nothing here is invented.
          </p>
        </div>
      )}

      {result?.jobs?.map((j: any, i: number) => (
        <div className="card" key={i}>
          <h3>{j.title}</h3>
          <p>{j.company} · {j.location} · {j.source}{j.salary ? ` · ${j.salary}` : ""}</p>
          <p className="muted">{j.description}</p>
          {j.matchedKeywords?.length > 0 && (
            <p>Matched your CV: {j.matchedKeywords.map((k: string) => <span key={k} className="badge">{k}</span>)}</p>
          )}
          <p>
            <a href={j.url} target="_blank" rel="noreferrer">View listing</a>{" "}
            <button className="secondary" onClick={() => saveJob(j)}>Save</button>{" "}
            <button onClick={() => assistedApprove(j)}>I applied — log it</button>
          </p>
        </div>
      ))}
      {result?.configured && result?.jobs?.length === 0 && <p>No matches found. Try different keywords or location.</p>}
    </>
  );
}
