import { requireUser } from "@/lib/session";
import ProfileForm from "@/components/dashboard/ProfileForm";

export default async function ProfilePage() {
  await requireUser("/dashboard/profile");
  return <ProfileForm />;
}