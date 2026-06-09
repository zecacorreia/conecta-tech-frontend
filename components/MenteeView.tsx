"use client";

// =============================================================================
// components/MenteeView.tsx
// View do MENTEE: lista mentores com filtro por skill e busca por nome.
// Abre o RequestMentorshipDialog ao clicar em "Solicitar mentoria".
// =============================================================================

import { useState, useEffect, useCallback } from "react";
import { getMentors, getSkills } from "@/services/api";
import { MentorCard } from "@/components/MentorCard";
import { RequestMentorshipDialog } from "@/components/RequestMentorshipDialog";
import type { User, Skill } from "@/types";

interface MenteeViewProps {
  menteeId: string;
}

export function MenteeView({ menteeId }: MenteeViewProps) {
  const [mentors, setMentors] = useState<User[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [filterSkillId, setFilterSkillId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [skillsError, setSkillsError] = useState("");
  const [mentorsError, setMentorsError] = useState("");

  // Dialog state
  const [selectedMentor, setSelectedMentor] = useState<User | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // ── Carrega skills uma vez ────────────────────────────────────────────────
  useEffect(() => {
    getSkills()
      .then(setSkills)
      .catch(() => setSkillsError("Não foi possível carregar as habilidades."));
  }, []);

  // ── Busca mentores sempre que o filtro de skill mudar ────────────────────
  const fetchMentors = useCallback(async () => {
    setLoading(true);
    setMentorsError("");
    try {
      const data = await getMentors(filterSkillId || undefined);
      setMentors(data);
    } catch {
      setMentorsError("Não foi possível carregar os mentores. Tente novamente.");
      alert("Erro ao carregar mentores. Verifique se o back-end está rodando.");
    } finally {
      setLoading(false);
    }
  }, [filterSkillId]);

  useEffect(() => {
    fetchMentors();
  }, [fetchMentors]);

  // ── Filtro local por nome ────────────────────────────────────────────────
  const visibleMentors = mentors.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  function handleRequestMentorship(mentor: User) {
    setSelectedMentor(mentor);
    setDialogOpen(true);
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Filtros */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
        <input
          type="text"
          placeholder="Buscar mentor por nome…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: 6,
            fontSize: 14,
            minWidth: 220,
          }}
        />

        <select
          value={filterSkillId || "all"}
          onChange={(e) =>
            setFilterSkillId(e.target.value === "all" ? "" : e.target.value)
          }
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: 6,
            fontSize: 14,
            minWidth: 200,
            cursor: "pointer",
          }}
        >
          <option value="all">Todas as habilidades</option>
          {skills.map((skill) => (
            <option key={skill.id} value={skill.id}>
              {skill.name}
            </option>
          ))}
        </select>
      </div>

      {skillsError && (
        <p style={{ color: "#c2410c", fontSize: 13, marginBottom: 12 }}>
          ⚠️ {skillsError}
        </p>
      )}

      {/* Conteúdo */}
      {loading ? (
        // Skeleton
        <div style={gridStyle}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              style={{
                height: 220,
                borderRadius: 12,
                background: "#e5e7eb",
                animation: "pulse 1.5s ease-in-out infinite",
              }}
            />
          ))}
        </div>
      ) : mentorsError ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <p style={{ color: "#b91c1c" }}>{mentorsError}</p>
          <button
            onClick={fetchMentors}
            style={{
              marginTop: 12,
              padding: "8px 16px",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Tentar novamente
          </button>
        </div>
      ) : visibleMentors.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <p style={{ color: "#888" }}>
            Nenhum mentor encontrado{filterSkillId ? " com essa habilidade" : ""}.
          </p>
          {filterSkillId && (
            <button
              onClick={() => setFilterSkillId("")}
              style={{
                marginTop: 8,
                color: "#2563eb",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 14,
                textDecoration: "underline",
              }}
            >
              Limpar filtro
            </button>
          )}
        </div>
      ) : (
        <>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 16 }}>
            {visibleMentors.length} mentor{visibleMentors.length !== 1 ? "es" : ""} encontrado
            {visibleMentors.length !== 1 ? "s" : ""}
          </p>
          <div style={gridStyle}>
            {visibleMentors.map((mentor) => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                onRequestMentorship={handleRequestMentorship}
              />
            ))}
          </div>
        </>
      )}

      {/* Dialog de solicitação */}
      <RequestMentorshipDialog
        mentor={selectedMentor}
        menteeId={menteeId}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
  gap: 16,
};
