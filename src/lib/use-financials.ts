import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEntityList } from "@/lib/use-entity-list";
import { gastos as gastosSeed, assinaturas as assinaturasSeed } from "@/lib/mock-data";

export type PlataformaSlug =
  | "privacy"
  | "privacy-free"
  | "onlyfans"
  | "onlyfans-free"
  | "closefans"
  | "closefans-telegram"
  | "fatalfans"
  | "telegram";

export const PLATAFORMA_LABELS: Record<PlataformaSlug, string> = {
  privacy: "Privacy VIP",
  "privacy-free": "Privacy Free",
  onlyfans: "OnlyFans",
  "onlyfans-free": "OnlyFans Free",
  closefans: "CloseFans",
  "closefans-telegram": "CloseFans Telegram",
  fatalfans: "FatalFans",
  telegram: "Telegram Vibx",
};

const PLATAFORMA_KEYS = Object.keys(PLATAFORMA_LABELS) as PlataformaSlug[];

type VendaRow = {
  data: string;
  plataforma: PlataformaSlug;
  valor_venda: number;
  comissao: number;
};

function monthKey(d: string) {
  return d.slice(0, 7);
}

function ymToLabel(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1, 1));
  const mes = d.toLocaleDateString("pt-BR", { month: "short", timeZone: "UTC" }).replace(".", "");
  const yy = String(y).slice(2);
  return `${mes.charAt(0).toUpperCase() + mes.slice(1)}/${yy}`;
}

function currentMonthYM() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function useFinancials() {
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setUserId(s?.user?.id ?? null),
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  // Only fetch the last 6 months — that's all the dashboard needs.
  const sinceISO = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 5);
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  }, []);

  const vendasQ = useQuery({
    queryKey: ["financials-vendas-6m", userId, sinceISO],
    enabled: !!userId,
    staleTime: 2 * 60_000,
    gcTime: 10 * 60_000,
    queryFn: async (): Promise<VendaRow[]> => {
      const todas: VendaRow[] = [];
      const pageSize = 1000;
      for (let from = 0; ; from += pageSize) {
        const { data, error } = await supabase
          .from("plataforma_vendas")
          .select("data,plataforma,valor_venda,comissao")
          .gte("data", sinceISO)
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data?.length) break;
        todas.push(...(data as VendaRow[]));
        if (data.length < pageSize) break;
      }
      return todas;
    },
  });

  const { items: gastosItems } = useEntityList("gastos", gastosSeed);
  const { items: assinaturasItems } = useEntityList("assinaturas", assinaturasSeed);

  const vendas = vendasQ.data;

  return useMemo(() => {
    const rows = vendas ?? [];
    const currentYM = currentMonthYM();
    const prevYM = shiftMonth(currentYM, -1);

    // Single pass: por mês, por plataforma×mês
    const comissaoByMonth = new Map<string, number>();
    const vendaBrutaByMonth = new Map<string, number>();
    const comissaoByPlatMonth = new Map<string, number>(); // key = `${plat}|${ym}`

    for (const v of rows) {
      const ym = monthKey(v.data);
      const com = Number(v.comissao || 0);
      comissaoByMonth.set(ym, (comissaoByMonth.get(ym) ?? 0) + com);
      vendaBrutaByMonth.set(ym, (vendaBrutaByMonth.get(ym) ?? 0) + Number(v.valor_venda || 0));
      const k = `${v.plataforma}|${ym}`;
      comissaoByPlatMonth.set(k, (comissaoByPlatMonth.get(k) ?? 0) + com);
    }

    const getPlat = (plat: PlataformaSlug, ym: string) =>
      comissaoByPlatMonth.get(`${plat}|${ym}`) ?? 0;

    const gastosMes = gastosItems
      .filter((g) => monthKey(g.data) === currentYM)
      .reduce((s, g) => s + Number(g.valor || 0), 0);
    const gastosMesAnt = gastosItems
      .filter((g) => monthKey(g.data) === prevYM)
      .reduce((s, g) => s + Number(g.valor || 0), 0);
    const assinaturasMensal = assinaturasItems
      .filter((a) => (a.status ?? "Ativa") === "Ativa")
      .reduce((s, a) => s + Number(a.valor || 0), 0);

    const receitaMes = comissaoByMonth.get(currentYM) ?? 0;
    const receitaMesAnt = comissaoByMonth.get(prevYM) ?? 0;
    const lucroLiquido = receitaMes - gastosMes - assinaturasMensal;
    const lucroLiquidoAnt = receitaMesAnt - gastosMesAnt - assinaturasMensal;

    const receitaPorPlataforma = PLATAFORMA_KEYS.map((k) => ({
      name: PLATAFORMA_LABELS[k],
      value: getPlat(k, currentYM),
    })).filter((p) => p.value > 0);

    const last6: string[] = [];
    for (let i = 5; i >= 0; i--) last6.push(shiftMonth(currentYM, -i));

    const receitaPorMesCategoria = last6.map((ym) => {
      const row: Record<string, number | string> = { mes: ymToLabel(ym) };
      let total = 0;
      for (const k of PLATAFORMA_KEYS) {
        const v = getPlat(k, ym);
        row[PLATAFORMA_LABELS[k]] = v;
        total += v;
      }
      row.total = total;
      return row as { mes: string; total: number } & Record<string, number | string>;
    });

    const last3 = [shiftMonth(currentYM, 0), shiftMonth(currentYM, -1), shiftMonth(currentYM, -2)];
    const comparativoPeriodos = last3.map((ym, i) => {
      const valor = comissaoByMonth.get(ym) ?? 0;
      if (i === 0) return { mes: ymToLabel(ym), valor, delta: null as number | null };
      const ref = comissaoByMonth.get(last3[0]) ?? 0;
      const delta = valor === 0 ? 0 : Math.round(((ref - valor) / valor) * 1000) / 10;
      return { mes: ymToLabel(ym), valor, delta };
    });

    const comparativoPlataformas = PLATAFORMA_KEYS.map((k) => ({
      plataforma: PLATAFORMA_LABELS[k],
      receitaAnt: getPlat(k, prevYM),
      receitaAtual: getPlat(k, currentYM),
    }));

    return {
      loading: vendasQ.isLoading,
      receitaMes,
      receitaMesAnt,
      lucroLiquido,
      lucroLiquidoAnt,
      gastosMes,
      gastosMesAnt,
      assinaturasMensal,
      receitaPorPlataforma,
      receitaPorMesCategoria,
      comparativoPeriodos,
      comparativoPlataformas,
      vendaBrutaMes: vendaBrutaByMonth.get(currentYM) ?? 0,
      currentMonthLabel: ymToLabel(currentYM),
      prevMonthLabel: ymToLabel(prevYM),
      platformLabels: PLATAFORMA_KEYS.map((k) => PLATAFORMA_LABELS[k]),
    };
  }, [vendas, gastosItems, assinaturasItems, vendasQ.isLoading]);
}
