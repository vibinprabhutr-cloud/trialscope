import { describe, expect, it } from "vitest";
import { SPONSORS } from "@/lib/sponsors";

describe("SPONSORS", () => {
    it("gives every company a different slug", () => {
        const slugs = SPONSORS.map((s) => s.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
    });

    it("uses slugs that are safe in a web address", () => {
        for (const s of SPONSORS) expect(s.slug).toMatch(/^[a-z0-9-]+$/);
    });

    it("has no spaces at either end of a registered name", () => {
        // The pages match names exactly, so "Pfizer " would quietly find no trials.
        for (const name of SPONSORS.flatMap((s) => s.registeredAs)) expect(name).toBe(name.trim());
    });

    it("lists each registered name under one company only", () => {
        const names = SPONSORS.flatMap((s) => s.registeredAs);
        expect(new Set(names).size).toBe(names.length);
    });
});