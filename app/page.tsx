import { Suspense } from "react";
import Link from "next/link";
import { pool } from "@/lib/db";

async function TrialCounts() {
  const { rows } = await pool.query<{ trials: number; active: number }>(`
    SELECT count(*)::int                               AS trials, 
            count(*) FILTER (WHERE is_active)::int AS active
    FROM trial_facts
    `);
  const { trials, active} = rows[0];

  return (
    <p className="mt-8 text-lg">
      <strong>{trials.toLocaleString("en-US")}</strong> trials, of which{" "}
      <strong>{active.toLocaleString("en-US")}</strong> are active.
    </p>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold">TrialScope</h1>
      <p className="mt-4 text-lg text-zinc-600">
        Search and track obesity clinical trials from ClinicalTrials.gov
      </p>
      <Suspense fallback={<p className="mt-8 text-lg text-zinc-400">Loading trial counts...</p>}>
        <TrialCounts />
      </Suspense>
      <Link href="/trials" className="mt-8 inline-block underline">
        Search trials →
      </Link>
    </main> 
  );
}



