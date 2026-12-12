import { describe, expect, it } from "vitest";
import { dateLabel, describeChange, words, type Change } from "@/lib/changes";

// A change with every field filled in, so each test only spells out what it is about.
function change(fields: Partial<Change>): Change {
    return {
        nct_id: "NCT00000001",
        field: "status",
        old_value: null,
        new_value: null,
        detected_at: new Date("2026-12-12T09:00:00Z"),
        title: "A test trial",
        sponsor_name: "Test Sponsor",
        status: null,
        phase: null,
        ...fields,
    };
}

describe("describeChange", () => {
    it("shows a status change in words", () => {
        const c = change({ field: "status", old_value: "RECRUITING", new_value: "ACTIVE_NOT_RECRUITING" });
        expect(describeChange(c)).toBe("Recruiting → Active Not Recruiting");
    });

    it("shows dates as short US dates", () => {
        const c = change({ field: "completion_date", old_value: "2028-11-01", new_value: "2026-11-06" });
        expect(describeChange(c)).toBe("Nov 1, 2028 → Nov 6, 2026");
    });

    it("shows phases with their labels", () => {
        const c = change({ field: "phase", old_value: "PHASE3", new_value: "PHASE4" });
        expect(describeChange(c)).toBe("Phase 3 → Phase 4");
    });

    it("shows enrollment numbers as they are", () => {
        expect(describeChange(change({ field: "enrollment", old_value: "40", new_value: "30" }))).toBe("40 → 30");
    });

    it("shows a missing old value as a dash", () => {
        expect(describeChange(change({ field: "status", new_value: "RECRUITING" }))).toBe("— → Recruiting");
    });

    it("describes a new trial by its current phase and status", () => {
        const c = change({ field: "added", phase: "PHASE1", status: "NOT_YET_RECRUITING" });
        expect(describeChange(c)).toBe("Phase 1, Not Yet Recruiting");
    });

    it("says whether results were posted or removed", () => {
        expect(describeChange(change({ field: "has_results", old_value: "false", new_value: "true" }))).toBe("Results posted");
        expect(describeChange(change({ field: "has_results", old_value: "true", new_value: "false" }))).toBe("Results removed");
    });

    it("marks removed trials", () => {
        expect(describeChange(change({ field: "removed" }))).toBe("Removed");
    });
});

describe("words", () => {
    it("turns a database code into capitalised words", () => {
        expect(words("ENROLLING_BY_INVITATION")).toBe("Enrolling By Invitation");
    });
});

describe("dateLabel", () => {
    it("keeps the same day whatever the server's time zone", () => {
        // The tests run on New York time (see vitest.config.mts). Without timeZone: "UTC" this gives Dec 13.
        expect(dateLabel("2026-12-14")).toBe("Dec 14, 2026");
    });
});