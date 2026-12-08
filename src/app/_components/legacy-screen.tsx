"use client";

import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoginForm from "../../components/login-form";
import renderLogin, { bindLoginInteractions } from "../../pages/login.js";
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
import {
  StudentHeader,
  StudentSidebar,
  ThemeToggle,
} from "../../components/header";
import type { AuthenticatedUser } from "../../types/auth";
import DisciplineGrid from "../student/discipline/discipline-grid";
import { getCurrentUser } from "../../state/auth-state.js";

type ScreenName =
  | "login"
  | "studentDashboard"
  | "studentDiscipline"
  | "studentFocus"
  | "studentRanking";

type ScreenDefinition = {
  render: () => string;
  bind: (root: HTMLElement) => void | (() => void) | HTMLElement;
  role?: AuthenticatedUser["role"];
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
};

const knownPaths = new Set([
  "/login",
  "/student/dashboard",
  "/student/discipline",
  "/student/focus",
  "/student/ranking",
  "/teacher/dashboard",
  "/admin/dashboard",
]);

const studentPageLabels: Partial<Record<ScreenName, string>> = {
  studentDashboard: "Dashboard",
  studentDiscipline: "Disciplinas",
  studentFocus: "Foco",
  studentRanking: "Ranking",
};

function isScreenPath(path: string) {
  return knownPaths.has(path);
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

function readUser(): AuthenticatedUser | null {
  const value: unknown = getCurrentUser();
  if (!value || typeof value !== "object") return null;

  const user = value as Partial<AuthenticatedUser>;
  if (
    typeof user.id !== "string" ||
    typeof user.name !== "string" ||
    typeof user.email !== "string" ||
    (user.role !== "student" && user.role !== "teacher" && user.role !== "admin")
  ) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

type PortalTargets = {
  sidebar: HTMLElement | null;
  header: HTMLElement | null;
  cards: HTMLElement | null;
  loginForm: HTMLElement | null;
  themeToggle: HTMLElement | null;
};

const emptyTargets: PortalTargets = {
  sidebar: null,
  header: null,
  cards: null,
  loginForm: null,
  themeToggle: null,
};

export default function LegacyScreen({
  route,
}: {
  route: ScreenName | "home";
}) {
  const router = useRouter();
  const [markup, setMarkup] = useState("");
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [portalTargets, setPortalTargets] = useState(emptyTargets);
  const [loginFormTarget, setLoginFormTarget] = useState<HTMLElement | null>(
    null,
  );

  useEffect(() => {
    setMarkup("");
    setLoginFormTarget(null);

    const currentUser = readUser();
    const homePath = homePathFor(currentUser?.role);
    setUser(currentUser);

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
    if (screen.role && currentUser?.role !== screen.role) {
      router.replace(homePath ?? "/login");
      return;
    }

    setMarkup(screen.render());

    const handleLegacyNavigation = () => {
      const path = window.location.hash.slice(1);
      if (!path.startsWith("/")) return;

      const target = isScreenPath(path)
        ? path
        : homePathFor(readUser()?.role) ?? "/login";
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
    };
  }, [route, router]);

  useLayoutEffect(() => {
    const root = document.getElementById("app");
    if (!root || !markup) {
      setPortalTargets(emptyTargets);
      return;
    }

    const findTargets = () => {
      const nextTargets: PortalTargets = {
        sidebar: root.querySelector<HTMLElement>("[data-react-sidebar]"),
        header: root.querySelector<HTMLElement>("[data-react-header]"),
        cards: root.querySelector<HTMLElement>("[data-react-cards]"),
        loginForm: root.querySelector<HTMLElement>("#login-form-root"),
        themeToggle: root.querySelector<HTMLElement>("[data-react-theme]"),
      };
      setPortalTargets((current) =>
        current.sidebar === nextTargets.sidebar &&
        current.header === nextTargets.header &&
        current.cards === nextTargets.cards &&
        current.loginForm === nextTargets.loginForm &&
        current.themeToggle === nextTargets.themeToggle
          ? current
          : nextTargets,
      );
    };

    findTargets();
    const observer = new MutationObserver(findTargets);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [markup]);

  useEffect(() => {
    if (!markup || route === "home") return;
    const root = document.getElementById("app");
    if (!root) {
      throw new Error("O contêiner da página AcademyX não foi encontrado.");
    }

    const binding = screens[route].bind(root);
    setLoginFormTarget(
      route === "login" && binding instanceof HTMLElement ? binding : null,
    );
    return typeof binding === "function" ? binding : undefined;
  }, [markup, route]);

  const activePage =
    route === "studentDashboard"
      ? "dashboard"
      : route === "studentDiscipline"
        ? "discipline"
        : route === "studentFocus"
          ? "focus"
          : "ranking";

  return (
    <>
      <div id="app" dangerouslySetInnerHTML={{ __html: markup }} />
      {portalTargets.sidebar &&
        createPortal(<StudentSidebar activePage={activePage} />, portalTargets.sidebar)}
      {portalTargets.header &&
        createPortal(
          <StudentHeader
            pageLabel={studentPageLabels[route === "home" ? "login" : route] ?? "Dashboard"}
            user={user}
          />,
          portalTargets.header,
        )}
      {portalTargets.cards &&
        createPortal(<DisciplineGrid />, portalTargets.cards)}
      {portalTargets.themeToggle &&
        createPortal(<ThemeToggle />, portalTargets.themeToggle)}
      {route === "login" &&
        loginFormTarget &&
        createPortal(<LoginForm />, loginFormTarget)}
    </>
  );
}
