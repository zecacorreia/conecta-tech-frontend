"use client";

// =============================================================================
// app/dashboard/page.tsx
// Lê a sessão do localStorage e renderiza:
//   - <MenteeView /> para usuários com role MENTEE
//   - <MentorView /> para usuários com role MENTOR
//
// Ao montar, re-valida o usuário no back-end e, para MENTORs, já carrega
// as solicitações recebidas via GET /api/mentorships?mentorId=
// =============================================================================

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getSession, clearSession } from "@/lib/session";
import { getUserById, getMentorshipsByMentor } from "@/services/api";
import { MenteeView } from "@/components/MenteeView";
import { MentorView } from "@/components/MentorView";
import type { SessionUser, MentorshipRequest } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [mentorRequests, setMentorRequests] = useState<MentorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const initialize = useCallback(async () => {
    // 1. Lê sessão do localStorage
    const s = getSession();
    if (!s) {
      router.replace("/");
      return;
    }
    setSession(s);

    try {
      // 2. Re-valida que o usuário ainda existe no back-end
      await getUserById(s.id);

      // 3. Se for MENTOR, carrega as solicitações recebidas
      if (s.role === "MENTOR") {
        try {
          const requests = await getMentorshipsByMentor(s.id);
          setMentorRequests(requests);
        } catch {
          // Não bloqueia o dashboard — exibe lista vazia com aviso
          setError("Não foi possível carregar as solicitações de mentoria.");
        }
      }
    } catch {
      // Usuário não encontrado no back-end → sessão inválida → logout
      clearSession();
      router.replace("/");
      return;
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    initialize();
  }, [initialize]);

  function handleLogout() {
    clearSession();
    router.push("/");
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            border: "3px solid #e5e7eb",
            borderTop: "3px solid #2563eb",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p style={{ color: "#888", fontSize: 14 }}>Carregando…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!session) return null;

  // ── Dashboard ─────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#f9fafb" }}>
      {/* Header */}
      <header
        style={{
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div>
          <span style={{ fontWeight: 700, fontSize: 18, color: "#2563eb" }}>
            Conecta Tech
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontWeight: 500, fontSize: 14 }}>{session.name}</p>
            <p style={{ margin: 0, fontSize: 12, color: "#888" }}>
              {session.role === "MENTOR" ? "Mentor" : "Mentorado"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: "6px 14px",
              border: "1px solid #d1d5db",
              borderRadius: 6,
              background: "#fff",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Sair
          </button>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "32px 24px",
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
            {session.role === "MENTOR"
              ? "Solicitações de mentoria"
              : "Encontre um mentor"}
          </h1>
          <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: 14 }}>
            {session.role === "MENTOR"
              ? "Veja quem quer aprender com você e responda às solicitações."
              : "Explore mentores e envie uma solicitação para quem te inspirar."}
          </p>
        </div>

        {/* Aviso não-bloqueante de erro de carregamento */}
        {error && (
          <div
            role="alert"
            style={{
              background: "#fff7ed",
              border: "1px solid #fed7aa",
              borderRadius: 6,
              padding: "10px 14px",
              marginBottom: 20,
              color: "#c2410c",
              fontSize: 14,
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Renderiza a view correta conforme o role */}
        {session.role === "MENTOR" ? (
          <MentorView mentorId={session.id} initialRequests={mentorRequests} />
        ) : (
          <MenteeView menteeId={session.id} />
        )}
      </main>
    </div>
  );
}
