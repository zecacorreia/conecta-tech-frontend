"use client";

// =============================================================================
// app/register/page.tsx
// Formulário de cadastro integrado ao endpoint POST /api/users.
// Ao receber 201, salva a sessão no localStorage e redireciona para /dashboard.
// =============================================================================

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createUser, getSkills } from "@/services/api";
import { saveSession } from "@/lib/session";
import type { Skill, UserRole, ApiError } from "@/types";

export default function RegisterPage() {
  const router = useRouter();

  // ── Form state ───────────────────────────────────────────────────────────
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [bio, setBio] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);

  // ── UI state ─────────────────────────────────────────────────────────────
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");

  // ── Carrega skills ao montar ─────────────────────────────────────────────
  useEffect(() => {
    getSkills()
      .then(setSkills)
      .catch(() => setGlobalError("Não foi possível carregar as habilidades. Verifique se o back-end está rodando."))
      .finally(() => setLoadingSkills(false));
  }, []);

  // ── Toggle de skill ──────────────────────────────────────────────────────
  function toggleSkill(id: string) {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  // ── Submit ───────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setGlobalError("");

    if (!role) {
      setFieldErrors({ role: "Selecione um perfil." });
      return;
    }

    setSubmitting(true);
    try {
      const user = await createUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role: role as UserRole,
        bio: bio.trim() || undefined,
        meetingLink: role === "MENTOR" ? meetingLink.trim() || undefined : undefined,
        skillIds: selectedSkillIds.length > 0 ? selectedSkillIds : undefined,
      });

      // Salva sessão mockada e redireciona
      saveSession({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      });

      alert(`Bem-vindo, ${user.name}! Conta criada com sucesso.`);
      router.push("/dashboard");
    } catch (err) {
      const apiErr = err as ApiError;

      if (apiErr?.errors) {
        // Erros de validação campo a campo (400)
        setFieldErrors(apiErr.errors);
        setGlobalError("Corrija os campos destacados abaixo.");
      } else {
        // Erro de negócio (422) ou qualquer outro
        const msg = apiErr?.detail ?? "Erro ao criar conta. Tente novamente.";
        setGlobalError(msg);
        alert(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: 520, margin: "40px auto", padding: "0 16px" }}>
      <h1>Criar conta — Conecta Tech</h1>
      <p style={{ color: "#666", marginBottom: 24 }}>
        Junte-se à plataforma como mentor ou mentorado.
      </p>

      {globalError && (
        <div
          role="alert"
          style={{
            background: "#fff0f0",
            border: "1px solid #f5c2c2",
            borderRadius: 6,
            padding: "10px 14px",
            marginBottom: 16,
            color: "#b91c1c",
            fontSize: 14,
          }}
        >
          {globalError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* ── Nome ─────────────────────────────────────────────── */}
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="name" style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>
            Nome completo *
          </label>
          <input
            id="name"
            type="text"
            placeholder="Ex: João Silva"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={150}
            disabled={submitting}
            style={inputStyle(!!fieldErrors.name)}
          />
          {fieldErrors.name && <FieldError msg={fieldErrors.name} />}
        </div>

        {/* ── Email ────────────────────────────────────────────── */}
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="email" style={labelStyle}>
            E-mail *
          </label>
          <input
            id="email"
            type="email"
            placeholder="voce@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={submitting}
            style={inputStyle(!!fieldErrors.email)}
          />
          {fieldErrors.email && <FieldError msg={fieldErrors.email} />}
        </div>

        {/* ── Senha ────────────────────────────────────────────── */}
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="password" style={labelStyle}>
            Senha * <span style={{ color: "#888", fontWeight: 400 }}>(mín. 6 caracteres)</span>
          </label>
          <input
            id="password"
            type="password"
            placeholder="••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            disabled={submitting}
            style={inputStyle(!!fieldErrors.password)}
          />
          {fieldErrors.password && <FieldError msg={fieldErrors.password} />}
        </div>

        {/* ── Perfil ───────────────────────────────────────────── */}
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="role" style={labelStyle}>
            Perfil *
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            required
            disabled={submitting}
            style={inputStyle(!!fieldErrors.role)}
          >
            <option value="">Selecione seu perfil</option>
            <option value="MENTEE">Mentorado — quero aprender e entrar no mercado</option>
            <option value="MENTOR">Mentor — quero compartilhar experiência</option>
          </select>
          {fieldErrors.role && <FieldError msg={fieldErrors.role} />}
        </div>

        {/* ── Link de reunião (só MENTOR) ─────────────────────── */}
        {role === "MENTOR" && (
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="meetingLink" style={labelStyle}>
              Link de reunião{" "}
              <span style={{ color: "#888", fontWeight: 400 }}>(Google Meet, Teams…)</span>
            </label>
            <input
              id="meetingLink"
              type="url"
              placeholder="https://meet.google.com/abc-defg-hij"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              disabled={submitting}
              style={inputStyle(false)}
            />
          </div>
        )}

        {/* ── Bio ──────────────────────────────────────────────── */}
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="bio" style={labelStyle}>
            Bio <span style={{ color: "#888", fontWeight: 400 }}>(opcional)</span>
          </label>
          <textarea
            id="bio"
            placeholder={
              role === "MENTOR"
                ? "Conte sobre sua experiência e o que você pode ensinar…"
                : "Conte um pouco sobre você e o que quer aprender…"
            }
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            disabled={submitting}
            style={{ ...inputStyle(false), resize: "vertical" }}
          />
        </div>

        {/* ── Skills ───────────────────────────────────────────── */}
        <div style={{ marginBottom: 24 }}>
          <p style={labelStyle}>
            Habilidades <span style={{ color: "#888", fontWeight: 400 }}>(opcional)</span>
          </p>

          {loadingSkills ? (
            <p style={{ color: "#888", fontSize: 14 }}>Carregando habilidades…</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {skills.map((skill) => {
                const selected = selectedSkillIds.includes(skill.id);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleSkill(skill.id)}
                    disabled={submitting}
                    style={{
                      padding: "4px 12px",
                      borderRadius: 999,
                      border: "1px solid",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 500,
                      transition: "all 0.15s",
                      background: selected ? "#2563eb" : "#fff",
                      color: selected ? "#fff" : "#555",
                      borderColor: selected ? "#2563eb" : "#ccc",
                    }}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
          )}

          {selectedSkillIds.length > 0 && (
            <p style={{ fontSize: 12, color: "#888", marginTop: 6 }}>
              {selectedSkillIds.length} habilidade
              {selectedSkillIds.length !== 1 ? "s" : ""} selecionada
              {selectedSkillIds.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* ── Botão de submit ──────────────────────────────────── */}
        <button
          type="submit"
          disabled={submitting}
          style={{
            width: "100%",
            padding: "10px 0",
            background: submitting ? "#93c5fd" : "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            fontSize: 15,
            fontWeight: 600,
            cursor: submitting ? "not-allowed" : "pointer",
          }}
        >
          {submitting ? "Criando conta…" : "Criar conta"}
        </button>
      </form>

      <p style={{ marginTop: 20, textAlign: "center", fontSize: 14, color: "#666" }}>
        Já tem uma conta?{" "}
        <a href="/" style={{ color: "#2563eb" }}>
          Entrar
        </a>
      </p>
    </div>
  );
}

// ── Sub-componentes auxiliares ────────────────────────────────────────────────

function FieldError({ msg }: { msg: string }) {
  return (
    <p style={{ color: "#b91c1c", fontSize: 12, marginTop: 4 }}>{msg}</p>
  );
}

// ── Estilos inline (sem dependência de shadcn/ui) ─────────────────────────────

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: 4,
  fontWeight: 500,
  fontSize: 14,
};

function inputStyle(hasError: boolean): React.CSSProperties {
  return {
    width: "100%",
    padding: "8px 10px",
    border: `1px solid ${hasError ? "#f87171" : "#d1d5db"}`,
    borderRadius: 6,
    fontSize: 14,
    boxSizing: "border-box",
    outline: "none",
  };
}
