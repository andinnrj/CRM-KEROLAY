import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import agenciaOFPLogo from "@/assets/agencia-ofp-logo.png";
import { trackingSupabase } from "@/lib/tracking-supabase";
import { useTrackingAuth } from "@/lib/use-tracking-auth";

export const Route = createFileRoute("/analytics-login")({
  head: () => ({ meta: [{ title: "Login Analytics — Agência OFP" }] }),
  component: AnalyticsLogin,
});

function AnalyticsLogin() {
  const navigate = useNavigate();
  const { session, loading } = useTrackingAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && session) navigate({ to: "/analytics" });
  }, [session, loading, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErr(null);
    setMsg(null);

    if (mode === "signin") {
      const { error } = await trackingSupabase.auth.signInWithPassword({ email, password });
      setSubmitting(false);
      if (error) setErr(error.message);
      else navigate({ to: "/analytics" });
    } else {
      const { data, error } = await trackingSupabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? window.location.origin + "/analytics" : undefined,
        },
      });
      setSubmitting(false);
      if (error) {
        setErr(error.message);
      } else if (data.session) {
        navigate({ to: "/analytics" });
      } else {
        setMsg("Conta criada. Verifique o e-mail para confirmar antes de entrar.");
        setMode("signin");
      }
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[var(--gradient-soft)] px-4">
      <Card className="w-full max-w-md p-8 shadow-[var(--shadow-soft)] border-border">
        <div className="flex items-center gap-2 mb-6">
          <div className="grid place-items-center h-9 w-9 rounded-lg overflow-hidden">
            <img
              src={agenciaOFPLogo}
              alt="Agência OFP"
              className="h-8 w-8 object-contain"
              width={32}
              height={32}
            />
          </div>
          <div>
            <div className="font-display text-lg font-semibold">Agência OFP</div>
            <div className="text-xs text-muted-foreground">Analytics do site</div>
          </div>
        </div>

        <Tabs
          value={mode}
          onValueChange={(v) => {
            setMode(v as "signin" | "signup");
            setErr(null);
            setMsg(null);
          }}
        >
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="signin">Entrar</TabsTrigger>
            <TabsTrigger value="signup">Cadastrar</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="mt-6">
            <h1 className="font-display text-2xl font-semibold mb-1">Entrar</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Acesse o painel de tracking da Agência OFP.
            </p>
          </TabsContent>
          <TabsContent value="signup" className="mt-6">
            <h1 className="font-display text-2xl font-semibold mb-1">Criar conta</h1>
            <p className="text-sm text-muted-foreground mb-6">Cadastre um novo acesso ao painel.</p>
          </TabsContent>
        </Tabs>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              minLength={6}
            />
          </div>
          {err && <div className="text-sm text-destructive">{err}</div>}
          {msg && <div className="text-sm text-[color:var(--color-success)]">{msg}</div>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting
              ? mode === "signin"
                ? "Entrando…"
                : "Criando…"
              : mode === "signin"
                ? "Entrar"
                : "Criar conta"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
