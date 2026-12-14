import type { Regla } from "../../../supabase/functions/_shared/skil/timabil.ts";

const r = (tegund: string, lykill: string, gildi: unknown): Regla => ({
  tegund, lykill, gildi, gildir_fra: "2026-01-01", gildir_til: "2026-12-31",
});

// Sömu gildi og í supabase/migrations/20261214120000_skil.sql
export const reglur2026: Regla[] = [
  r("vsk", "vsk_gjalddagi", { dagur: 5, manudir_eftir: 2 }),
  r("vsk", "vsk_arsskil", { mork: 4000000, manudur: 2, dagur: 5 }),
  r("vsk", "vsk_threp", { almennt: 0.24, laegra: 0.11 }),
  r("laun", "laun_eindagi", { dagur: 15, manudir_eftir: 1 }),
  r("laun", "stadgreidsla", {
    threp: [{ ad: 498122, hlutfall: 0.3149 }, { ad: 1398450, hlutfall: 0.3799 }, { ad: null, hlutfall: 0.4629 }],
    personuafslattur: 72492,
  }),
  r("laun", "tryggingagjald", { hlutfall: 0.0635 }),
  r("laun", "lifeyrir", { launthegi: 0.04, launagreidandi: 0.115 }),
  r("arlegt", "arlegt", {
    aaetlad: true,
    launamidar: { manudur: 1, dagur: 20 },
    skattframtal: { manudur: 5, dagur: 31 },
    arsreikningur: { manudur: 8, dagur: 31 },
  }),
];
