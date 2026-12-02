// Job search adapter.
//
// Live source: Adzuna (https://developer.adzuna.com). Set ADZUNA_APP_ID and
// ADZUNA_APP_KEY. Without keys the board does NOT invent listings — it
// returns an empty result with `configured: false` and the UI explains
// how to connect a source. There is no LinkedIn API for all jobs; LinkedIn
// listings are found the same way users find them — by searching the web —
// so no LinkedIn integration is claimed anywhere in this app.

export interface JobListing {
  title: string;
  company: string;
  location: string;
  url: string;
  description: string;
  source: string;
  salary?: string;
  matchedKeywords: string[];
  score: number;
}

export function keywords(text: string): string[] {
  const stop = new Set([
    "the", "and", "for", "with", "you", "are", "our", "this", "that", "from",
    "have", "will", "your", "work", "role", "team", "job", "jobs", "apply",
    "experience", "years", "year", "skills", "ability", "strong", "good",
  ]);
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9+#. ]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2 && !stop.has(w))
    )
  );
}

export function rankJobs(jobs: JobListing[], cvText: string): JobListing[] {
  const cvWords = new Set(keywords(cvText));
  return jobs
    .map((j) => {
      const words = keywords(`${j.title} ${j.description}`);
      const matched = words.filter((w) => cvWords.has(w));
      return { ...j, matchedKeywords: matched.slice(0, 8), score: matched.length };
    })
    .sort((a, b) => b.score - a.score);
}

export async function searchJobs(opts: {
  query: string;
  location: string;
  cvText: string;
}): Promise<{ configured: boolean; jobs: JobListing[] }> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  const country = process.env.ADZUNA_COUNTRY || "gb";
  if (!appId || !appKey) return { configured: false, jobs: [] };

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: "25",
    what: opts.query || "data engineer",
    where: opts.location || "",
    content_type: "application/json",
  });
  const res = await fetch(
    `https://api.adzuna.com/v1/api/jobs/${country}/search/1?${params.toString()}`,
    { next: { revalidate: 600 } }
  );
  if (!res.ok) return { configured: true, jobs: [] };
  const data = await res.json();
  const jobs: JobListing[] = (data.results ?? []).map((r: any) => ({
    title: r.title ?? "",
    company: r.company?.display_name ?? "",
    location: r.location?.display_name ?? "",
    url: r.redirect_url ?? "",
    description: (r.description ?? "").slice(0, 500),
    source: "Adzuna",
    salary:
      r.salary_min && r.salary_max
        ? `${r.salary_min}–${r.salary_max} ${r.salary_currency ?? ""}`
        : undefined,
    matchedKeywords: [],
    score: 0,
  }));
  return { configured: true, jobs: rankJobs(jobs, opts.cvText) };
}
