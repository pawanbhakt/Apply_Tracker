"use client";
import { useEffect, useState } from "react";

export default function AdminPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [prices, setPrices] = useState({ pro: "9", team: "24" });
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [message, setMessage] = useState("");

  function load() {
    fetch("/api/admin/overview").then((r) => r.json()).then((d) => {
      if (d.error) return setError(d.error);
      setData(d);
      setPrices({ pro: String(d.settings.pro_price ?? "9"), team: String(d.settings.team_price ?? "24") });
    });
  }
  useEffect(load, []);

  async function savePrices(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pro_price: prices.pro, team_price: prices.team }),
    });
    const d = await res.json();
    setMessage(d.error || "Prices updated — they change everywhere on the site.");
    load();
  }

  async function postAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ announcement: { title: annTitle, body: annBody } }),
    });
    const d = await res.json();
    setMessage(d.error || "Announcement posted.");
    setAnnTitle(""); setAnnBody(""); load();
  }

  async function exportCsv() {
    const res = await fetch("/api/admin/export");
    if (!res.ok) return setMessage("Export failed");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "applications.csv"; a.click();
  }

  async function syncEmail() {
    setMessage("Email sync is not part of v1 — it needs Google verification first. Applications are logged manually for now.");
  }

  if (error) return <p>{error}</p>;
  if (!data) return <p>Loading…</p>;

  return (
    <>
      <h1>Owner admin</h1>
      <p className="muted">Only the owner sees this tab. You are exempt from plan limits.</p>
      <div className="grid">
        <div className="stat"><b>{data.overview.users}</b><span>Users</span></div>
        <div className="stat"><b>{data.overview.applications}</b><span>Tracked applications</span></div>
        <div className="stat"><b>{data.overview.cvs}</b><span>CVs</span></div>
        <div className="stat"><b>{data.overview.posts}</b><span>Community posts</span></div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>Website — live launch</h3>
        <p>
          Visitors today: <b>{data.analytics.visitorsToday}</b> · Signups today: <b>{data.analytics.signupsToday}</b> ·
          Logins today: <b>{data.analytics.loginsToday}</b> · Total visits: <b>{data.analytics.totalVisits}</b> ·
          Signup conversion: <b>{data.analytics.conversion}%</b>
        </p>
        <table>
          <thead><tr><th>Day</th><th>Visits</th><th>Signups</th><th>Logins</th></tr></thead>
          <tbody>
            {data.analytics.byDay.map((d: any) => (
              <tr key={d.day}><td>{d.day}</td><td>{d.visits}</td><td>{d.signups}</td><td>{d.logins}</td></tr>
            ))}
          </tbody>
        </table>
        <h4>Latest signups</h4>
        {data.latestSignups.map((u: any) => (
          <p key={u.id}>{u.name} · {u.email} · {u.plan} · {new Date(u.createdAt).toLocaleString("en-GB")}</p>
        ))}
      </div>
      <div className="card">
        <h3>Prices</h3>
        <form onSubmit={savePrices}>
          <label>Pro (£/mo)</label>
          <input value={prices.pro} onChange={(e) => setPrices({ ...prices, pro: e.target.value })} />
          <label>Team (£/mo)</label>
          <input value={prices.team} onChange={(e) => setPrices({ ...prices, team: e.target.value })} />
          <button type="submit">Save prices</button>
        </form>
      </div>
      <div className="card">
        <h3>Feature switches</h3>
        <p>Email sync: <b>{data.settings.email_sync_enabled === "true" ? "on" : "off"}</b> (v1: off — needs Google verification)</p>
        <p>Job board: <b>{data.settings.job_board_enabled === "true" ? "on" : "off"}</b></p>
        <button className="secondary" onClick={syncEmail}>Sync email now</button>{" "}
        <button className="secondary" onClick={exportCsv}>Download all applications (CSV)</button>
        {message && <p>{message}</p>}
      </div>
      <div className="card">
        <h3>Post an announcement</h3>
        <form onSubmit={postAnnouncement}>
          <label>Title</label>
          <input value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} />
          <label>Body</label>
          <textarea rows={3} value={annBody} onChange={(e) => setAnnBody(e.target.value)} />
          <button type="submit">Post announcement</button>
        </form>
      </div>
    </>
  );
}
