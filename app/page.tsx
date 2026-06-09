"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import { getSession, saveSession } from "@/lib/session";
import { getUserById } from "@/services/api";
import { toast } from "sonner";
import type { ApiError } from "@/types";
import Image from "next/image";

// NOTA: O backend do MVP não possui endpoint de login com autenticação JWT.
// Este formulário simula o login buscando o usuário por e-mail (workaround para o Hackathon).
// Quando o endpoint POST /api/auth/login for criado, substituir a lógica abaixo.

export default function LandingPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Se já logado, redireciona
  useEffect(() => {
    if (getSession()) router.replace("/dashboard");
  }, [router]);

  // WORKAROUND: usa o ID do usuário salvo em sessão anterior para reautenticar.
  // No MVP real, substituir por chamada ao endpoint de login.
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Tenta recuperar sessão de um cadastro anterior pela sessionStorage de rota
      // (usuário volta à home após registrar)
      toast.info("No MVP, acesse a plataforma primeiro pelo cadastro.", {
        description: "Após criar sua conta, você é redirecionado automaticamente.",
        action: {
          label: "Cadastrar",
          onClick: () => router.push("/register"),
        },
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <Logo />
        <Button variant="outline" size="sm" onClick={() => router.push("/register")}>
          Criar conta
        </Button>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row">
        {/* Hero */}
        <section className="flex-1 flex flex-col justify-center px-8 py-16 lg:px-16 lg:max-w-lg">
          <div className="space-y-6 max-w-sm">
            <div className="space-y-3">
              <p className="text-sm font-medium text-primary uppercase tracking-wider">
                Conecta Tech
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
                Tecnologia como caminho para transformar vidas
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                Conectamos jovens de periferia a profissionais experientes de TI
                que acreditam que o conhecimento precisa chegar a todos.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="flex-1"
                onClick={() => router.push("/register")}
              >
                Começar agora
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              {[
                { label: "Mentores", value: "+" },
                { label: "Mentorados", value: "+" },
                { label: "Mentorias", value: "+" },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <p className="text-2xl font-semibold">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Imagem / Login */}
        <section className="flex-1 bg-muted/30 flex items-center justify-center p-8 lg:p-16">
          <div className="w-full max-w-sm space-y-6">
            <div>
              <h2 className="text-lg font-semibold">Entrar na plataforma</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Ou{" "}
                <a
                  href="/register"
                  className="text-primary underline underline-offset-4 hover:no-underline"
                >
                  crie sua conta gratuitamente
                </a>
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="voce@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Entrando…" : "Entrar"}
              </Button>
            </form>

            <p className="text-xs text-center text-muted-foreground">
              MVP do Hackathon — autenticação completa em breve.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
