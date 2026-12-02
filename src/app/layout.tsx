import "./globals.css";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";

export const metadata = {
  title: "ApplyTrack — track applications, tailor CVs, find your next role",
  description:
    "One place to see jobs, apply, track applications, tailor your CV and celebrate wins — with a community.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser().catch(() => null);
  return (
    <html lang="en-GB">
      <body>
        <header className="nav">
          <Link className="brand" href="/">ApplyTrack</Link>
          <Link href="/jobs">Jobs</Link>
          <Link href="/community">Community</Link>
          {user ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/applications">Applications</Link>
              <Link href="/cvs">CVs</Link>
              <Link href="/admin">Admin</Link>
              <span className="muted" style={{ color: "#9ca3af" }}>
                {user.name} · {user.plan}
              </span>
              <a href="/api/auth/logout">Log out</a>
            </>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/signup">Sign up free</Link>
            </>
          )}
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
