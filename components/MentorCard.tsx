"use client";

// =============================================================================
// components/MentorCard.tsx
// Card de exibição de um mentor na listagem do MENTEE.
// =============================================================================

import type { User } from "@/types";

interface MentorCardProps {
  mentor: User;
  onRequestMentorship: (mentor: User) => void;
}

export function MentorCard({ mentor, onRequestMentorship }: MentorCardProps) {
  const initials = mentor.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {/* Cabeçalho: avatar + nome + email */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "#dbeafe",
            color: "#2563eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 15,
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontWeight: 600,
              fontSize: 15,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {mentor.name}
          </p>
          <p
            style={{
              margin: "2px 0 0",
              fontSize: 12,
              color: "#6b7280",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {mentor.email}
          </p>
        </div>
      </div>

      {/* Bio */}
      {mentor.bio ? (
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: "#4b5563",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {mentor.bio}
        </p>
      ) : (
        <p style={{ margin: 0, fontSize: 13, color: "#9ca3af", fontStyle: "italic" }}>
          Sem bio cadastrada.
        </p>
      )}

      {/* Skills */}
      {mentor.skills.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {mentor.skills.map((skill) => (
            <span
              key={skill.id}
              style={{
                padding: "2px 10px",
                background: "#f3f4f6",
                borderRadius: 999,
                fontSize: 12,
                color: "#374151",
                fontWeight: 500,
              }}
            >
              {skill.name}
            </span>
          ))}
        </div>
      )}

      {/* Link de reunião */}
      {mentor.meetingLink && (
        <a
          href={mentor.meetingLink}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: 12,
            color: "#2563eb",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          🎥 Link de reunião
        </a>
      )}

      {/* Botão de ação */}
      <button
        onClick={() => onRequestMentorship(mentor)}
        style={{
          marginTop: "auto",
          padding: "9px 0",
          background: "#2563eb",
          color: "#fff",
          border: "none",
          borderRadius: 6,
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
          width: "100%",
        }}
      >
        Solicitar mentoria
      </button>
    </div>
  );
}
