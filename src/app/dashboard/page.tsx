"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setData(d)))
      .catch(() => setError("Could not load your dashboard"));
  }, []);

  if (error) return <p>{error} — <Link href="/login">log in</Link>.</p>;
  if (!data) return <p>Loading…</p>;

  const { user, score, byStatus, byBoard, assisted } = data;
  const goalPct = Math.min(100, Math.round((score.today / Math.max(1, user.dailyGoal)) * 100));

  return (
    <>
      <h1>Hi, {user.name}</h1>
      <p className="muted">
        {user.plan} plan · daily goal {user.dailyGoal} applications · streak {score.streak} day{score.streak === 1 ? "" : "s"}
      </p>
      <div className="grid">
        <div className="stat"><b>{score.today}</b><span>Applied today</span></div>
        <div className="stat"><b>{score.total}</b><span>Tracked applications</span></div>
        <div className="stat"><b>{score.points}</b><span>Points (Level {score.level})</span></div>
        <div className="stat"><b>{score.streak}</b><span>Day streak</span></div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <p>Daily goal progress: {score.today} / {user.dailyGoal}</p>
        <div className="progress"><div style={{ width: `${goalPct}%` }} /></div>
      </div>
      <div className="card">
        <h3>Assisted Apply — today</h3>
        <p>
          Used {assisted.used} of {assisted.limit} matches today.
          Assisted Apply finds matches and gets you one tap away from applying —
          it cannot submit applications on external job boards for you.
        </p>
        <Link className="btn" href="/jobs">Find matches</Link>
      </div>
      <div className="grid">
        <div className="card">
          <h3>Pipeline by status</h3>
          {Object.keys(byStatus).length === 0 && <p className="muted">No applications yet.</p>}
          <table><tbody>
            {Object.entries(byStatus).map(([k, v]) => (
              <tr key={k}><td>{k}</td><td>{String(v)}</td></tr>
            ))}
          </tbody></table>
        </div>
        <div className="card">
          <h3>By job board</h3>
          {Object.keys(byBoard).length === 0 && <p className="muted">No applications yet.</p>}
          <table><tbody>
            {Object.entries(byBoard).map(([k, v]) => (
              <tr key={k}><td>{k}</td><td>{String(v)}</td></tr>
            ))}
          </tbody></table>
        </div>
      </div>
      <p><Link className="btn" href="/applications">Log an application</Link></p>
    </>
  );
}
