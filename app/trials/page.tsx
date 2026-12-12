import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { pool } from "@/lib/db";
import { PHASES } from "@/lib/phases";
import { DRUGS, drugPattern } from "@/lib/drugs";

const PAGE_SIZE = 20;

type Trial = {
    nct_id: string;
    title: string;
    sponsor_name: string;
    phase: string | null;
    status: string;
    start_year: number | null;
    total: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

export default function TrialsPage({ searchParams }: PageProps<"/trials">) {
    return (
        <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-3xl font-semibold">Search trials</h1>
        <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
            <Search searchParams={searchParams} />
        </Suspense>
        </main>
    );
}

async function Search({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const params = await searchParams;
    const q = typeof params.q === "string" ? params.q.trim() : "";
    const phase = typeof params.phase === "string" ? params.phase : "";
    const drug = DRUGS.find((d) => d.slug === params.drug);
    const active = params.active === "1";
    const page = toPage(params.page);

    const { rows } = await pool.query<Trial>(
        `SELECT nct_id, title, sponsor_name, phase,
                initcap(replace(status, '_', ' ')) AS status,
                start_year,
                count(*) OVER ()::int AS total
        FROM trial_facts AS f
        WHERE (title ILIKE $1 OR sponsor_name ILIKE $1 OR nct_id ILIKE $1
                OR EXISTS (SELECT 1 FROM trial_drugs AS d
                        WHERE d.nct_id = f.nct_id AND d.drug ILIKE $1))
        AND ($2 = '' OR phase = $2)
        AND ($3 = '' OR EXISTS (SELECT 1 FROM trial_drugs AS d
                                WHERE d.nct_id = f.nct_id AND d.drug ~* $3))
        AND (NOT $4 OR is_active)
        ORDER BY start_date DESC NULLS LAST, nct_id
        LIMIT $5 OFFSET $6`,
        [`%${q}%`, phase, drug ? drugPattern(drug) : "", active, PAGE_SIZE, (page - 1) * PAGE_SIZE],
    );

    const total = rows[0]?.total ?? 0;
    const pages = Math.ceil(total / PAGE_SIZE);
    const pageLink = (p: number) =>
        `/trials?${new URLSearchParams({ q, phase, drug: drug?.slug ?? "", active: active ? "1" : "", page: String(p) })}`;

    return (
        <>
        <Form key={pageLink(1)} action="/trials" className="mt-8 flex flex-wrap items-center gap-3">
            <input
            name="q"
            aria-label="Search"
            defaultValue={q}
            placeholder="Drug, sponsor, title or NCT ID"
            className="w-72 rounded border px-3 py-2"
            />
            <select name="phase" aria-label="Phase" defaultValue={phase} className="rounded border bg-background px-3 py-2">
            <option value="">Any phase</option>
            {Object.entries(PHASES).map(([value, label]) => (
                <option key={value} value={value}>
                {label}
                </option>
            ))}
            </select>
            <select name="drug" aria-label="Drug" defaultValue={drug?.slug ?? ""} className="rounded border bg-background px-3 py-2">
            <option value="">Any drug</option>
            {DRUGS.map((d) => (
            <option key={d.slug} value={d.slug}>
                {d.name}
                </option>
            ))}
            </select>
        <label className="flex items-center gap-2">
            <input type="checkbox" name="active" value="1" defaultChecked={active} />
            Active only
            </label>
            <button className="rounded bg-foreground px-4 py-2 text-background">Search</button>
        </Form>

        <p className="mt-6 text-zinc-500">{total.toLocaleString("en-US")} trials</p>

        <table className="mt-4 w-full text-left text-sm">
            <thead>
            <tr className="border-b">
                <th className="py-2 pr-4">NCT ID</th>
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Sponsor</th>
                <th className="py-2 pr-4">Phase</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Start</th>
            </tr>
            </thead>
            <tbody>
            {rows.map((t) => (
                <tr key={t.nct_id} className="border-b align-top">
                <td className="py-2 pr-4 font-mono">{t.nct_id}</td>
                <td className="py-2 pr-4">
                    <Link href={`/trials/${t.nct_id}`} className="hover:underline">
                    {t.title}
                    </Link>
                </td>
                <td className="py-2 pr-4">{t.sponsor_name}</td>
                <td className="whitespace-nowrap py-2 pr-4">{t.phase ? PHASES[t.phase] : "—"}</td>
                <td className="py-2 pr-4">{t.status}</td>
                <td className="py-2">{t.start_year ?? "—"}</td>
                </tr>
            ))}
            </tbody>
        </table>

        <nav className="mt-6 flex gap-6">
            {page > 1 && <Link href={pageLink(page - 1)}>← Previous</Link>}
            {pages > 0 && <span>Page {page} of {pages}</span>}
            {page < pages && <Link href={pageLink(page + 1)}>Next →</Link>}
        </nav>
        </>
    );
}

// A whole number from 1 to 1000; anything else in the URL falls back to page 1.
function toPage(value: string | string[] | undefined) {
    const n = Number(value);
    return Number.isInteger(n) && n >= 1 && n <= 1000 ? n : 1;
}