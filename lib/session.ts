// =============================================================================
// lib/session.ts
// Sessão mockada via localStorage — simula autenticação para o MVP/hackathon.
// Salva o usuário logado após cadastro e lê no dashboard para saber qual
// view renderizar (MentorView ou MenteeView).
// =============================================================================

import type { SessionUser } from "@/types";

const SESSION_KEY = "conecta_tech_user";

/**
 * Persiste o usuário no localStorage.
 * Chamado logo após o POST /api/users retornar 201.
 */
export function saveSession(user: SessionUser): void {
  if (typeof window === "undefined") return; // SSR guard
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // localStorage pode estar desabilitado (modo privado de alguns browsers)
    console.warn("[session] Não foi possível salvar a sessão no localStorage.");
  }
}

/**
 * Recupera o usuário salvo, ou null se não houver sessão ativa.
 */
export function getSession(): SessionUser | null {
  if (typeof window === "undefined") return null; // SSR guard
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionUser;
  } catch {
    // JSON malformado — limpa e retorna null
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

/**
 * Remove a sessão (logout).
 */
export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Atalho para verificar se há alguém logado.
 */
export function isLoggedIn(): boolean {
  return getSession() !== null;
}
