export const DEFAULT_DASHBOARD = "/dashboard";

// Only allow redirects inside our own website (prevents open redirect attacks)
export function getSafeRedirect(path?: string | null) {
  if (
    !path ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.startsWith("/\\")
  ) {
    return DEFAULT_DASHBOARD;
  }
  return path;
}