import Link from "next/link";
import Experience from "@/components/Experience";
import { profile } from "@/data/portfolio";

export default function Home() {
  return (
    <>
      {/* Server-rendered summary for search engines and screen readers; the 3D experience mounts on top. */}
      <div className="sr-only">
        <h1>{profile.name}: {profile.title}</h1>
        <p>{profile.summary}</p>
        <Link href="/recruiter">View the professional portfolio (Recruiter Mode)</Link>
        <Link href="/lite">Text-based version of Nexora</Link>
      </div>
      <Experience />
    </>
  );
}
