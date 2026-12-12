import { Suspense } from "react";
import Link from "next/link";
import { pool } from "@/lib/db";
import { DRUGS, drugPattern } from "@/lib/drugs";
import { PHASES } from "@/lib/phases";
import { SPONSORS } from "@/lib/sponsors";
import { getWatchlist } from "@/lib/watchlist";

type Change = {
    nct_id: string;
    field: string;
    old_value: string | null;
    new_value: string | null;
    detected_at: Date;
    title: string | null;
    sponsor_name: string | null;
    status: string | null;
    phase: string | null;
};

// One section per kind of change, in this order. The keys match trial_changes.field.
const KINDS: Record<string, string> = {
    added: "New trials",
    status: "Status changes",
    has_results: "Results",
    phase: "Phase changes",
    completion_date: "Completion date moved",
    start_date: "Start date moved",
    enrollment: "Enrollment changes",
    removed: "No longer listed",
};

export const metadata = { title: "What changed · TrialScope" };

export default function ChangesPage({ searchParams }: PageProps<"/changes">) {
    return (
        <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-3xl font-semibold">What changed this week</h1>
        <p className="mt-4 text-zinc-500">
            Each update downloads every obesity trial again and compares it with the previous download. These are the
            differences found in the last 7 days.
        </p>
        <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
            <Changes searchParams={searchParams} />
        </Suspense>
        </main>
    );
}

async function Changes({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const mine = (await searchParams).mine === "1";
    const watchlist = await getWatchlist();
    const sponsors = SPONSORS.filter((s) => watchlist.sponsors.includes(s.slug));
    const drugs = DRUGS.filter((d) => watchlist.drugs.includes(d.slug));
    const watching = [...sponsors.map((s) => s.name), ...drugs.map((d) => d.name), ...watchlist.trials];

  // With mine = false the whole OR group is true, so every change is shown.
  // Otherwise a change counts if its trial is watched, or its sponsor is, or it tests a watched drug.
    const { rows } = await pool.query<Change>(
        `SELECT c.nct_id, c.field, c.old_value, c.new_value, c.detected_at,
                f.title, f.sponsor_name, f.status, f.phase
        FROM trial_changes AS c
        LEFT JOIN trial_facts AS f USING (nct_id)
        WHERE c.detected_at > now() - interval '7 days'
        AND (NOT $1
                OR c.nct_id = ANY($2::text[])
                OR f.sponsor_name = ANY($3::text[])
                OR EXISTS (SELECT 1 FROM trial_drugs AS d WHERE d.nct_id = c.nct_id AND d.drug ~* ANY($4::text[])))
        ORDER BY c.detected_at DESC, f.sponsor_name, c.nct_id`,
        [mine, watchlist.trials, sponsors.flatMap((s) => s.registeredAs), drugs.map(drugPattern)],
    );

    return (
        <>
        <nav className="mt-8 flex gap-6">
            <Link href="/changes" className={mine ? "" : "font-semibold underline"}>
            All changes
            </Link>
            <Link href="/changes?mine=1" className={mine ? "font-semibold underline" : ""}>
            My watchlist
            </Link>
        </nav>
        {mine && (
            <p className="mt-4 text-sm text-zinc-500">
            {watching.length > 0 ? `Watching: ${watching.join(", ")}. ` : "You aren't watching anything yet. "}
            <Link href="/watchlist" className="underline">
                Edit watchlist
            </Link>
            </p>
        )}
        {rows.length === 0 ? (
            <p className="mt-8">
            {mine
                ? "Nothing you watch changed in the last 7 days."
                : "No changes in the last 7 days. Changes appear once the pipeline has loaded new data."}
            </p>
        ) : (
            <p className="mt-8">
            {rows.length} changes. Latest update: {rows[0].detected_at.toLocaleDateString("en-GB", { dateStyle: "long" })}.
            </p>
        )}
        {Object.entries(KINDS).map(([field, heading]) => {
            const changes = rows.filter((r) => r.field === field);
            if (changes.length === 0) return null;
            return (
            <section key={field} className="mt-10">
                <h2 className="text-xl font-semibold">
                {heading} ({changes.length})
                </h2>
                <table className="mt-4 w-full text-left text-sm">
                <thead>
                    <tr className="border-b">
                    <th className="py-2 pr-4">NCT ID</th>
                    <th className="py-2 pr-4">Trial</th>
                    <th className="py-2 pr-4">Sponsor</th>
                    <th className="py-2">Change</th>
                        </tr>
                </thead>
                <tbody>
                    {changes.map((c) => (
                    <tr key={`${c.nct_id}-${c.field}-${c.detected_at.getTime()}`} className="border-b align-top">
                        <td className="py-2 pr-4 font-mono">{c.nct_id}</td>
                        <td className="py-2 pr-4">
                        {c.title ? (
                            <Link href={`/trials/${c.nct_id}`} className="hover:underline">
                            {c.title}
                            </Link>
                        ) : (
                            "No longer in the obesity list"
                        )}
                        </td>
                        <td className="py-2 pr-4">{c.sponsor_name ?? "—"}</td>
                        <td className="whitespace-nowrap py-2">{describe(c)}</td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </section>
            );
        })}
        </>
    );
}

// Turns one stored change into words, e.g. "Recruiting → Completed" or "Jun 1, 2026 → Dec 1, 2026".
function describe(c: Change) {
    if (c.field === "added") return [c.phase && PHASES[c.phase], c.status && words(c.status)].filter(Boolean).join(", ");
    if (c.field === "removed") return "Removed";
    if (c.field === "has_results") return c.new_value === "true" ? "Results posted" : "Results removed";

    const show = (value: string | null) => {
        if (value === null) return "—";
        if (c.field === "status") return words(value);
        if (c.field === "phase") return PHASES[value] ?? value;
        if (c.field.endsWith("_date")) return dateLabel(value);
        return value;
    };
    return `${show(c.old_value)} → ${show(c.new_value)}`;
}

// "ACTIVE_NOT_RECRUITING" -> "Active Not Recruiting", the same as initcap(replace(...)) in the other pages' SQL.
function words(code: string) {
    return code.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

// "2026-12-14" -> "Dec 14, 2026". UTC, so the server's own time zone can't shift the day.
function dateLabel(isoDate: string) {
    return new Date(isoDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}