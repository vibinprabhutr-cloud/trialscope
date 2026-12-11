import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pool } from "@/lib/db";
import { PHASES } from "@/lib/phases";

type TrialDetail = {
    nct_id: string;
    title: string;
    status: string;
    why_stopped: string | null;
    phase: string | null;
    study_type: string;
    sponsor_name: string;
    enrollment: number | null;
    enrollment_type: string | null;
    start_date: string | null;
    completion_date: string | null;
    has_results: boolean;
    interventions: string[];
    countries: string[];
};

export async function generateMetadata({ params }: PageProps<"/trials/[nctId]">) {
    const { nctId } = await params;
    return { title: `${nctId} · TrialScope` };
}

export default function TrialPage({ params }: PageProps<"/trials/[nctId]">) {
    return (
        <main className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/trials" className="text-sm underline">
            ← Search trials
        </Link>
        <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
            <Trial params={params} />
        </Suspense>
        </main>
    );
}

async function Trial({ params }: { params: Promise<{ nctId: string }> }) {
    const { nctId } = await params;
    // Every NCT ID is "NCT" plus 8 digits; anything else can't be a trial, so skip the database.
    if (!/^NCT\d{8}$/.test(nctId)) notFound();

    const { rows } = await pool.query<TrialDetail>(
        `SELECT nct_id, title,
                initcap(replace(status, '_', ' ')) AS status,
                why_stopped, phase,
                initcap(replace(study_type, '_', ' ')) AS study_type,
                sponsor_name, enrollment,
                lower(enrollment_type) AS enrollment_type,
                to_char(start_date, 'FMMonth YYYY') AS start_date,
                to_char(completion_date, 'FMMonth YYYY') AS completion_date,
                has_results,
                ARRAY(SELECT intervention_name || ' (' || initcap(replace(intervention_type, '_', ' ')) || ')'
                    FROM interventions AS i
                    WHERE i.nct_id = s.nct_id
                    ORDER BY intervention_name) AS interventions,
                ARRAY(SELECT country
                    FROM countries AS c
                    WHERE c.nct_id = s.nct_id
                    ORDER BY country) AS countries
        FROM studies AS s
        WHERE nct_id = $1`,
        [nctId],
    );
    const t = rows[0];
    if (!t) notFound();

    return (
        <article>
        <h1 className="mt-6 text-2xl font-semibold">{t.title}</h1>
        <p className="mt-2 font-mono text-sm text-zinc-500">{t.nct_id}</p>

        <dl className="mt-8">
            <Detail label="Status">
            {t.status}
            {t.why_stopped && ` (${t.why_stopped})`}
            </Detail>
            <Detail label="Phase">{t.phase ? PHASES[t.phase] : "—"}</Detail>
            <Detail label="Study type">{t.study_type}</Detail>
            <Detail label="Sponsor">{t.sponsor_name}</Detail>
            <Detail label="Enrollment">
            {t.enrollment === null ? "—" : t.enrollment.toLocaleString("en-US")}
            {t.enrollment_type && ` (${t.enrollment_type})`}
            </Detail>
            <Detail label="Start">{t.start_date ?? "—"}</Detail>
            <Detail label="Completion">{t.completion_date ?? "—"}</Detail>
            <Detail label="Results posted">{t.has_results ? "Yes" : "No"}</Detail>
            <Detail label="Interventions">
            {t.interventions.length > 0 ? (
                <ul>
                {t.interventions.map((name) => (
                    <li key={name}>{name}</li>
                ))}
                </ul>
            ) : (
                "None listed"
            )}
            </Detail>
            <Detail label={`Countries (${t.countries.length})`}>
            {t.countries.length > 0 ? t.countries.join(", ") : "None listed"}
            </Detail>
        </dl>

        <a href={`https://clinicaltrials.gov/study/${t.nct_id}`} className="mt-8 inline-block underline">
            View on ClinicalTrials.gov →
        </a>
        </article>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex gap-6 border-b py-3">
        <dt className="w-36 shrink-0 text-zinc-500">{label}</dt>
        <dd>{children}</dd>
        </div>
    );
}