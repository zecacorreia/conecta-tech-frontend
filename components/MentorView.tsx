"use client";

// =============================================================================
// components/MentorView.tsx
// View do MENTOR: exibe as solicitações recebidas com abas de filtro.
// Permite aceitar (ACCEPTED) ou recusar (REJECTED) solicitações PENDING.
// =============================================================================

import { useState } from "react";
import { updateMentorshipStatus } from "@/services/api";
import type { MentorshipRequest, MentorshipStatus, ApiError } from "@/types";

// ── Labels / estilos por status ──────────────────────────────────────────────

const STATUS_LABEL: Record<MentorshipStatus, string> = {
  PENDING: "Aguardando",
  ACCEPTED: "Aceita",
  REJECTED: "Recusada",
};

const STATUS_COLORS: Record<
  MentorshipStatus,
  { bg: string; color: string }
> = {
  PENDING: { bg: "#fef3c7", color: "#92400e" },
  ACCEPTED: { bg: "#d1fae5", color: "#065f46" },
  REJECTED: { bg: "#fee2e2", color: "#991b1b" },
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

// ── Card de solicitação individual ───────────────────────────────────────────

interface RequestCardProps {
  request: MentorshipRequest;
  mentorId: string;
  onUpdate: (updated: MentorshipRequest) => void;
}

function RequestCard({ request, mentorId, onUpdate }: RequestCardProps) {
  const [loading, setLoading] = useState<"ACCEPTED" | "REJECTED" | null>(null);
  const isPending = request.status === "PENDING";

  async function handleAction(status: "ACCEPTED" | "REJECTED") {
    setLoading(status);
    try {
      const updated = await updateMentorshipStatus(request.id, { mentorId, status });
      onUpdate(updated);
      alert(
        status === "ACCEPTED"
          ? `✅ Mentoria com ${request.menteeName} aceita!`
          : `❌ Solicitação de ${request.menteeName} recusada.`
      );
    } catch (err) {
      const apiErr = err as ApiError;
      alert(`Erro: ${apiErr?.detail ?? "Não foi possível atualizar a solicitação."}`);
    } finally {
      setLoading(null);
    }
  }

  const initials = request.menteeName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const statusColor = STATUS_COLORS[request.status];

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {/* Cabeçalho */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "#f3f4f6",
            color: "#374151",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 14,
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
              {request.menteeName}
            </p>
            <span
              style={{
                padding: "2px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                background: statusColor.bg,
                color: statusColor.color,
              }}
            >
              {STATUS_LABEL[request.status]}
            </span>
          </div>
          <p style={{ margin: "3px 0 0", fontSize: 12, color: "#9ca3af" }}>
            Recebida em {formatDate(request.createdAt)}
          </p>
        </div>
      </div>

      {/* Mensagem */}
      {request.requestMessage ? (
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: "#4b5563",
            background: "#f9fafb",
            borderRadius: 6,
            padding: "8px 12px",
            fontStyle: "italic",
          }}
        >
          &ldquo;{request.requestMessage}&rdquo;
        </p>
      ) : (
        <p style={{ margin: 0, fontSize: 13, color: "#9ca3af", fontStyle: "italic" }}>
          Nenhuma mensagem enviada.
        </p>
      )}

      {/* Ações (só para PENDING) */}
      {isPending && (
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => handleAction("REJECTED")}
            disabled={loading !== null}
            style={{
              flex: 1,
              padding: "7px 0",
              border: "1px solid #d1d5db",
              borderRadius: 6,
              background: "#fff",
              cursor: loading !== null ? "not-allowed" : "pointer",
              fontSize: 13,
              fontWeight: 500,
              color: "#374151",
              opacity: loading !== null ? 0.6 : 1,
            }}
          >
            {loading === "REJECTED" ? "Recusando…" : "Recusar"}
          </button>
          <button
            onClick={() => handleAction("ACCEPTED")}
            disabled={loading !== null}
            style={{
              flex: 1,
              padding: "7px 0",
              border: "none",
              borderRadius: 6,
              background: loading !== null ? "#93c5fd" : "#2563eb",
              color: "#fff",
              cursor: loading !== null ? "not-allowed" : "pointer",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {loading === "ACCEPTED" ? "Aceitando…" : "Aceitar"}
          </button>
        </div>
      )}
    </div>
  );
}

// ── MentorView principal ──────────────────────────────────────────────────────

interface MentorViewProps {
  mentorId: string;
  initialRequests: MentorshipRequest[];
}

export function MentorView({ mentorId, initialRequests }: MentorViewProps) {
  const [requests, setRequests] =
    useState<MentorshipRequest[]>(initialRequests);
  const [filter, setFilter] = useState<MentorshipStatus | "ALL">("ALL");

  function handleUpdate(updated: MentorshipRequest) {
    setRequests((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
  }

  const filtered =
    filter === "ALL" ? requests : requests.filter((r) => r.status === filter);

  const counts = {
    ALL: requests.length,
    PENDING: requests.filter((r) => r.status === "PENDING").length,
    ACCEPTED: requests.filter((r) => r.status === "ACCEPTED").length,
    REJECTED: requests.filter((r) => r.status === "REJECTED").length,
  };

  const tabs: { value: MentorshipStatus | "ALL"; label: string }[] = [
    { value: "ALL", label: "Todas" },
    { value: "PENDING", label: "Aguardando" },
    { value: "ACCEPTED", label: "Aceitas" },
    { value: "REJECTED", label: "Recusadas" },
  ];

  return (
    <div>
      {/* Tabs de filtro */}
      <div
        style={{
          display: "flex",
          gap: 4,
          background: "#f3f4f6",
          padding: 4,
          borderRadius: 8,
          width: "fit-content",
          marginBottom: 20,
          flexWrap: "wrap",
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            style={{
              padding: "6px 14px",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              transition: "all 0.15s",
              background: filter === tab.value ? "#fff" : "transparent",
              color: filter === tab.value ? "#111" : "#6b7280",
              boxShadow: filter === tab.value ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
            }}
          >
            {tab.label}
            {counts[tab.value] > 0 && (
              <span style={{ marginLeft: 6, opacity: 0.55, fontSize: 12 }}>
                {counts[tab.value]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div style={{ padding: "60px 0", textAlign: "center" }}>
          <p style={{ color: "#9ca3af" }}>
            {filter === "PENDING"
              ? "Nenhuma solicitação aguardando resposta."
              : filter === "ACCEPTED"
              ? "Nenhuma mentoria aceita ainda."
              : filter === "REJECTED"
              ? "Nenhuma solicitação recusada."
              : "Você ainda não recebeu nenhuma solicitação."}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 16,
          }}
        >
          {filtered.map((req) => (
            <RequestCard
              key={req.id}
              request={req}
              mentorId={mentorId}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
