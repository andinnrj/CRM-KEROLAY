import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  CreditCard,
  Users,
  Banknote,
  Sparkles,
  Share2,
  Megaphone,
  CalendarDays,
  FileText,
  Bell,
  Search,
  Flame,
  Activity,
  Twitter,
  Instagram,
  Send,
  Youtube,
  Music2,
  Monitor,
  Film,
  Globe2,
  MousePointerClick,
  LogOut,
  ChevronDown,
  ChevronRight,
  Menu,
  Target,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { useTrackingAuth } from "@/lib/use-tracking-auth";
import { trackingSupabase } from "@/lib/tracking-supabase";
import { useState, useMemo, useEffect } from "react";
import type { ReactNode } from "react";
// NOTE: previously "@/assets/agencia-ofp-logo.png.asset.json" — Lovable's proprietary
// asset-CDN scheme, which only resolves inside Lovable's infra. Replaced with a normal
// Vite static asset import. You must place the real PNG file at
// src/assets/agencia-ofp-logo.png (download it from the Lovable editor) for this to work.
import agenciaOFPLogo from "@/assets/agencia-ofp-logo.png";

type NavItem = { to: string; label: string; icon: React.ComponentType<{ className?: string }> };
type NavGroup = { label: string; items: NavItem[] };

const groups: NavGroup[] = [
  {
    label: "Visão geral",
    items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Financeiro",
    items: [
      { to: "/receitas", label: "Receitas", icon: Wallet },
      { to: "/gastos", label: "Gastos", icon: Receipt },
      { to: "/assinaturas", label: "Assinaturas", icon: CreditCard },
    ],
  },
  {
    label: "Equipe",
    items: [
      { to: "/funcionarios", label: "Funcionários", icon: Users },
      { to: "/pagamentos", label: "Folha", icon: Banknote },
      { to: "/eletronicos", label: "Eletrônicos", icon: Monitor },
    ],
  },
  {
    label: "Operação",
    items: [
      { to: "/plataformas", label: "Plataformas", icon: Sparkles },
      { to: "/redes-sociais", label: "Redes sociais", icon: Share2 },
    ],
  },
  {
    label: "Plataformas",
    items: [
      { to: "/vendas/privacy", label: "Privacy VIP", icon: Sparkles },
      { to: "/vendas/privacy-free", label: "Privacy Free", icon: Sparkles },
      { to: "/vendas/onlyfans", label: "OnlyFans", icon: Flame },
      { to: "/vendas/onlyfans-free", label: "Onlyfans Free", icon: Flame },
      { to: "/vendas/closefans", label: "CloseFans", icon: Sparkles },
      { to: "/vendas/closefans-telegram", label: "CloseFans Telegram", icon: Send },
      { to: "/vendas/fatalfans", label: "FatalFans", icon: Flame },
      { to: "/vendas/telegram", label: "Telegram Vibx", icon: Send },
    ],
  },
  {
    label: "Marketing",
    items: [
      { to: "/campanhas", label: "Campanhas", icon: Megaphone },
      { to: "/conteudo", label: "Calendário", icon: CalendarDays },
      { to: "/videos", label: "Vídeos que vendem", icon: Film },
    ],
  },
  {
    label: "Gestão",
    items: [
      { to: "/metas", label: "Metas", icon: Target },
      { to: "/documentos", label: "Documentos", icon: FileText },
    ],
  },
  {
    label: "Tráfego digital",
    items: [
      { to: "/botoes/total", label: "Clique de botões", icon: MousePointerClick },
      { to: "/analytics/total", label: "Métricas do site", icon: Activity },
      { to: "/trafego-digital/twitter", label: "Twitter", icon: Twitter },
      { to: "/trafego-digital/instagram", label: "Instagram", icon: Instagram },
      { to: "/trafego-digital/tiktok", label: "TikTok", icon: Music2 },
      { to: "/trafego-digital/kwai", label: "Kwai", icon: Film },
      { to: "/trafego-digital/youtube", label: "YouTube", icon: Youtube },
    ],
  },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { session } = useTrackingAuth();

  const activeGroup = useMemo(() => {
    return groups.find((g) => g.items.some((it) => pathname === it.to))?.label ?? null;
  }, [pathname]);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    groups.forEach((g) => {
      initial[g.label] = true;
    });
    return initial;
  });

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-sidebar-border shrink-0">
        <div className="grid place-items-center h-10 w-10 rounded-xl overflow-hidden">
          <img
            src={agenciaOFPLogo}
            alt="Agência OFP"
            className="h-9 w-9 object-contain"
            width={36}
            height={36}
          />
        </div>
        <div className="leading-tight">
          <div className="font-display text-lg font-semibold tracking-tight">Agência OFP</div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Painel de gestão
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {groups.map((g) => {
          const isOpen = openGroups[g.label] ?? true;
          return (
            <div key={g.label}>
              <button
                onClick={() => toggleGroup(g.label)}
                className="flex items-center justify-between w-full px-2 mb-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground hover:text-sidebar-foreground transition-colors"
              >
                <span>{g.label}</span>
                {isOpen ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )}
              </button>
              {isOpen && (
                <ul className="space-y-0.5">
                  {g.items.map((it) => {
                    const active = pathname === it.to;
                    const Icon = it.icon;
                    return (
                      <li key={it.to}>
                        <Link
                          to={it.to}
                          onClick={onNavigate}
                          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors ${
                            active
                              ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                              : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground"}`}
                          />
                          {it.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
      <div className="p-3 border-t border-sidebar-border space-y-1 shrink-0">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {session?.user?.email?.slice(0, 2).toUpperCase() ?? "KC"}
            </AvatarFallback>
          </Avatar>
          <div className="text-sm leading-tight min-w-0">
            <div className="font-medium truncate">{session?.user?.email ?? "Agência OFP"}</div>
            <div className="text-xs text-muted-foreground">
              {session ? "Logado" : "Administradora"}
            </div>
          </div>
        </div>
        {session && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent/60"
            onClick={async () => {
              await trackingSupabase.auth.signOut();
              onNavigate?.();
              navigate({ to: "/analytics-login" });
            }}
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        )}
      </div>
    </>
  );
}

export function AppShell({
  children,
  title,
  subtitle,
  actions,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen w-full bg-[var(--gradient-soft)]">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-sidebar">
        <SidebarContent />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 md:gap-4 border-b border-border bg-background/80 backdrop-blur px-3 md:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden shrink-0"
                aria-label="Abrir menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 bg-sidebar flex flex-col">
              <SheetHeader className="sr-only">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar…"
              className="pl-9 bg-secondary/60 border-transparent focus-visible:bg-background"
            />
          </div>
          <MonthSelector />

          <ThemeToggle />
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-primary" />
          </Button>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-2xl md:text-4xl font-semibold tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-muted-foreground max-w-xl">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex gap-2">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

const MONTHS_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const DASHBOARD_MONTH_KEY = "dashboard-month";

function buildMonthOptions() {
  const now = new Date();
  const opts: { value: string; label: string }[] = [];
  // 18 meses passados + mês atual + 6 futuros
  for (let i = -18; i <= 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = `${MONTHS_PT[d.getMonth()]} · ${d.getFullYear()}`;
    opts.push({ value, label });
  }
  return opts.reverse();
}

export function useDashboardMonth() {
  const [month, setMonthState] = useState<string>(() => {
    if (typeof window === "undefined") {
      const n = new Date();
      return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
    }
    const stored = window.localStorage.getItem(DASHBOARD_MONTH_KEY);
    if (stored) return stored;
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
  });
  useEffect(() => {
    const handler = (e: Event) => {
      const value = (e as CustomEvent<string>).detail;
      if (value) setMonthState(value);
    };
    window.addEventListener("dashboard-month-change", handler);
    return () => window.removeEventListener("dashboard-month-change", handler);
  }, []);
  return month;
}

function MonthSelector() {
  const options = useMemo(() => buildMonthOptions(), []);
  const [value, setValue] = useState<string>(() => {
    if (typeof window === "undefined") return options[0]?.value ?? "";
    return (
      window.localStorage.getItem(DASHBOARD_MONTH_KEY) ??
      options.find((o) => {
        const n = new Date();
        return o.value === `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
      })?.value ??
      options[0]?.value ??
      ""
    );
  });

  const onChange = (v: string) => {
    setValue(v);
    window.localStorage.setItem(DASHBOARD_MONTH_KEY, v);
    window.dispatchEvent(new CustomEvent("dashboard-month-change", { detail: v }));
  };

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="hidden md:inline-flex w-[180px] h-8 border-border bg-background">
        <CalendarDays className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-72">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
