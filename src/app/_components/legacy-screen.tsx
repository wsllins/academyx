"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import LoginForm from "../../components/login-form";
import renderLogin, { bindLoginInteractions } from "../../pages/login.js";
import renderAdminDashboard, {
  bindAdminDashboard,
} from "../../pages/admin/dashboard.js";
import {
  renderStudentDisciplinePage,
  bindStudentDisciplinePage,
} from "../../pages/student/discipline.js";
import renderStudentDashboard, {
  bindStudentDashboard,
} from "../../pages/student/dashboard.js";
import renderStudentFocus, {
  bindStudentFocus,
} from "../../pages/student/focus.js";
import renderStudentRanking, {
  bindStudentRanking,
} from "../../pages/student/ranking.js";
import renderTeacherDashboard, {
  bindTeacherDashboard,
} from "../../pages/teacher/dashboard.js";
import { getCurrentUser } from "../../state/auth-state.js";

type ScreenName =
  | "login"
  | "studentDashboard"
  | "studentDiscipline"
  | "studentFocus"
  | "studentRanking"
  | "teacherDashboard"
  | "adminDashboard";

type ScreenDefinition = {
  render: () => string;
  bind: (root: HTMLElement) => void | (() => void) | HTMLElement;
  role?: string;
};

const screens: Record<ScreenName, ScreenDefinition> = {
  login: { render: renderLogin, bind: bindLoginInteractions },
  studentDashboard: {
    render: renderStudentDashboard,
    bind: bindStudentDashboard,
    role: "student",
  },
  studentDiscipline: {
    render: renderStudentDisciplinePage,
    bind: bindStudentDisciplinePage,
    role: "student",
  },
  studentFocus: {
    render: renderStudentFocus,
    bind: bindStudentFocus,
    role: "student",
  },
  studentRanking: {
    render: renderStudentRanking,
    bind: bindStudentRanking,
    role: "student",
  },
  teacherDashboard: {
    render: renderTeacherDashboard,
    bind: bindTeacherDashboard,
    role: "teacher",
  },
  adminDashboard: {
    render: renderAdminDashboard,
    bind: bindAdminDashboard,
    role: "admin",
  },
};

const screensByPath = {
  "/login": "login",
  "/student/dashboard": "studentDashboard",
  "/student/discipline": "studentDiscipline",
  "/student/focus": "studentFocus",
  "/student/ranking": "studentRanking",
  "/teacher/dashboard": "teacherDashboard",
  "/admin/dashboard": "adminDashboard",
} as const satisfies Record<string, ScreenName>;

function isScreenPath(path: string): path is keyof typeof screensByPath {
  return Object.prototype.hasOwnProperty.call(screensByPath, path);
}

function homePathFor(role: unknown) {
  switch (role) {
    case "student":
      return "/student/dashboard";
    case "teacher":
      return "/teacher/dashboard";
    case "admin":
      return "/admin/dashboard";
    default:
      return null;
  }
}

export default function LegacyScreen({
  route,
}: {
  route: ScreenName | "home";
}) {
  const router = useRouter();
  const [loginFormTarget, setLoginFormTarget] =
    useState<HTMLElement | null>(null);

  useEffect(() => {
    const user = getCurrentUser();
    const homePath = homePathFor(user?.role);

    if (window.location.hash.startsWith("#/")) {
      const legacyPath = window.location.hash.slice(1);
      const target = isScreenPath(legacyPath)
        ? legacyPath
        : homePath ?? "/login";
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
      router.replace(target);
      return;
    }

    if (route === "home") {
      router.replace(homePath ?? "/login");
      return;
    }

    if (route === "login" && homePath) {
      router.replace(homePath);
      return;
    }

    const screen = screens[route];
    if (screen.role && !homePath) {
      router.replace("/login");
      return;
    }
    if (screen.role && user?.role !== screen.role) {
      router.replace(homePath ?? "/login");
      return;
    }

    const root = document.getElementById("app");
    if (!root) {
      throw new Error("O contêiner da página AcademyX não foi encontrado.");
    }

    root.innerHTML = screen.render();
    const binding = screen.bind(root);
    const cleanupScreen =
      typeof binding === "function" ? binding : undefined;
    setLoginFormTarget(
      route === "login" && binding instanceof HTMLElement ? binding : null,
    );

    const handleLegacyNavigation = () => {
      const path = window.location.hash.slice(1);
      if (!path.startsWith("/")) return;

      const target = isScreenPath(path)
        ? path
        : homePathFor(getCurrentUser()?.role) ?? "/login";
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
      router.push(target);
    };

    window.addEventListener("hashchange", handleLegacyNavigation);
    return () => {
      window.removeEventListener("hashchange", handleLegacyNavigation);
      cleanupScreen?.();
    };
  }, [route, router]);

  return (
    <>
      <div id="app" />
      {route === "login" &&
        loginFormTarget &&
        createPortal(<LoginForm />, loginFormTarget)}
    </>
  );
}
