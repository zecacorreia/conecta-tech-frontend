// =============================================================================
// types/index.ts
// Interfaces TypeScript mapeando exatamente os DTOs do back-end Spring Boot.
// Nomes de propriedades em camelCase — Jackson serializa assim por padrão.
// =============================================================================

// ── Enums ─────────────────────────────────────────────────────────────────────

/** Espelha com.conectatech.entity.enums.UserRole */
export type UserRole = "MENTOR" | "MENTEE";

/** Espelha com.conectatech.entity.enums.MentorshipStatus */
export type MentorshipStatus = "PENDING" | "ACCEPTED" | "REJECTED";

// ── Response DTOs (o que o back-end devolve) ──────────────────────────────────

/**
 * Espelha SkillResponse:
 *   UUID id, String name
 */
export interface Skill {
  id: string;       // UUID serializado como string
  name: string;
}

/**
 * Espelha UserResponse:
 *   UUID id, String name, String email, UserRole role,
 *   String bio, String meetingLink, Set<SkillResponse> skills,
 *   LocalDateTime createdAt
 *
 * Nota: LocalDateTime é serializado pelo Jackson como array ISO-8601 string
 * — ex: "2025-06-09T14:32:00" — use `new Date(value)` para converter.
 *
 * Nota: O back-end retorna `skills` como Set (sem ordem garantida), mas
 * o front-end recebe como array JSON.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  bio: string | null;
  meetingLink: string | null;
  skills: Skill[];        // Set<SkillResponse> → array no JSON
  createdAt: string;      // LocalDateTime → ISO-8601 string
}

/**
 * Espelha MentorshipResponse:
 *   UUID id, UUID menteeId, String menteeName,
 *   UUID mentorId, String mentorName,
 *   MentorshipStatus status, String requestMessage,
 *   LocalDateTime createdAt, LocalDateTime updatedAt
 */
export interface MentorshipRequest {
  id: string;
  menteeId: string;
  menteeName: string;
  mentorId: string;
  mentorName: string;
  status: MentorshipStatus;
  requestMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Request DTOs (o que o front-end envia) ────────────────────────────────────

/**
 * Espelha CreateUserRequest:
 *   String name, String email, String password, UserRole role,
 *   String bio, String meetingLink, Set<UUID> skillIds
 *
 * Campos opcionais: bio, meetingLink, skillIds
 */
export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  bio?: string;
  meetingLink?: string;
  skillIds?: string[];    // Set<UUID> no back-end; string[] aqui
}

/**
 * Espelha CreateMentorshipRequest:
 *   UUID menteeId, UUID mentorId, String requestMessage
 */
export interface CreateMentorshipPayload {
  menteeId: string;
  mentorId: string;
  requestMessage?: string;
}

/**
 * Espelha UpdateMentorshipStatusRequest:
 *   UUID mentorId, MentorshipStatus status
 *
 * status só aceita ACCEPTED ou REJECTED (nunca PENDING manualmente).
 */
export interface UpdateMentorshipStatusPayload {
  mentorId: string;
  status: "ACCEPTED" | "REJECTED";
}

// ── Sessão mockada (localStorage) ────────────────────────────────────────────

/** Subconjunto do UserResponse armazenado no localStorage após login/cadastro. */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// ── Erros da API (RFC 7807 — ProblemDetail do Spring) ────────────────────────

/**
 * Formato retornado pelo GlobalExceptionHandler do back-end.
 * O campo `errors` aparece apenas em erros de validação (400).
 */
export interface ApiError {
  type?: string;
  title: string;
  detail: string;
  status: number;
  timestamp?: string;
  errors?: Record<string, string>;  // campo → mensagem de validação
}
