import { Suspense } from "react";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import AuthToastHandler from "@/components/auth/AuthToastHandler";

export const maxDuration = 60;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // If there is no active session, redirect immediately to login
  if (!session) {
    redirect("/login");
  }

  return (
    <>
      <Suspense fallback={null}>
        <AuthToastHandler />
      </Suspense>
      {children}
    </>
  );
}
