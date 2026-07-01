import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Acesso — Agência OFP" }] }),
  component: AuthPage,
});

// Map username -> internal email (Supabase auth requires an email).
const USER_MAP: Record<string, string> = {
  ADMKEKO: "admkeko@whitefairy.local",
  GESTAO: "gestao@agenciaofp.com",
  "GESTAO@AGENCIAOFP.COM": "gestao@agenciaofp.com",
};

function AuthPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/vendas/$plataforma", params: { plataforma: "privacy" } });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const raw = username.trim();
      const email = raw.includes("@") ? raw.toLowerCase() : USER_MAP[raw.toUpperCase()];
      if (!email) throw new Error("Usuário não autorizado");

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      toast.success("Bem-vinda!");
      navigate({ to: "/vendas/$plataforma", params: { plataforma: "privacy" } });
    } catch (err) {
      toast.error("Acesso negado", { description: err instanceof Error ? err.message : "Falha" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm p-6 space-y-4 shadow-[var(--shadow-glow)]">
        <div>
          <h1 className="font-display text-xl font-semibold">Entrar</h1>
          <p className="text-xs text-muted-foreground">Acesso restrito ao painel Agência OFP.</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="username">Usuário</Label>
            <Input
              id="username"
              type="text"
              autoCapitalize="characters"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Aguarde..." : "Entrar"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
