import type { Metadata } from "next";
import ResetPasswordForm from "@/components/admin/ResetPasswordForm";

export const metadata: Metadata = { title: "Atur password admin", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <ResetPasswordForm />
    </div>
  );
}
