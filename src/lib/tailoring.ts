// Honest CV tailoring. It only reorders / reframes what is already in the
// user's CV. Skills the job asks for that are NOT in the CV are reported
// as gaps — they are NEVER added to the tailored CV.

import { keywords } from "./jobs";

const STOP = new Set([
  "the", "and", "for", "with", "you", "are", "our", "this", "that", "from",
  "have", "will", "your", "work", "role", "team", "job", "jobs", "apply",
  "experience", "years", "year", "skills", "ability", "strong", "good",
  "looking", "join", "based", "within", "using", "use", "able", "etc",
]);

export function extractSkills(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9+#. ]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2 && !STOP.has(w))
    )
  );
}

export function tailorCv(cvText: string, jobDescription: string) {
  const cvWords = new Set(extractSkills(cvText));
  const jdWords = extractSkills(jobDescription);
  const matched = jdWords.filter((w) => cvWords.has(w));
  const gaps = jdWords.filter((w) => !cvWords.has(w));

  // Reorder: lead with the CV lines that contain matched keywords.
  const lines = cvText.split("\n").filter((l) => l.trim().length > 0);
  const scored = lines.map((line) => {
    const hits = extractSkills(line).filter((w) => matched.includes(w)).length;
    return { line, hits };
  });
  const lead = scored.filter((s) => s.hits > 0).map((s) => s.line);
  const rest = scored.filter((s) => s.hits === 0).map((s) => s.line);
  const tailored =
    `TAILORED CV — reframed from your real CV only. Nothing has been added.\n` +
    `Matched keywords from the job description: ${matched.slice(0, 20).join(", ") || "none"}\n` +
    `Skills the job asks for that are NOT on your CV (listed as gaps, not added): ${gaps.slice(0, 20).join(", ") || "none"}\n\n` +
    [...lead, ...rest].join("\n");

  return { tailored, matched: matched.slice(0, 30), gaps: gaps.slice(0, 30) };
}

export { keywords };
