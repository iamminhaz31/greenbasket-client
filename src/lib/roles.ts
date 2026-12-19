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

export function getRoleLabel(role?: string | null) {
  switch (role) {
    case "admin":
      return "Admin";
    case "manager":
      return "Store Manager";
    default:
      return "Customer";
  }
}