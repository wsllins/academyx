import type { User } from "@supabase/supabase-js";
import type { AuthenticatedUser, UserRole } from "../types/auth";
import { getBasePath } from "../lib/base-path";
import { createClient } from "../lib/supabase/client";

const roleValues: UserRole[] = ["student", "teacher", "admin"];

function isUserRole(role: string): role is UserRole {
  return roleValues.includes(role as UserRole);
}

function toAuthenticatedUser(
  user: User,
  profile: { name: string; email: string; role: string },
): AuthenticatedUser {
  if (!isUserRole(profile.role)) {
    throw new Error("O perfil desta conta não possui uma função válida.");
  }

  return {
    id: user.id,
    name: profile.name,
    email: profile.email,
    role: profile.role,
  };
}

export async function authenticate(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    if (error.code === "invalid_credentials") {
      throw new Error("E-mail ou senha inválidos. Confira seus dados e tente novamente.");
    }
    throw error;
  }
  if (!data.user) throw new Error("Não foi possível identificar a conta autenticada.");

  const profile = await getProfile(data.user);
  if (!profile) throw new Error("Não foi possível carregar o perfil desta conta.");
  return profile;
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<{ user: AuthenticatedUser | null; confirmationRequired: boolean }> {
  const supabase = createClient();
  const callbackUrl = new URL(`${getBasePath()}/auth/callback/?next=/student/dashboard`, window.location.origin);
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { name: name.trim() },
      emailRedirectTo: callbackUrl.toString(),
    },
  });

  if (error) throw error;
  if (!data.user) throw new Error("O Supabase não retornou o usuário criado.");
  if (!data.session) return { user: null, confirmationRequired: true };

  return { user: await getProfile(data.user), confirmationRequired: false };
}

export async function requestPasswordReset(email: string) {
  const supabase = createClient();
  const callbackUrl = new URL(`${getBasePath()}/auth/callback/?next=/auth/update-password`, window.location.origin);
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: callbackUrl.toString(),
  });
  if (error) throw error;
}

export async function getProfile(user?: User): Promise<AuthenticatedUser | null> {
  const supabase = createClient();
  let currentUser: User | null | undefined = user;

  if (!currentUser) {
    const { data, error } = await supabase.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError") throw error;
    currentUser = data.user;
  }

  if (!currentUser) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("name, email, role")
    .eq("id", currentUser.id)
    .single();

  if (error) throw error;
  return toAuthenticatedUser(currentUser, profile);
}

export async function updateProfile(name: string) {
  const supabase = createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!authData.user) throw new Error("Sua sessão expirou. Entre novamente.");

  const { data, error } = await supabase
    .from("profiles")
    .update({ name: name.trim() })
    .eq("id", authData.user.id)
    .select("name, email, role")
    .single();

  if (error) throw error;
  return toAuthenticatedUser(authData.user, data);
}

export async function deleteAccount() {
  const supabase = createClient();
  const { error } = await supabase.rpc("delete_own_account");
  if (error) throw error;

  const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
  if (signOutError) throw signOutError;
}

export async function signOut() {
  const { error } = await createClient().auth.signOut();
  if (error) throw error;
}

export function homePathFor(role: UserRole) {
  if (role === "student") return "/student/dashboard";
  if (role === "teacher") return "/teacher/dashboard";
  return "/admin/dashboard";
}
