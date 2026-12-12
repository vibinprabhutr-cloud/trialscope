import { cookies } from "next/headers";
import { DRUGS } from "@/lib/drugs";
import { SPONSORS } from "@/lib/sponsors";

// What a visitor watches, kept as three cookies in their own browser, so the database stays read-only.
export type Watchlist = { trials: string[]; sponsors: string[]; drugs: string[] };
export type WatchKind = keyof Watchlist;

// Anyone can edit their cookies or post to the form directly, so only values this app knows are kept.
export const VALID: Record<WatchKind, (id: string) => boolean> = {
    trials: (id) => /^NCT\d{8}$/.test(id),
    sponsors: (id) => SPONSORS.some((s) => s.slug === id),
    drugs: (id) => DRUGS.some((d) => d.slug === id),
};

export async function getWatchlist(): Promise<Watchlist> {
    const store = await cookies();
    const read = (kind: WatchKind) => (store.get(`watch-${kind}`)?.value ?? "").split(",").filter(VALID[kind]);
    return { trials: read("trials"), sponsors: read("sponsors"), drugs: read("drugs") };
}