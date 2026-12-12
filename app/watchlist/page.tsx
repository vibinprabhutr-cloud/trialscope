import { Suspense } from "react";
import { DRUGS } from "@/lib/drugs";
import { SPONSORS } from "@/lib/sponsors";
import { getWatchlist } from "@/lib/watchlist";
import { saveWatchlist } from "./actions";

export const metadata = { title: "Watchlist · TrialScope" };

export default function WatchlistPage() {
    return (
        <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-3xl font-semibold">Watchlist</h1>
        <p className="mt-4 text-zinc-500">
            Choose what to follow, then see only their changes. Your choices are saved in this browser, not on the server.
        </p>
        <Suspense fallback={<p className="mt-8 text-zinc-400">Loading…</p>}>
            <WatchlistForm />
        </Suspense>
        </main>
    );
}

async function WatchlistForm() {
    const watchlist = await getWatchlist();

    return (
        <form action={saveWatchlist} className="mt-8 space-y-10">
        <Checkboxes legend="Sponsors" name="sponsors" items={SPONSORS} checked={watchlist.sponsors} />
        <Checkboxes legend="Drugs" name="drugs" items={DRUGS} checked={watchlist.drugs} />
        <label className="block">
            <span className="text-xl font-semibold">Trials</span>
            <span className="mt-1 block text-sm text-zinc-500">NCT IDs, separated by spaces, commas or new lines.</span>
            <textarea
            name="trials"
            rows={3}
            defaultValue={watchlist.trials.join("\n")}
            className="mt-3 w-full rounded border bg-background px-3 py-2 font-mono text-sm"
            />
        </label>
        <button className="rounded bg-foreground px-4 py-2 text-background">Save and show changes</button>
        </form>
    );
}

type CheckboxesProps = { legend: string; name: string; items: { slug: string; name: string }[]; checked: string[] };

function Checkboxes({ legend, name, items, checked }: CheckboxesProps) {
    return (
        <fieldset>
        <legend className="text-xl font-semibold">{legend}</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            {items.map((item) => (
            <label key={item.slug} className="flex items-center gap-2">
                <input type="checkbox" name={name} value={item.slug} defaultChecked={checked.includes(item.slug)} />
                {item.name}
            </label>
            ))}
        </div>
        </fieldset>
    );
}