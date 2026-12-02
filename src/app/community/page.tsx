"use client";
import { useEffect, useState } from "react";

export default function CommunityPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState("");

  function load() {
    fetch("/api/posts").then((r) => r.json()).then((d) => setPosts(d.posts || []));
  }
  useEffect(load, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body, imageUrl }),
    });
    const data = await res.json();
    if (!res.ok) return setMessage(data.error || "Could not post — log in first");
    setBody(""); setImageUrl(""); load();
  }

  return (
    <>
      <h1>Community</h1>
      <p className="muted">
        A LinkedIn-like feed for everyone — share stories, pictures and wins from
        your job search. This feed shows <b>only posts written by members</b> —
        for example, someone sharing that they got a new job or an interview.
        Job listings and closing deadlines do <b>not</b> belong here; they live
        on the <a href="/jobs">Jobs tab</a> and in your Applications tracker.
        Keep it kind: good news welcome, documents and offer
        letters should not be shared.
      </p>
      <div className="card">
        <form onSubmit={submit}>
          <label>Share an update</label>
          <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Got an interview? Finished 10 applications today?" />
          <label>Image URL (optional)</label>
          <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" />
          {message && <p>{message}</p>}
          <button type="submit">Post</button>
        </form>
      </div>
      {posts.map((p) => (
        <div className="card" key={p.id}>
          <p><b>{p.user?.name || "Member"}</b> · {new Date(p.createdAt).toLocaleString("en-GB")}</p>
          <p>{p.body}</p>
          {p.imageUrl && <img src={p.imageUrl} alt="" style={{ maxWidth: "100%", borderRadius: 8 }} />}
        </div>
      ))}
      {posts.length === 0 && <p className="muted">No posts yet — be the first.</p>}
    </>
  );
}
