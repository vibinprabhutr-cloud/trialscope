import { Suspense } from "react";
import Link from "next/link";
import { pool } from "@/lib/db";
import { SPONSORS } from "@/lib/sponsors";

type SponsorRow = { slug: string; name: string; trials: number; active: number; phase3: number };

export const metadata = { title: "Sponsors · TrialScope" };

export default function SponsorsPage() {
    return (
        <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-3xl font-semibold">Sponsors</h1>
        <p className="mt-4 text-zinc-500">
            Drug companies running obesity trials. Trials registered by a subsidiary count under the parent company.
        </p>
        <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
            <SponsorTable />
        </Suspense>
        </main>
    );
}

async function SponsorTable() {
  // One entry per registered name, each tagged with its company, so a plain join can match them.
    const names = SPONSORS.flatMap((s) => s.registeredAs.map((registeredAs) => ({ ...s, registeredAs })));
    const { rows } = await pool.query<SponsorRow>(
        `SELECT g.slug, g.name,
                count(*)::int AS trials,
                count(*) FILTER (WHERE f.is_active)::int AS active,
                count(*) FILTER (WHERE f.phase IN ('PHASE2/PHASE3', 'PHASE3'))::int AS phase3
        FROM unnest($1::text[], $2::text[], $3::text[]) AS g(slug, name, sponsor_name)
        JOIN trial_facts AS f USING (sponsor_name)
        GROUP BY g.slug, g.name
        ORDER BY trials DESC, g.name`,
        [names.map((n) => n.slug), names.map((n) => n.name), names.map((n) => n.registeredAs)],
    );

    return (
        <table className="mt-8 w-full text-left text-sm">
        <thead>
            <tr className="border-b">
            <th className="py-2 pr-4">Company</th>
            <th className="py-2 pr-4 text-right">Trials</th>
            <th className="py-2 pr-4 text-right">Active</th>
            <th className="py-2 text-right">Phase 3</th>
            </tr>
        </thead>
        <tbody>
            {rows.map((r) => (
            <tr key={r.slug} className="border-b">
                <td className="py-2 pr-4">
                <Link href={`/sponsors/${r.slug}`} className="underline">
                    {r.name}
                </Link>
                </td>
                <td className="py-2 pr-4 text-right">{r.trials}</td>
                <td className="py-2 pr-4 text-right">{r.active}</td>
                <td className="py-2 text-right">{r.phase3}</td>
            </tr>
            ))}
        </tbody>
        </table>
    );
}