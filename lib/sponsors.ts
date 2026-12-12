// ClinicalTrials.gov files each trial under the exact name the sponsor registered with.
// Some companies also register through subsidiaries, so each group lists every name it uses.
// Names must match the database character for character: copy them from psql, don't retype them.
export type Sponsor = { slug: string; name: string; registeredAs: string[] };

export const SPONSORS: Sponsor[] = [
    { slug: "amgen", name: "Amgen", registeredAs: ["Amgen"] },
    { slug: "astrazeneca", name: "AstraZeneca", registeredAs: ["AstraZeneca", "MedImmune LLC"] },
    { slug: "boehringer-ingelheim", name: "Boehringer Ingelheim", registeredAs: ["Boehringer Ingelheim"] },
    { slug: "eli-lilly", name: "Eli Lilly", registeredAs: ["Eli Lilly and Company"] },
    { slug: "gsk", name: "GSK", registeredAs: ["GlaxoSmithKline", "35Pharma Inc., a GSK company"] },
    {
        slug: "innovent",
        name: "Innovent Biologics",
        registeredAs: [
        "Innovent Biologics (Suzhou) Co. Ltd.",
        "Innovent Biologics Technology Limited (Shanghai R&D Center)",
        ],
    },
    {
        slug: "merck",
        name: "Merck (MSD)",
        registeredAs: [
        "Merck Sharp & Dohme LLC",
        "Terns, Inc., a subsidiary of Merck & Co., Inc. (Rahway, New Jersey USA)",
        ],
    },
    { slug: "novo-nordisk", name: "Novo Nordisk", registeredAs: ["Novo Nordisk A/S "] },
    { slug: "pfizer", name: "Pfizer", registeredAs: ["Pfizer", "Wyeth is now a wholly owned subsidiary of Pfizer"] },
    { slug: "rhythm", name: "Rhythm Pharmaceuticals", registeredAs: ["Rhythm Pharmaceuticals, Inc."] },
    { slug: "roche", name: "Roche", registeredAs: ["Hoffmann-La Roche", "Genentech, Inc."] },
    { slug: "sanofi", name: "Sanofi", registeredAs: ["Sanofi"] },
    {
        slug: "structure-therapeutics",
        name: "Structure Therapeutics",
        registeredAs: [
        "Gasherbrum Bio, Inc., a wholly owned subsidiary of Structure Therapeutics",
        "Aconcagua Bio, Inc. a wholly owned subsidiary of Structure Therapeutics",
        ],
    },
    { slug: "viking", name: "Viking Therapeutics", registeredAs: ["Viking Therapeutics, Inc."] },
    { slug: "zealand-pharma", name: "Zealand Pharma", registeredAs: ["Zealand Pharma"] },
    ];