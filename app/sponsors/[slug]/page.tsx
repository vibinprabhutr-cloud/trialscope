import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import { PHASES } from "@/lib/phases";
import { SPONSORS, type Sponsor } from "@/lib/sponsors";

type PhaseRow = { phase: string | null; active: number; completed: number; stopped: number; total: number };
type ActiveTrial = { nct_id: string; title: string; phase: string | null; status: string; start_year: number | null };

// The companies are fixed in lib/sponsors.ts, so Next.js can build every company's page ahead of time.
export function generateStaticParams() {
    return SPONSORS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sponsors/[slug]">) {
    const { slug } = await params;
    const sponsor = SPONSORS.find((s) => s.slug === slug);
    return { title: `${sponsor?.name ?? "Sponsor not found"} · TrialScope` };
}

export default async function SponsorPage({ params }: PageProps<"/sponsors/[slug]">) {
    const { slug } = await params;
    const sponsor = SPONSORS.find((s) => s.slug === slug);
    if (!sponsor) notFound();

    return (
        <main className="mx-auto max-w-5xl px-6 py-16">
        <Link href="/sponsors" className="text-sm text-zinc-500 hover:underline">
            ← All sponsors
        </Link>
        <h1 className="mt-6 text-3xl font-semibold">{sponsor.name}</h1>
        <p className="mt-2 text-sm text-zinc-500">Registered as: {sponsor.registeredAs.join("; ")}</p>
        <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
        <Pipeline sponsor={sponsor} />
        </Suspense>
        </main>
    );
}

async function Pipeline({ sponsor }: { sponsor: Sponsor }) {
  // The two queries don't depend on each other, so send both at once instead of waiting for the first to finish.
    const [phases, active] = await Promise.all([
        pool.query<PhaseRow>(
        `SELECT phase,
                count(*) FILTER (WHERE is_active)::int AS active,
                count(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
                count(*) FILTER (WHERE status IN ('TERMINATED', 'WITHDRAWN', 'SUSPENDED'))::int AS stopped,
                count(*)::int AS total
        FROM trial_facts
        WHERE sponsor_name = ANY($1::text[])
        GROUP BY phase
        ORDER BY array_position($2::text[], phase)`,
        [sponsor.registeredAs, Object.keys(PHASES)],
        ),
        pool.query<ActiveTrial>(
        `SELECT nct_id, title, phase, initcap(replace(status, '_', ' ')) AS status, start_year
        FROM trial_facts
        WHERE sponsor_name = ANY($1::text[]) AND is_active
        ORDER BY start_date DESC NULLS LAST, nct_id`,
        [sponsor.registeredAs],
        ),
    ]);
    const total = phases.rows.reduce((sum, r) => sum + r.total, 0);

    return (
        <>
        <p className="mt-8">
        {total} trials, {active.rows.length} active now
        </p>

        <h2 className="mt-10 text-xl font-semibold">Trials by phase</h2>
        <p className="mt-2 text-sm text-zinc-500">
            Stopped means terminated, withdrawn or suspended. Other statuses, such as unknown, count only under All.
        </p>
        <table className="mt-4 w-full text-left text-sm">
            <thead>
            <tr className="border-b">
                <th className="py-2 pr-4">Phase</th>
                <th className="py-2 pr-4 text-right">Active</th>
                <th className="py-2 pr-4 text-right">Completed</th>
                <th className="py-2 pr-4 text-right">Stopped</th>
                <th className="py-2 text-right">All</th>
            </tr>
            </thead>
            <tbody>
            {phases.rows.map((r) => (
                <tr key={r.phase ?? "none"} className="border-b">
                <td className="py-2 pr-4">{r.phase ? PHASES[r.phase] : "No phase"}</td>
                <td className="py-2 pr-4 text-right">{r.active}</td>
                <td className="py-2 pr-4 text-right">{r.completed}</td>
                <td className="py-2 pr-4 text-right">{r.stopped}</td>
                <td className="py-2 text-right">{r.total}</td>
                </tr>
            ))}
            </tbody>
        </table>

        <h2 className="mt-10 text-xl font-semibold">Active trials</h2>
        {active.rows.length === 0 ? (
            <p className="mt-4 text-zinc-500">None right now.</p>
        ) : (
            <table className="mt-4 w-full text-left text-sm">
            <thead>
                <tr className="border-b">
                <th className="py-2 pr-4">NCT ID</th>
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Phase</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Start</th>
                </tr>
            </thead>
            <tbody>
                {active.rows.map((t) => (
                <tr key={t.nct_id} className="border-b align-top">
                    <td className="py-2 pr-4 font-mono">{t.nct_id}</td>
                    <td className="py-2 pr-4">
                        <Link href={`/trials/${t.nct_id}`} className="hover:underline">
                    {t.title}
                    </Link>
                    </td>
                    <td className="whitespace-nowrap py-2 pr-4">{t.phase ? PHASES[t.phase] : "—"}</td>
                    <td className="py-2 pr-4">{t.status}</td>
                    <td className="py-2">{t.start_year ?? "—"}</td>
                </tr>
                ))}
            </tbody>
            </table>
        )}
        </>
    );
}