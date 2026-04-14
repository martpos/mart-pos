"use client";

const LOGOUT_REDIRECT_KEY = "martpos_logout_redirect";

export function setLogoutRedirectPath(path: string) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(LOGOUT_REDIRECT_KEY, path);
}

export function consumeLogoutRedirectPath() {
  if (typeof window === "undefined") return null;
  const path = window.sessionStorage.getItem(LOGOUT_REDIRECT_KEY);
  if (!path) return null;
  window.sessionStorage.removeItem(LOGOUT_REDIRECT_KEY);
  return path;
}
