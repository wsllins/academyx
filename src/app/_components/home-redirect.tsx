"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "../../state/auth-state.js";

function homePathFor(role: unknown) {
  if (role === "student") return "/student/dashboard";
  if (role === "teacher") return "/teacher/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/login";
}

export default function HomeRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace(homePathFor(getCurrentUser()?.role));
  }, [router]);

  return <div id="app" aria-busy="true" />;
}
