import { requireUser } from "@/lib/session";
import DashboardShell from "@/components/dashboard/DashboardShell";
import AssistantWidget from "@/components/assistant/AssistantWidget";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/dashboard");

  return (
    <>
      <DashboardShell
        user={{
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: String(user.role ?? "customer"),
        }}
      >
        {children}
      </DashboardShell>
      <AssistantWidget />
    </>
  );
}