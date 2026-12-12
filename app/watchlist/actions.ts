"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { VALID, type WatchKind } from "@/lib/watchlist";

const ONE_YEAR = 60 * 60 * 24 * 365; // seconds
const MAX_TRIALS = 200; // a cookie holds about 4 KB, which is roughly 300 trial IDs

// Runs on the server when the watchlist form is submitted. It is reachable by a direct POST too, so check everything.
export async function saveWatchlist(form: FormData) {
    const chosen: Record<WatchKind, string[]> = {
        sponsors: form.getAll("sponsors").map(String),
        drugs: form.getAll("drugs").map(String),
    // The text box takes IDs separated by spaces, commas or new lines, in any letter case.
        trials: String(form.get("trials") ?? "").toUpperCase().split(/[\s,]+/).slice(0, MAX_TRIALS),
    };

    const store = await cookies();
    for (const kind of Object.keys(chosen) as WatchKind[]) {
        const ids = [...new Set(chosen[kind].filter(VALID[kind]))]; // a Set drops duplicates
        store.set(`watch-${kind}`, ids.join(","), { maxAge: ONE_YEAR, httpOnly: true, sameSite: "lax", path: "/" });
    }
    redirect("/changes?mine=1");
}