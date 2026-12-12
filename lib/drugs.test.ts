import { describe, expect, it } from "vitest";
import { DRUGS, drugPattern } from "@/lib/drugs";

describe("DRUGS", () => {
    it("gives every drug a different slug", () => {
        const slugs = DRUGS.map((d) => d.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
    });

    it("is in alphabetical order, for the search dropdown", () => {
        const names = DRUGS.map((d) => d.name);
        expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    });

    it("always searches for the generic name", () => {
        for (const d of DRUGS) expect(d.aliases).toContain(d.name.toLowerCase());
    });

    it("uses only characters that are safe inside a regular expression", () => {
        // A bracket or a dot in an alias would change what the pattern matches.
        for (const alias of DRUGS.flatMap((d) => d.aliases)) expect(alias).toMatch(/^[a-z0-9 -]+$/);
    });
});

describe("drugPattern", () => {
    it("matches any alias as a whole word", () => {
        const semaglutide = DRUGS.find((d) => d.slug === "semaglutide")!;
        expect(drugPattern(semaglutide)).toBe("\\m(semaglutide|wegovy|ozempic|rybelsus|cagrisema)\\M");
    });
});