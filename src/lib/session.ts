import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

// Sends visitors who are not logged in to the login page
export async function requireUser(callbackUrl = "/dashboard") {
  const session = await getSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return session.user;
}

// Sends users with a different role back to the dashboard home
export async function requireRole(roles: string[]) {
  const user = await requireUser();
  const role = String(user.role ?? "customer");
  if (!roles.includes(role)) {
    redirect("/dashboard");
  }
  return user;
}