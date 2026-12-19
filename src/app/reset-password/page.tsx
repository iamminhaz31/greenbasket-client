import Link from "next/link";
import { LinkIcon } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import ResetPasswordForm from "./ResetPasswordForm";

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string; error?: string }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token, error } = await searchParams;

  // Link is missing the token or the token is invalid/expired
  if (!token || error) {
    return (
      <AuthShell>
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <LinkIcon className="mx-auto h-12 w-12 text-red-500" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Invalid or expired link</h1>
          <p className="mt-2 text-sm text-gray-600">
            This password reset link is no longer valid. Please request a new one.
          </p>
          <Link
            href="/forgot-password"
            className="mt-6 inline-block rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            Request a new link
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}