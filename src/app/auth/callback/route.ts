import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "../../../types/database";
import { getSupabaseEnv } from "../../../lib/supabase/env";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next") ?? "/student/dashboard";
  const safeNext = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
    ? next
    : "/student/dashboard";
  const destination = request.nextUrl.clone();
  destination.pathname = `${safeNext}/`.replace(/\/+$/, "/");
  destination.search = "";

  if (!code) {
    destination.pathname = "/login/";
    destination.searchParams.set("error", "confirmation");
    return NextResponse.redirect(destination);
  }

  const { url, key } = getSupabaseEnv();
  const response = NextResponse.redirect(destination);
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    destination.pathname = "/login/";
    destination.search = "";
    destination.searchParams.set("error", "confirmation");
    return NextResponse.redirect(destination);
  }

  return response;
}
