"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StudentHeader, StudentSidebar } from "../../components/header";
import { getCurrentUser } from "../../state/auth-state.js";
import type { AuthenticatedUser } from "../../types/auth";

function homePathFor(role: unknown) {
  if (role === "teacher") return "/teacher/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/login";
}

export default function StudentShell({
  activePage,
  pageLabel,
  children,
}: {
  activePage: "dashboard" | "discipline" | "focus" | "ranking";
  pageLabel: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (
      currentUser?.role !== "student" ||
      typeof currentUser.name !== "string" ||
      typeof currentUser.email !== "string"
    ) {
      router.replace(homePathFor(currentUser?.role));
      return;
    }

    setUser({
      id: typeof currentUser.id === "string" ? currentUser.id : "student",
      name: currentUser.name,
      email: currentUser.email,
      role: "student",
    });
  }, [router]);

  if (!user) {
    return <div id="app" className="min-h-screen" aria-busy="true" />;
  }

  return (
    <div id="app" className="h-dvh w-full min-w-0 overflow-hidden bg-[#f7faf7] font-[Inter,ui-sans-serif,system-ui] text-[#19241c]">
      <StudentSidebar activePage={activePage} />
      <div className="ml-[232px] flex h-full min-w-0 flex-col max-[760px]:ml-[190px] max-[640px]:ml-16">
        <StudentHeader pageLabel={pageLabel} user={user} />
        {children}
      </div>
    </div>
  );
}
