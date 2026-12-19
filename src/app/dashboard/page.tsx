import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
import ApiCheck from "@/components/ApiCheck";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  // Not logged in: go to login and come back here afterwards
  if (!session) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const { user } = session;

  return (
    <main className="flex min-h-screen items-center justify-center bg-green-50 px-5 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow">
        {user.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name}
            referrerPolicy="no-referrer"
            className="mx-auto h-20 w-20 rounded-full object-cover"
          />
        )}
        <h1 className="mt-4 text-2xl font-bold text-gray-900">{user.name}</h1>
        <p className="text-sm text-gray-600">{user.email}</p>
        <p className="mt-3 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold capitalize text-green-800">
          Role: {user.role}
        </p>
        <p className="mt-6 text-sm text-gray-500">
          Temporary dashboard. The real dashboards will be built in later steps.
        </p>
        <ApiCheck />
        <div className="mt-6">
          <LogoutButton />
        </div>
      </div>
    </main>
  );
}