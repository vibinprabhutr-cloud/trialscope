import { describe, expect, it } from "vitest";
import { VALID } from "@/lib/watchlist";

// These checks are all that stands between an edited cookie or a hand-made POST and the database query.
describe("VALID", () => {
    it("accepts trial IDs of NCT and exactly eight digits", () => {
        expect(VALID.trials("NCT06584916")).toBe(true);
        expect(VALID.trials("NCT0658491")).toBe(false);
        expect(VALID.trials("NCT065849160")).toBe(false);
        expect(VALID.trials("nct06584916")).toBe(false); // the form upper-cases before checking
        expect(VALID.trials("banana")).toBe(false);
        expect(VALID.trials("")).toBe(false);
    });

    it("accepts only sponsors this app knows", () => {
        expect(VALID.sponsors("novo-nordisk")).toBe(true);
        expect(VALID.sponsors("evil-corp")).toBe(false);
        expect(VALID.sponsors("toString")).toBe(false);
    });

    it("accepts only drugs this app knows", () => {
        expect(VALID.drugs("semaglutide")).toBe(true);
        expect(VALID.drugs("Semaglutide")).toBe(false);
        expect(VALID.drugs("<script>")).toBe(false);
    });
});