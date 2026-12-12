import { PHASES } from "@/lib/phases";

// One row of trial_changes, joined with the trial's current facts (null if the trial is no longer listed).
export type Change = {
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

// Turns one stored change into words, e.g. "Recruiting → Completed" or "Jun 1, 2026 → Dec 1, 2026".
export function describeChange(c: Change) {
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
export function words(code: string) {
    return code.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

// "2026-12-14" -> "Dec 14, 2026". UTC, so the server's own time zone can't shift the day.
export function dateLabel(isoDate: string) {
    return new Date(isoDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}