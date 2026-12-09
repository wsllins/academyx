"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { StudentHeader, StudentSidebar } from "../../components/header";
import { getCurrentUser } from "../../state/auth-state";
import type { AuthenticatedUser } from "../../types/auth";

type StudentPage = "dashboard" | "discipline" | "focus" | "ranking";

const pageLabels: Record<StudentPage, string> = {
  dashboard: "Dashboard",
  discipline: "Disciplinas",
  focus: "Foco",
  ranking: "Ranking",
};

function homePathFor(role: unknown) {
  if (role === "teacher") return "/teacher/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/login";
}

function isStudentPage(segment: string | null): segment is StudentPage {
  return (
    segment === "dashboard" ||
    segment === "discipline" ||
    segment === "focus" ||
    segment === "ranking"
  );
}

export default function StudentShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  const activePage = isStudentPage(segment) ? segment : "dashboard";
  const [user, setUser] = useState<AuthenticatedUser | null>(null);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        if (currentUser?.role !== "student") {
          router.replace(homePathFor(currentUser?.role));
          return;
        }
        setUser(currentUser);
      })
      .catch(() => {
        if (active) router.replace("/login?error=profile");
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (!user) {
    return <div id="app" className="min-h-screen bg-[#f7faf7]" aria-busy="true" />;
  }

  return (
    <div id="app" className="h-dvh w-full min-w-0 overflow-hidden bg-[#f7faf7] font-[Inter,ui-sans-serif,system-ui] text-[#19241c]">
      <StudentSidebar activePage={activePage} />
      <div className="ml-[232px] flex h-full min-w-0 flex-col max-[760px]:ml-[190px] max-[640px]:ml-16">
        <StudentHeader pageLabel={pageLabels[activePage]} user={user} />
        {children}
      </div>
    </div>
  );
}
