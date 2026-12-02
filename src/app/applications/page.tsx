"use client";
import { useEffect, useState } from "react";

const STATUSES = ["APPLIED", "SHORTLISTED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED"];

export default function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [cvs, setCvs] = useState<any[]>([]);
  const [form, setForm] = useState({ company: "", role: "", board: "LinkedIn", location: "", status: "APPLIED", cvUsed: "", jobUrl: "", notes: "" });
  const [error, setError] = useState("");

  function load() {
    fetch("/api/applications").then((r) => r.json()).then((d) => setApps(d.applications || []));
    fetch("/api/cvs").then((r) => r.json()).then((d) => setCvs(d.cvs || []));
  }
  useEffect(load, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not save");
    setForm({ company: "", role: "", board: "LinkedIn", location: "", status: "APPLIED", cvUsed: "", jobUrl: "", notes: "" });
    load();
  }

  async function setStatus(id: string, status: string) {
    await fetch("/api/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  return (
    <>
      <h1>Applications</h1>
      <div className="card">
        <h3>Log an application</h3>
        <p className="muted">v1 is manual logging — Gmail auto-sync is not part of v1 (it needs Google verification first).</p>
        <form onSubmit={submit}>
          <label>Company</label>
          <input required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          <label>Role</label>
          <input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          <label>Job board</label>
          <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })}>
            {["LinkedIn", "Indeed", "Reed", "Glassdoor", "Company site", "Adzuna", "Other"].map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <label>Location</label>
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <label>CV used</label>
          <select value={form.cvUsed} onChange={(e) => setForm({ ...form, cvUsed: e.target.value })}>
            <option value="">—</option>
            {cvs.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <label>Job URL</label>
          <input value={form.jobUrl} onChange={(e) => setForm({ ...form, jobUrl: e.target.value })} />
          <label>Notes</label>
          <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          {error && <p style={{ color: "red" }}>{error}</p>}
          <button type="submit">Log application (+1 point)</button>
        </form>
      </div>
      <div className="card">
        <h3>Your applications ({apps.length})</h3>
        <table>
          <thead><tr><th>Company</th><th>Role</th><th>Board</th><th>CV used</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {apps.map((a) => (
              <tr key={a.id}>
                <td>{a.company}</td>
                <td>{a.role}</td>
                <td>{a.board}</td>
                <td>{a.cvUsed || "—"}</td>
                <td>
                  <select value={a.status} onChange={(e) => setStatus(a.id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td>{new Date(a.appliedAt).toLocaleDateString("en-GB")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {apps.length === 0 && <p className="muted">Nothing logged yet.</p>}
      </div>
    </>
  );
}
