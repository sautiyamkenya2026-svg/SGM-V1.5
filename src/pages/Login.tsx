import { useState } from "react";
import { CarFront } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { toast } from "@/hooks/use-toast";

export function Login() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = mode === "signin"
      ? await signIn(email, password)
      : await signUp(email, password, displayName || email);
    setBusy(false);
    if (res.error) {
      toast({ title: mode === "signin" ? "Sign in failed" : "Sign up failed", description: res.error, variant: "destructive" });
    } else if (mode === "signup") {
      toast({ title: "Account created", description: "You can now sign in." });
      setMode("signin");
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between gradient-hero p-10 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(42_88%_55%/0.35),transparent_60%)]" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-md border-2 border-accent/70 bg-gradient-gold shadow-glow overflow-hidden">
            <img src="/favicon.png" alt="Golden Automotive Solution" width={48} height={48} className="h-11 w-11 object-contain" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">Golden Automotive</h1>
            <p className="text-xs text-white/70 uppercase tracking-wider">Solution</p>
          </div>
        </div>
        <div className="relative z-10 space-y-6">
          <h2 className="font-display text-5xl font-bold leading-tight">
            Run your garage like<br/><span className="text-accent">a control room.</span>
          </h2>
          <p className="text-white/70 max-w-md">
            One workspace for jobs, stock across Nairobi shop & garage store, suppliers, and full vehicle inspections.
          </p>
        </div>
        <p className="relative z-10 text-xs text-white/40">© 2026 Golden Automotive Solution</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p className="text-sm text-muted-foreground">
              {mode === "signin" ? "Sign in to manage your garage" : "First user becomes Reception by default"}
            </p>
          </div>

          <Tabs value={mode} onValueChange={(v) => setMode(v as "signin" | "signup")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value={mode}>
              <form onSubmit={submit} className="space-y-4 mt-4">
                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Display name</Label>
                    <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Jane Mwangi" required />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
                </div>
                <Button type="submit" disabled={busy} className="w-full bg-gradient-primary hover:opacity-90 shadow-md">
                  {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default Login;
