// Trials name the same drug in many ways: generic name, brand names, development codes.
// Each group lists those names. Groups are in alphabetical order for the search dropdown.
// Aliases use only letters, digits, spaces and hyphens, because they are joined into a regular expression.
export type Drug = { slug: string; name: string; aliases: string[] };

export const DRUGS: Drug[] = [
    { slug: "amycretin", name: "Amycretin", aliases: ["amycretin", "nnc0487-0111"] },
    { slug: "bupropion", name: "Bupropion", aliases: ["bupropion", "contrave", "mysimba"] },
    { slug: "cagrilintide", name: "Cagrilintide", aliases: ["cagrilintide", "cagrisema", "nnc0174-0833"] },
    { slug: "dulaglutide", name: "Dulaglutide", aliases: ["dulaglutide", "trulicity"] },
    { slug: "eloralintide", name: "Eloralintide", aliases: ["eloralintide", "ly3841136"] },
    { slug: "exenatide", name: "Exenatide", aliases: ["exenatide", "byetta", "bydureon"] },
    { slug: "liraglutide", name: "Liraglutide", aliases: ["liraglutide", "saxenda", "victoza"] },
    { slug: "lorcaserin", name: "Lorcaserin", aliases: ["lorcaserin", "belviq"] },
    { slug: "maridebart-cafraglutide", name: "Maridebart cafraglutide", aliases: ["maridebart cafraglutide", "maritide", "amg 133"] },
    { slug: "mazdutide", name: "Mazdutide", aliases: ["mazdutide", "ibi362", "ly3305677"] },
    { slug: "metformin", name: "Metformin", aliases: ["metformin", "glucophage"] },
    { slug: "naltrexone", name: "Naltrexone", aliases: ["naltrexone", "contrave", "mysimba"] },
    { slug: "orforglipron", name: "Orforglipron", aliases: ["orforglipron", "ly3502970"] },
    { slug: "orlistat", name: "Orlistat", aliases: ["orlistat", "xenical", "alli"] },
    { slug: "phentermine", name: "Phentermine", aliases: ["phentermine", "qsymia", "vi-0521"] },
    { slug: "retatrutide", name: "Retatrutide", aliases: ["retatrutide", "ly3437943"] },
    { slug: "rimonabant", name: "Rimonabant", aliases: ["rimonabant", "acomplia", "sr141716"] },
    { slug: "semaglutide", name: "Semaglutide", aliases: ["semaglutide", "wegovy", "ozempic", "rybelsus", "cagrisema"] },
    { slug: "setmelanotide", name: "Setmelanotide", aliases: ["setmelanotide", "imcivree", "rm-493"] },
    { slug: "sibutramine", name: "Sibutramine", aliases: ["sibutramine", "meridia", "reductil"] },
    { slug: "survodutide", name: "Survodutide", aliases: ["survodutide", "bi 456906"] },
    { slug: "tirzepatide", name: "Tirzepatide", aliases: ["tirzepatide", "mounjaro", "zepbound", "ly3298176"] },
    { slug: "topiramate", name: "Topiramate", aliases: ["topiramate", "qsymia", "vi-0521"] },
];

// A PostgreSQL regular expression that matches any alias as a whole word (\m = word start, \M = word end).
export function drugPattern(drug: Drug) {
    return `\\m(${drug.aliases.join("|")})\\M`;
}