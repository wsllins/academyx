"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "../../state/auth-state";

function homePathFor(role: unknown) {
  if (role === "student") return "/student/dashboard";
  if (role === "teacher") return "/teacher/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/login";
}

export default function HomeRedirect() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active) router.replace(homePathFor(user?.role));
      })
      .catch(() => {
        if (active) router.replace("/login?error=profile");
      });

    return () => {
      active = false;
    };
  }, [router]);

  return <div id="app" aria-busy="true" />;
}
