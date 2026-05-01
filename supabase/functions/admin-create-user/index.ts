// Admin / Super-admin endpoint to create a new user with a role.
// Rules:
//  - Caller must be authenticated.
//  - To create role 'super_admin' caller must already be 'super_admin'.
//  - To create role 'admin' caller must be 'admin' or 'super_admin'.
//  - Other roles: caller must be 'admin' or 'super_admin'.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Role = "super_admin" | "admin" | "reception" | "mechanic" | "storekeeper" | "gateman";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await userClient.auth.getUser();
    if (!caller) return json({ error: "Not authenticated" }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: callerRoles } = await admin
      .from("user_roles").select("role").eq("user_id", caller.id);
    const roles = (callerRoles ?? []).map((r) => r.role as Role);
    const isSuper = roles.includes("super_admin");
    const isAdmin = roles.includes("admin");
    if (!isSuper && !isAdmin) return json({ error: "Forbidden" }, 403);

    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const displayName = String(body.displayName ?? email);
    const role = String(body.role ?? "reception") as Role;

    if (!email || !password) return json({ error: "Email and password required" }, 400);
    if (role === "super_admin" && !isSuper) return json({ error: "Only super admins can create super admins" }, 403);

    // Create user (auto-confirmed so they can log in immediately)
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: displayName },
    });
    if (createErr || !created.user) return json({ error: createErr?.message ?? "Create failed" }, 400);

    // The handle_new_user trigger inserts a default 'reception' role; replace it.
    await admin.from("user_roles").delete().eq("user_id", created.user.id);
    const { error: roleErr } = await admin
      .from("user_roles").insert({ user_id: created.user.id, role });
    if (roleErr) return json({ error: roleErr.message }, 400);

    // Audit (always log; super_admin actions visible only to super_admin via RLS)
    await admin.from("super_admin_audit").insert({
      actor_id: caller.id,
      action: "create_user",
      target_id: created.user.id,
      details: { email, role },
    });

    return json({ ok: true, user_id: created.user.id });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json" },
  });
}
