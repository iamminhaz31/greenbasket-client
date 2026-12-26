import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

// Reads the login of the current visitor from the database.
// A sleeping database connection sometimes fails the first time, so it is tried once more.
export async function getSession() {
  const requestHeaders = await headers();

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await auth.api.getSession({ headers: requestHeaders });
    } catch (error) {
      // This line shows the real reason in the Vercel logs (search for "[session]")
      console.error(`[session] getSession failed on attempt ${attempt}:`, error);
      if (attempt === 2) throw error;
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }

  return null;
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