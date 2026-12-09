import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { UserRole } from "./types/auth";
import type { Database } from "./types/database";
import { getSupabaseEnv } from "./lib/supabase/env";

const roleHome: Record<UserRole, string> = {
  student: "/student/dashboard",
  teacher: "/teacher/dashboard",
  admin: "/admin/dashboard",
};

function isUserRole(role: unknown): role is UserRole {
  return role === "student" || role === "teacher" || role === "admin";
}

export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseEnv();
  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") throw authError;

  const basePath = request.nextUrl.basePath;
  const requestPath = basePath && request.nextUrl.pathname.startsWith(basePath)
    ? request.nextUrl.pathname.slice(basePath.length)
    : request.nextUrl.pathname;
  const pathname = requestPath === "/" ? "/" : requestPath.replace(/\/+$/, "");
  const roleRoute = pathname === "/student" || pathname.startsWith("/student/")
    ? "student"
    : pathname === "/teacher" || pathname.startsWith("/teacher/")
      ? "teacher"
      : pathname === "/admin" || pathname.startsWith("/admin/")
        ? "admin"
        : null;
  const requiresAuthentication =
    roleRoute !== null || pathname === "/account" || pathname.startsWith("/auth/update-password");

  if (!user && requiresAuthentication) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login/";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return redirectWithCookies(loginUrl, response);
  }

  if (!user) return response;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;

  if (!isUserRole(profile?.role)) {
    if (requiresAuthentication || pathname === "/login") {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login/";
      loginUrl.search = "?error=profile";
      return redirectWithCookies(loginUrl, response);
    }
    return response;
  }

  if (pathname === "/login") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = `${roleHome[profile.role]}/`;
    homeUrl.search = "";
    return redirectWithCookies(homeUrl, response);
  }

  if (roleRoute && roleRoute !== profile.role) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = `${roleHome[profile.role]}/`;
    homeUrl.search = "";
    return redirectWithCookies(homeUrl, response);
  }

  return response;
}

function redirectWithCookies(url: URL, response: NextResponse) {
  const redirectResponse = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
