// =============================================================================
// services/api.ts
// Camada de acesso à API REST do back-end Spring Boot.
// Usa a Fetch API nativa — sem dependências externas.
// =============================================================================

import type {
  User,
  Skill,
  MentorshipRequest,
  CreateUserPayload,
  CreateMentorshipPayload,
  UpdateMentorshipStatusPayload,
  ApiError,
} from "@/types";

// ── Base URL ──────────────────────────────────────────────────────────────────

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8080";

// ── Helper central ────────────────────────────────────────────────────────────

/**
 * Wrapper do fetch com:
 *  - Content-Type padrão
 *  - Parse automático do ProblemDetail em caso de erro
 *  - Suporte a 204 No Content
 */
async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${path}`;

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) ?? {}),
    },
    ...options,
  });

  // 204 No Content — sem corpo
  if (res.status === 204) return undefined as T;

  // Tenta parsear o corpo sempre (resposta de sucesso ou erro)
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    // Corpo não é JSON (ex: 500 sem body)
    if (!res.ok) {
      const err: ApiError = {
        title: "Erro inesperado",
        detail: `Servidor retornou HTTP ${res.status} sem corpo JSON.`,
        status: res.status,
      };
      throw err;
    }
    return undefined as T;
  }

  if (!res.ok) {
    // ProblemDetail do GlobalExceptionHandler
    throw body as ApiError;
  }

  return body as T;
}

// ── Usuários ──────────────────────────────────────────────────────────────────

/**
 * POST /api/users → 201 Created
 * Cria um novo usuário (MENTOR ou MENTEE).
 */
export async function createUser(data: CreateUserPayload): Promise<User> {
  return request<User>("/api/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * GET /api/users/{id} → 200 OK
 * Busca um usuário pelo ID. Usado para re-validar a sessão no dashboard.
 */
export async function getUserById(id: string): Promise<User> {
  return request<User>(`/api/users/${id}`);
}

/**
 * GET /api/users/mentors?skillId=... → 200 OK
 * Lista todos os mentores. Filtra por skill quando skillId é informado.
 */
export async function getMentors(skillId?: string): Promise<User[]> {
  const qs = skillId ? `?skillId=${encodeURIComponent(skillId)}` : "";
  return request<User[]>(`/api/users/mentors${qs}`);
}

// ── Skills ────────────────────────────────────────────────────────────────────

/**
 * GET /api/skills → 200 OK
 * Lista todas as skills disponíveis (ordenadas por nome no back-end).
 */
export async function getSkills(): Promise<Skill[]> {
  return request<Skill[]>("/api/skills");
}

// ── Mentorias ─────────────────────────────────────────────────────────────────

/**
 * POST /api/mentorships → 201 Created
 * Mentorado envia solicitação de mentoria para um mentor.
 */
export async function createMentorship(
  data: CreateMentorshipPayload
): Promise<MentorshipRequest> {
  return request<MentorshipRequest>("/api/mentorships", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * GET /api/mentorships?mentorId=... → 200 OK
 * Retorna todas as solicitações recebidas por um mentor,
 * ordenadas por data decrescente.
 */
export async function getMentorshipsByMentor(
  mentorId: string
): Promise<MentorshipRequest[]> {
  return request<MentorshipRequest[]>(
    `/api/mentorships?mentorId=${encodeURIComponent(mentorId)}`
  );
}

/**
 * PATCH /api/mentorships/{id}/status → 200 OK
 * Mentor aceita (ACCEPTED) ou recusa (REJECTED) uma solicitação pendente.
 */
export async function updateMentorshipStatus(
  mentorshipId: string,
  data: UpdateMentorshipStatusPayload
): Promise<MentorshipRequest> {
  return request<MentorshipRequest>(
    `/api/mentorships/${mentorshipId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
}
