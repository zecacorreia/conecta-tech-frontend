"use client";

// =============================================================================
// components/RequestMentorshipDialog.tsx
// Dialog modal para o MENTEE enviar uma solicitação de mentoria.
// Dispara POST /api/mentorships ao clicar em "Enviar solicitação".
// =============================================================================

import { useState } from "react";
import { createMentorship } from "@/services/api";
import type { User, ApiError } from "@/types";

interface RequestMentorshipDialogProps {
  mentor: User | null;
  menteeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function RequestMentorshipDialog({
  mentor,
  menteeId,
  open,
  onOpenChange,
  onSuccess,
}: RequestMentorshipDialogProps) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!mentor) return;
    setSubmitting(true);

    try {
      await createMentorship({
        menteeId,
        mentorId: mentor.id,
        // Envia undefined se a mensagem estiver vazia — o campo é opcional no back-end
        requestMessage: message.trim() || undefined,
      });

      alert(`Solicitação enviada para ${mentor.name} com sucesso!`);
      setMessage("");
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      const apiErr = err as ApiError;
      const msg =
        apiErr?.detail ?? "Não foi possível enviar a solicitação. Tente novamente.";
      alert(`Erro: ${msg}`);
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    if (submitting) return; // impede fechar durante o envio
    setMessage("");
    onOpenChange(false);
  }

  if (!open || !mentor) return null;

  // ── Overlay + Modal ───────────────────────────────────────────────────────
  return (
    <>
      {/* Overlay */}
      <div
        onClick={handleClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.4)",
          zIndex: 100,
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "#fff",
          borderRadius: 12,
          padding: 28,
          width: "90%",
          maxWidth: 460,
          zIndex: 101,
          boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
        }}
      >
        {/* Cabeçalho */}
        <h2 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700 }}>
          Solicitar mentoria
        </h2>
        <p style={{ margin: "0 0 20px", fontSize: 14, color: "#6b7280" }}>
          Você está enviando uma solicitação para{" "}
          <strong style={{ color: "#111" }}>{mentor.name}</strong>.
          Apresente-se e conte o que espera da mentoria.
        </p>

        {/* Campo de mensagem */}
        <div style={{ marginBottom: 20 }}>
          <label
            htmlFor="mentorship-message"
            style={{ display: "block", fontSize: 14, fontWeight: 500, marginBottom: 6 }}
          >
            Mensagem{" "}
            <span style={{ color: "#9ca3af", fontWeight: 400 }}>(opcional)</span>
          </label>
          <textarea
            id="mentorship-message"
            placeholder="Olá! Sou estudante de programação e gostaria muito de aprender sobre…"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={1000}
            disabled={submitting}
            style={{
              width: "100%",
              padding: "8px 10px",
              border: "1px solid #d1d5db",
              borderRadius: 6,
              fontSize: 14,
              resize: "vertical",
              boxSizing: "border-box",
              outline: "none",
            }}
          />
          <p
            style={{
              textAlign: "right",
              fontSize: 12,
              color: "#9ca3af",
              margin: "4px 0 0",
            }}
          >
            {message.length}/1000
          </p>
        </div>

        {/* Botões */}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button
            onClick={handleClose}
            disabled={submitting}
            style={{
              padding: "8px 18px",
              border: "1px solid #d1d5db",
              borderRadius: 6,
              background: "#fff",
              cursor: submitting ? "not-allowed" : "pointer",
              fontSize: 14,
              fontWeight: 500,
              color: "#374151",
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              padding: "8px 18px",
              border: "none",
              borderRadius: 6,
              background: submitting ? "#93c5fd" : "#2563eb",
              color: "#fff",
              cursor: submitting ? "not-allowed" : "pointer",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {submitting ? "Enviando…" : "Enviar solicitação"}
          </button>
        </div>
      </div>
    </>
  );
}
