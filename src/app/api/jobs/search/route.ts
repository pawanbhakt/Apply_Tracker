import { NextResponse } from "next/server";
import { searchJobs } from "@/lib/jobs";

export async function POST(req: Request) {
  const { query, location, cvText } = await req.json().catch(() => ({}));
  const result = await searchJobs({
    query: String(query || ""),
    location: String(location || ""),
    cvText: String(cvText || ""),
  });
  return NextResponse.json(result);
}
