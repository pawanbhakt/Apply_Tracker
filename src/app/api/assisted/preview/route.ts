import { NextResponse } from "next/server";
import { searchJobs } from "@/lib/jobs";

// Preview matches for Assisted Apply. This only FINDS matches and shows
// them — nothing is applied or logged until the user approves each one.
export async function POST(req: Request) {
  const { query, location, cvText } = await req.json().catch(() => ({}));
  const result = await searchJobs({
    query: String(query || "data engineer"),
    location: String(location || ""),
    cvText: String(cvText || ""),
  });
  return NextResponse.json(result);
}
