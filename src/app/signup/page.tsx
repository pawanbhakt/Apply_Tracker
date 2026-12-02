"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SignupPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <SignupForm />
    </Suspense>
  );
}

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    targetRoles: "",
    location: "",
    dailyGoal: "5",
    plan: params.get("plan") || "FREE",
  });
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not sign up");
    router.push("/dashboard");
  }

  return (
    <div className="card" style={{ maxWidth: 560, margin: "0 auto" }}>
      <h1>Create your account</h1>
      <p className="muted">Free to start. No card needed — payments are not live yet.</p>
      <form onSubmit={submit}>
        <label>Your name</label>
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label>Applying email</label>
        <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label>Password</label>
        <input required type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <label>Target roles (comma separated)</label>
        <input value={form.targetRoles} onChange={(e) => setForm({ ...form, targetRoles: e.target.value })} placeholder="Data Engineer, Data Analyst" />
        <label>Location</label>
        <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="London, UK" />
        <label>Daily application goal</label>
        <input type="number" min={1} value={form.dailyGoal} onChange={(e) => setForm({ ...form, dailyGoal: e.target.value })} />
        <label>Plan</label>
        <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
          <option value="FREE">Starter — £0</option>
          <option value="PRO">Pro — £9/mo</option>
          <option value="TEAM">Team — £24/mo</option>
        </select>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit">Create account</button>
      </form>
    </div>
  );
}
