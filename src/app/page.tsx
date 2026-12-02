import Link from "next/link";
import { prisma } from "@/lib/prisma";
import VisitPing from "./VisitPing";

// Landing page. Prices come from Settings so the owner can change them
// from the Admin tab. No payment is taken yet — plan switching in-app only.

async function getPrices() {
  try {
    const rows = await prisma.setting.findMany();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return { pro: map.pro_price ?? "9", team: map.team_price ?? "24" };
  } catch {
    return { pro: "9", team: "24" };
  }
}

async function getAnnouncements() {
  try {
    return await prisma.announcement.findMany({ orderBy: { createdAt: "desc" }, take: 3 });
  } catch {
    return [];
  }
}

export default async function Home() {
  const prices = await getPrices();
  const announcements = await getAnnouncements();
  return (
    <>
      <div className="hero">
        <h1>Every application. One place.</h1>
        <p>
          See jobs from across the web, track every application and which CV you used,
          tailor your CV honestly, and celebrate wins with a community — for every
          field, in every country.
        </p>
        <p>
          <Link className="btn" href="/signup">Start free — no card needed</Link>{" "}
          <Link className="btn secondary" href="/jobs">Browse jobs</Link>
        </p>
        <p className="muted">
          +1 point per application · +5 for hitting your daily goal · +25 for a
          50-application day · streaks and badges included.
        </p>
      </div>

      {announcements.length > 0 && (
        <div className="card">
          <h3>Announcements</h3>
          {announcements.map((a) => (
            <p key={a.id}><b>{a.title}</b> — {a.body}</p>
          ))}
        </div>
      )}

      <div className="plans">
        <div className="plan">
          <h3>Starter</h3>
          <p className="price">£0</p>
          <p>Track applications, 1 CV tailoring a day, 2 Assisted Apply matches a day, community access.</p>
          <Link className="btn secondary" href="/signup?plan=FREE">Choose Starter</Link>
        </div>
        <div className="plan pop">
          <h3>Pro</h3>
          <p className="price">£{prices.pro}/mo</p>
          <p>Everything in Starter, plus 7 CV tailoring a day and 10 Assisted Apply matches a day.</p>
          <Link className="btn" href="/signup?plan=PRO">Choose Pro</Link>
        </div>
        <div className="plan">
          <h3>Team</h3>
          <p className="price">£{prices.team}/mo</p>
          <p>Everything in Pro, for small teams and groups tracking applications together.</p>
          <Link className="btn secondary" href="/signup?plan=TEAM">Choose Team</Link>
        </div>
      </div>
      <p className="muted" style={{ marginTop: 12 }}>
        Payments are not live yet — choosing a plan in the app records your
        preference only. No card is taken and no Stripe keys are configured.
        Gmail auto-sync is not part of v1: log applications manually for now;
        automatic Gmail import will come after Google verification.
      </p>
      <VisitTracker />
    </>
  );
}

function VisitTracker() {
  // Client component is inlined here via a tiny script-free approach:
  // the visit is recorded by a fetch in a client wrapper below.
  return <VisitPing />;
}
