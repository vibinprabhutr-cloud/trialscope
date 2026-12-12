import { Suspense } from "react";
import Link from "next/link";
import { pool } from "@/lib/db";
import { DRUGS, drugPattern } from "@/lib/drugs";

type DrugRow = {
    slug: string;
    name: string;
    trials: number;
    active: number;
    phase1: number;
    phase2: number;
    phase3: number;
    phase4: number;
};

export const metadata = { title: "Drug landscape · TrialScope" };

export default function DrugsPage() {
    return (
        <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-3xl font-semibold">Drug landscape</h1>
        <p className="mt-4 text-zinc-500">
            Brand names and development codes count under the generic name, so Wegovy trials count as semaglutide. A trial
            testing two drugs counts for both. Combined phases, such as Phase 1/2, count under the later phase.
        </p>
        <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
            <Landscape />
        </Suspense>
        </main>
    );
}

async function Landscape() {
    const { rows } = await pool.query<DrugRow>(
        `WITH matches AS (
        SELECT DISTINCT g.slug, g.name, d.nct_id
        FROM unnest($1::text[], $2::text[], $3::text[]) AS g(slug, name, pattern)
        JOIN trial_drugs AS d ON d.drug ~* g.pattern
        )
        SELECT m.slug, m.name,
                count(*)::int AS trials,
                count(*) FILTER (WHERE f.is_active)::int AS active,
                count(*) FILTER (WHERE f.phase IN ('EARLY_PHASE1', 'PHASE1'))::int AS phase1,
                count(*) FILTER (WHERE f.phase IN ('PHASE1/PHASE2', 'PHASE2'))::int AS phase2,
                count(*) FILTER (WHERE f.phase IN ('PHASE2/PHASE3', 'PHASE3'))::int AS phase3,
                count(*) FILTER (WHERE f.phase = 'PHASE4')::int AS phase4
        FROM matches AS m
        JOIN trial_facts AS f USING (nct_id)
        GROUP BY m.slug, m.name
        ORDER BY trials DESC, m.name`,
        [DRUGS.map((d) => d.slug), DRUGS.map((d) => d.name), DRUGS.map(drugPattern)],
    );

    return (
        <table className="mt-8 w-full text-left text-sm">
        <thead>
            <tr className="border-b">
            <th className="py-2 pr-4">Drug</th>
            <th className="py-2 pr-4 text-right">Trials</th>
            <th className="py-2 pr-4 text-right">Active</th>
            <th className="py-2 pr-4 text-right">Phase 1</th>
            <th className="py-2 pr-4 text-right">Phase 2</th>
            <th className="py-2 pr-4 text-right">Phase 3</th>
            <th className="py-2 text-right">Phase 4</th>
            </tr>
        </thead>
        <tbody>
            {rows.map((r) => (
            <tr key={r.slug} className="border-b">
                <td className="py-2 pr-4">
                <Link href={`/trials?drug=${r.slug}`} className="underline">
                    {r.name}
                </Link>
                </td>
                <td className="py-2 pr-4 text-right">{r.trials}</td>
                <td className="py-2 pr-4 text-right">{r.active}</td>
                <td className="py-2 pr-4 text-right">{r.phase1}</td>
                <td className="py-2 pr-4 text-right">{r.phase2}</td>
                <td className="py-2 pr-4 text-right">{r.phase3}</td>
                <td className="py-2 text-right">{r.phase4}</td>
            </tr>
            ))}
        </tbody>
        </table>
    );
}