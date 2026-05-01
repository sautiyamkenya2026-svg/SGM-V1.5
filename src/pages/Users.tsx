import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useAuth, type Role } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserPlus, ShieldAlert } from "lucide-react";

type RoleRow = { user_id: string; role: Role };
type ProfileRow = { id: string; display_name: string | null; email: string | null };

const baseRoles: Role[] = ["admin", "reception", "mechanic", "storekeeper", "gateman"];

export default function Users() {
  const { user, hasRole } = useAuth();
  const isSuper = hasRole("super_admin");
  const isAdmin = hasRole("admin");
  const canAccess = isSuper || isAdmin;

  const allowedRoles = useMemo<Role[]>(
    () => (isSuper ? ([...baseRoles, "super_admin"] as Role[]) : baseRoles),
    [isSuper],
  );

  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<Role>("reception");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    const [{ data: r }, { data: p }] = await Promise.all([
      supabase.from("user_roles").select("user_id, role"),
      supabase.from("profiles").select("id, display_name, email"),
    ]);
    setRoles((r ?? []) as RoleRow[]);
    setProfiles((p ?? []) as ProfileRow[]);
    setLoading(false);
  };

  useEffect(() => {
    if (canAccess) load();
  }, [canAccess]);

  if (!canAccess) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex items-center gap-3 p-6 text-muted-foreground">
            <ShieldAlert className="h-5 w-5" />
            You don't have permission to manage users.
          </CardContent>
        </Card>
      </div>
    );
  }

  const submit = async () => {
    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.functions.invoke("admin-create-user", {
      body: { email, password, displayName: displayName || email, role },
    });
    setSubmitting(false);
    if (error || (data as any)?.error) {
      toast.error((data as any)?.error ?? error?.message ?? "Failed to create user");
      return;
    }
    toast.success(`User ${email} created as ${role}`);
    setEmail(""); setPassword(""); setDisplayName(""); setRole("reception");
    setOpen(false);
    load();
  };

  // Group roles by user (a user can have several)
  const userMap = new Map<string, { profile?: ProfileRow; roles: Role[] }>();
  for (const p of profiles) userMap.set(p.id, { profile: p, roles: [] });
  for (const r of roles) {
    const entry = userMap.get(r.user_id) ?? { profile: undefined, roles: [] };
    // If admin is viewing, RLS already hides super_admin rows; this is just defensive
    if (!isSuper && r.role === "super_admin") continue;
    entry.roles.push(r.role);
    userMap.set(r.user_id, entry);
  }
  const rows = Array.from(userMap.entries())
    .filter(([, v]) => v.profile || v.roles.length)
    .sort((a, b) => (a[1].profile?.email ?? "").localeCompare(b[1].profile?.email ?? ""));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">User Management</h1>
          <p className="text-sm text-muted-foreground">
            {isSuper ? "Super Admin view — full control" : "Admin view — cannot create super admins"}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><UserPlus className="mr-2 h-4 w-4" />Add user</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create new user</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Display name</Label><Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></div>
              <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              <div><Label>Temporary password</Label><Input type="text" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
              <div>
                <Label>Role</Label>
                <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {allowedRoles.map((r) => (
                      <SelectItem key={r} value={r} className="capitalize">{r.replace("_", " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!isSuper && (
                  <p className="mt-1 text-[11px] text-muted-foreground">Admins cannot create super admins.</p>
                )}
              </div>
              <Button onClick={submit} disabled={submitting} className="w-full">
                {submitting ? "Creating..." : "Create user"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle>All users</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Roles</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={3}>Loading…</TableCell></TableRow>}
              {!loading && rows.length === 0 && (
                <TableRow><TableCell colSpan={3} className="text-muted-foreground">No users found</TableCell></TableRow>
              )}
              {rows.map(([uid, v]) => (
                <TableRow key={uid}>
                  <TableCell>{v.profile?.display_name ?? "—"}{uid === user?.id && <span className="ml-2 text-[10px] text-muted-foreground">(you)</span>}</TableCell>
                  <TableCell>{v.profile?.email ?? "—"}</TableCell>
                  <TableCell className="space-x-1">
                    {v.roles.length === 0 && <span className="text-muted-foreground">—</span>}
                    {v.roles.map((r) => (
                      <Badge key={r} variant={r === "super_admin" ? "destructive" : r === "admin" ? "default" : "secondary"} className="capitalize">
                        {r.replace("_", " ")}
                      </Badge>
                    ))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
