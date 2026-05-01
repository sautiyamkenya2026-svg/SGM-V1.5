import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  TrendingUp, Users, Package, Star, Send, FileSearch, Search, Loader2, CarFront,
  Wallet, FileText as FileTextIcon, Wrench, History as HistoryIcon, Palette, DollarSign,
} from "lucide-react";
import { revenueData, mechanics, inventory, auditLog } from "@/lib/mock-data";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface JobLookup {
  job: any;
  previous: any[];
  parts: any[];
  petty: any[];
  invoices: any[];
  toolAssignments: any[];
  inspections: any[];
  gatePasses: any[];
}

export default function Reports() {
  const total = revenueData.reduce((s, d) => s + d.revenue, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">Owner intelligence center · Job-360, financials, mechanics, parts</p>
      </div>

      <Tabs defaultValue="job360">
        <TabsList className="flex-wrap">
          <TabsTrigger value="job360">Job 360°</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="mechanics">Mechanics</TabsTrigger>
          <TabsTrigger value="parts">Parts</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="job360" className="mt-4">
          <Job360 />
        </TabsContent>

        <TabsContent value="financial" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="stat-card">
              <p className="text-xs text-muted-foreground">This week</p>
              <p className="text-3xl font-bold mt-1">KSh {total.toLocaleString()}</p>
              <p className="text-xs text-success mt-1 flex items-center gap-1"><TrendingUp className="h-3 w-3" />+12.4% vs last week</p>
            </Card>
            <Card className="stat-card">
              <p className="text-xs text-muted-foreground">Labor income</p>
              <p className="text-3xl font-bold mt-1">KSh {revenueData.reduce((s,d)=>s+d.labor,0).toLocaleString()}</p>
            </Card>
            <Card className="stat-card">
              <p className="text-xs text-muted-foreground">Parts margin</p>
              <p className="text-3xl font-bold mt-1">KSh {revenueData.reduce((s,d)=>s+d.parts,0).toLocaleString()}</p>
            </Card>
          </div>

          <Card className="p-5">
            <h3 className="font-semibold mb-4">Revenue · Last 7 days</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  <Legend />
                  <Bar dataKey="parts" stackId="a" fill="hsl(var(--primary))" radius={[0,0,0,0]} />
                  <Bar dataKey="labor" stackId="a" fill="hsl(var(--accent))" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="mechanics" className="mt-4">
          <Card>
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-xs uppercase text-muted-foreground">
                <th className="p-3">Mechanic</th><th className="p-3 text-right">Jobs</th>
                <th className="p-3 text-right">Avg time</th><th className="p-3 text-right">Comebacks</th><th className="p-3 text-right">Rating</th>
              </tr></thead>
              <tbody>
                {mechanics.map(m => (
                  <tr key={m.name} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="p-3 font-medium flex items-center gap-2"><Users className="h-4 w-4 text-muted-foreground" />{m.name}</td>
                    <td className="p-3 text-right font-bold">{m.jobs}</td>
                    <td className="p-3 text-right">{m.avgTime}</td>
                    <td className="p-3 text-right">{m.comebacks > 2 ? <Badge variant="destructive">{m.comebacks}</Badge> : m.comebacks}</td>
                    <td className="p-3 text-right flex items-center justify-end gap-1"><Star className="h-3 w-3 fill-warning text-warning" />{m.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        <TabsContent value="parts" className="mt-4 grid gap-4 md:grid-cols-2">
          <Card className="p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><Package className="h-4 w-4 text-primary" />Fast moving parts</h3>
            {inventory.slice(0, 4).map(p => (
              <div key={p.id} className="flex justify-between text-sm py-2 border-b last:border-0">
                <span>{p.name}</span><span className="font-bold">{Math.floor(Math.random()*50)+20} sold</span>
              </div>
            ))}
          </Card>
          <Card className="p-5 border-warning/40 bg-warning/5">
            <h3 className="font-semibold mb-3">Suspicious usage</h3>
            <p className="text-sm">Parts issued without job# are flagged here. Tip: always pick a job number when recording a sale or issue.</p>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="mt-4">
          <Card className="p-5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Vehicles due for service</h3>
              <Button size="sm" className="bg-gradient-primary"><Send className="h-4 w-4 mr-2" />Send SMS reminders</Button>
            </div>
            <div className="space-y-2">
              {["KCA 123A · James Mwangi", "KBT 902M · Tony Wafula", "KCE 776L · Ivy Kamau"].map(v => (
                <div key={v} className="flex justify-between items-center bg-muted/40 rounded-md p-3 text-sm">
                  <span>{v}</span><Badge variant="secondary">Due in 5 days</Badge>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <Card>
            <div className="p-4 border-b flex items-center gap-2"><FileSearch className="h-4 w-4 text-primary" /><h3 className="font-semibold">Activity audit</h3></div>
            <div className="divide-y">
              {auditLog.map((a, i) => (
                <div key={i} className="flex items-center justify-between p-3 text-sm hover:bg-muted/40">
                  <div><p className="font-medium">{a.action}</p><p className="text-xs text-muted-foreground">{a.user}</p></div>
                  <span className="text-xs text-muted-foreground font-mono">{a.time}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Job360() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<JobLookup | null>(null);
  const [loading, setLoading] = useState(false);

  const search = async () => {
    const q = query.trim().toUpperCase();
    if (!q) { toast.error("Type a job number (JOB-0001) or plate"); return; }
    setLoading(true);
    setData(null);
    // Try by job_no first, fall back to plate (most recent)
    const isJobNo = /^JOB[- ]?\d+/i.test(q);
    let job: any = null;
    if (isJobNo) {
      const norm = q.replace(/\s/g, "").replace(/^JOB-?/i, "JOB-");
      const { data } = await supabase.from("jobs").select("*").eq("job_no", norm).maybeSingle();
      job = data;
    }
    if (!job) {
      const { data } = await supabase.from("jobs").select("*").eq("plate", q)
        .order("created_at", { ascending: false }).limit(1).maybeSingle();
      job = data;
    }
    if (!job) { toast.error("No job or plate matched"); setLoading(false); return; }

    // Pull everything tied to this job_id and previous jobs for the same plate
    const [
      { data: previous },
      { data: parts },
      { data: petty },
      { data: invoices },
      { data: toolAssignments },
      { data: inspections },
      { data: gatePasses },
    ] = await Promise.all([
      supabase.from("jobs").select("id, job_no, complaint, completed_at, created_at, status").eq("plate", job.plate).neq("id", job.id).order("created_at", { ascending: false }),
      supabase.from("stock_movements").select("*, parts(name, sku)").eq("job_id", job.id),
      supabase.from("petty_cash_entries").select("*").eq("job_id", job.id),
      supabase.from("invoices").select("*").eq("job_id", job.id),
      supabase.from("tool_assignments").select("*, tools(name, code), mechanics(name)").eq("job_id", job.id),
      supabase.from("inspections").select("id, manual_done, obd_done, status, created_at").eq("job_id", job.id),
      supabase.from("gate_passes").select("*").eq("job_id", job.id),
    ]);

    setData({
      job,
      previous: previous ?? [],
      parts: parts ?? [],
      petty: petty ?? [],
      invoices: invoices ?? [],
      toolAssignments: toolAssignments ?? [],
      inspections: inspections ?? [],
      gatePasses: gatePasses ?? [],
    });
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <Label>Look up a job number or vehicle plate</Label>
        <div className="flex gap-2 mt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="JOB-0042  or  KCA 123A"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && search()}
              className="pl-9"
            />
          </div>
          <Button onClick={search} disabled={loading} className="bg-gradient-primary">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Pulls everything: timeline, mechanics, parts, petty cash, tools taken, inspections, invoices, gate pass and history of previous visits.
        </p>
      </Card>

      {data && <JobReport report={data} />}
    </div>
  );
}

function JobReport({ report }: { report: JobLookup }) {
  const { job, previous, parts, petty, invoices, toolAssignments, inspections, gatePasses } = report;

  const partsCost = parts.reduce((s, m) => s + (Number(m.buy_price ?? m.unit_price ?? 0) * Number(m.qty ?? 0)), 0);
  const partsRevenue = parts.reduce((s, m) => s + (Number(m.sell_price ?? m.unit_price ?? 0) * Number(m.qty ?? 0)), 0);
  const pettyTotal = petty.reduce((s, e) => s + Number(e.amount ?? 0), 0);
  const invoiced = invoices.reduce((s, i) => s + Number(i.amount ?? 0), 0);
  const paid = invoices.reduce((s, i) => s + Number(i.amount_paid ?? 0), 0);
  const profit = (invoiced || Number(job.estimate)) - partsCost - pettyTotal;

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-mono font-bold text-primary">{job.job_no}</p>
            <h2 className="text-2xl font-bold flex items-center gap-2"><CarFront className="h-5 w-5" />{job.plate}</h2>
            <p className="text-sm text-muted-foreground">{job.vehicle_label ?? "—"} · {job.customer_name ?? "—"} · {job.customer_phone ?? "—"}</p>
            {job.paint_color_code && <Badge className="mt-2"><Palette className="h-3 w-3 mr-1" />{job.paint_color_code}</Badge>}
          </div>
          <div className="text-right">
            <Badge variant="outline" className="capitalize">{job.status}</Badge>
            <p className="text-xs text-muted-foreground mt-2">In: {new Date(job.started_at).toLocaleString()}</p>
            {job.completed_at && <p className="text-xs text-muted-foreground">Done: {new Date(job.completed_at).toLocaleString()}</p>}
          </div>
        </div>
      </Card>

      {/* FINANCIALS */}
      <div className="grid gap-3 md:grid-cols-5">
        <Card className="p-4"><p className="text-xs text-muted-foreground">Estimate</p><p className="text-xl font-bold">KSh {Number(job.estimate).toLocaleString()}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Parts cost</p><p className="text-xl font-bold">KSh {partsCost.toLocaleString()}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Parts billed</p><p className="text-xl font-bold">KSh {partsRevenue.toLocaleString()}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Petty cash</p><p className="text-xl font-bold">KSh {pettyTotal.toLocaleString()}</p></Card>
        <Card className="p-4"><p className="text-xs text-muted-foreground">Profit (est)</p><p className={`text-xl font-bold ${profit >= 0 ? "text-success" : "text-destructive"}`}>KSh {profit.toLocaleString()}</p></Card>
      </div>

      {/* PEOPLE & TIMELINE */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-semibold flex items-center gap-2 mb-3"><Wrench className="h-4 w-4 text-primary" />People & Timeline</h3>
          <ul className="space-y-2 text-sm">
            <li>📥 <strong>Check-in:</strong> {new Date(job.started_at).toLocaleString()}</li>
            <li>🔧 <strong>Mechanic:</strong> {job.mechanic ?? "Unassigned"}</li>
            {inspections.length > 0 && <li>🩺 <strong>Inspections:</strong> {inspections.length} ({inspections.filter(i => i.status === "finished").length} finished)</li>}
            {toolAssignments.length > 0 && (
              <li>🛠️ <strong>Tools taken:</strong>
                <ul className="ml-4 mt-1">
                  {toolAssignments.map(t => (
                    <li key={t.id} className="text-xs">{t.tools?.name} → {t.mechanics?.name} {t.returned_at ? "(returned)" : "(still out)"}</li>
                  ))}
                </ul>
              </li>
            )}
            {job.completed_at && <li>✅ <strong>Completed:</strong> {new Date(job.completed_at).toLocaleString()}</li>}
            {gatePasses[0] && <li>🚪 <strong>Gate pass:</strong> {gatePasses[0].pass_no} on {new Date(gatePasses[0].issued_at).toLocaleString()}</li>}
            {job.customer_feedback && <li>💬 <strong>Feedback:</strong> {job.customer_feedback}</li>}
          </ul>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold flex items-center gap-2 mb-3"><HistoryIcon className="h-4 w-4 text-primary" />Vehicle history ({previous.length})</h3>
          {previous.length === 0 ? (
            <p className="text-sm text-muted-foreground">First visit for this plate.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {previous.map(p => (
                <li key={p.id} className="flex justify-between bg-muted/40 rounded p-2">
                  <span><strong className="font-mono text-primary">{p.job_no}</strong> · {p.complaint ?? "—"}</span>
                  <span className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* PARTS */}
      <Card className="p-5">
        <h3 className="font-semibold flex items-center gap-2 mb-3"><Package className="h-4 w-4 text-primary" />Parts ordered / used ({parts.length})</h3>
        {parts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No parts linked to this job.</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="border-b text-xs uppercase text-muted-foreground"><th className="text-left p-2">Part</th><th className="text-right p-2">Qty</th><th className="text-right p-2">Buy</th><th className="text-right p-2">Sell</th><th className="text-right p-2">Type</th></tr></thead>
            <tbody>
              {parts.map((m, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="p-2">{m.parts?.name ?? "—"} <span className="text-xs text-muted-foreground">{m.parts?.sku ?? ""}</span></td>
                  <td className="p-2 text-right">{m.qty}</td>
                  <td className="p-2 text-right">{m.buy_price ? `KSh ${Number(m.buy_price).toLocaleString()}` : "—"}</td>
                  <td className="p-2 text-right">{m.sell_price ? `KSh ${Number(m.sell_price).toLocaleString()}` : "—"}</td>
                  <td className="p-2 text-right text-xs font-mono">{m.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* DOCUMENTS */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-semibold flex items-center gap-2 mb-3"><FileTextIcon className="h-4 w-4 text-primary" />Invoices / Quotations / Receipts ({invoices.length})</h3>
          {invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No documents yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {invoices.map(i => (
                <li key={i.id} className="flex justify-between bg-muted/40 rounded p-2">
                  <span>{i.doc_type ?? "invoice"} · {i.invoice_no ?? i.id.slice(0, 8)}</span>
                  <span>KSh {Number(i.amount).toLocaleString()} · paid {Number(i.amount_paid).toLocaleString()}</span>
                </li>
              ))}
              <li className="pt-2 border-t flex justify-between font-bold"><span>Totals</span><span>KSh {invoiced.toLocaleString()} / paid {paid.toLocaleString()}</span></li>
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold flex items-center gap-2 mb-3"><Wallet className="h-4 w-4 text-primary" />Petty cash on this job ({petty.length})</h3>
          {petty.length === 0 ? (
            <p className="text-sm text-muted-foreground">No petty cash linked.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {petty.map(e => (
                <li key={e.id} className="flex justify-between bg-muted/40 rounded p-2">
                  <span>{e.payee ?? e.details ?? e.type}</span>
                  <span>KSh {Number(e.amount).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* PROFIT BANNER */}
      <Card className={`p-5 ${profit >= 0 ? "border-success/50 bg-success/5" : "border-destructive/50 bg-destructive/5"}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2"><DollarSign className="h-4 w-4" />Bottom line</h3>
          <p className={`text-2xl font-bold ${profit >= 0 ? "text-success" : "text-destructive"}`}>KSh {profit.toLocaleString()}</p>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          (Invoiced {invoiced ? `KSh ${invoiced.toLocaleString()}` : `Estimate KSh ${Number(job.estimate).toLocaleString()}`}) − Parts cost − Petty cash
        </p>
      </Card>
    </div>
  );
}
