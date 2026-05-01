import { useEffect, useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, Wrench, Package, CheckCircle2, ArrowLeft, Clock, User, FileText, Sparkles,
  Stethoscope, ClipboardList, Receipt, FileSignature, ShieldCheck, History, Palette, DollarSign,
  PackagePlus, PackageMinus,
} from "lucide-react";
import { CameraInput } from "@/components/CameraInput";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import {
  generateInvoicePDF, generateQuotationPDF, generateReceiptPDF,
  generateJobCardPDF, generateGatePassPDF,
} from "@/lib/pdf-templates";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type JobStatus = "diagnosis" | "diagnosed" | "parts" | "repair" | "approval" | "completed" | "closed";

interface Job {
  id: string;
  job_no: string;
  plate: string;
  customer_name: string | null;
  customer_phone: string | null;
  vehicle_label: string | null;
  complaint: string | null;
  mechanic: string | null;
  estimate: number;
  status: JobStatus;
  service_type: string | null;
  paint_color_code: string | null;
  previous_job_id: string | null;
  customer_feedback: string | null;
  gate_pass_issued: boolean;
  started_at: string;
  completed_at: string | null;
  paid_at: string | null;
  notes: string | null;
}

const columns: { key: JobStatus; label: string; color: string }[] = [
  { key: "diagnosis",  label: "Awaiting Diagnosis",    color: "bg-status-diag" },
  { key: "diagnosed",  label: "Diagnosed",             color: "bg-status-diagnosed" },
  { key: "parts",      label: "Awaiting Parts",        color: "bg-status-parts" },
  { key: "repair",     label: "In Repair",             color: "bg-status-repair" },
  { key: "approval",   label: "Awaiting Approval",     color: "bg-status-approval" },
  { key: "completed",  label: "Completed",             color: "bg-status-done" },
];

const elapsed = (iso: string) => {
  const ms = Date.now() - new Date(iso).getTime();
  const h = Math.floor(ms / 3.6e6);
  if (h < 1) return `${Math.floor(ms / 6e4)}m`;
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
};

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [openJob, setOpenJob] = useState<Job | null>(null);
  const [tab, setTab] = useState("active");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setJobs((data ?? []) as Job[]);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: JobStatus) => {
    const patch: any = { status };
    if (status === "completed") patch.completed_at = new Date().toISOString();
    const { error } = await supabase.from("jobs").update(patch).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success(`Moved to ${status}`); load(); }
  };

  if (openJob) return (
    <JobWorkspace
      jobId={openJob.id}
      onBack={() => { setOpenJob(null); load(); }}
      onMoveStatus={(s) => updateStatus(openJob.id, s)}
    />
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Jobs</h1>
        <p className="text-sm text-muted-foreground">Every car gets a job number — and that number ties everything together</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="checkin">Check-In</TabsTrigger>
          <TabsTrigger value="active">Active Jobs</TabsTrigger>
          <TabsTrigger value="billing">Completed / Gate Pass</TabsTrigger>
        </TabsList>

        <TabsContent value="checkin" className="mt-4">
          <CheckInForm onCreated={() => { setTab("active"); load(); }} userId={user?.id} />
        </TabsContent>

        <TabsContent value="active" className="mt-4">
          {loading ? (
            <p className="text-center text-muted-foreground py-8">Loading…</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
              {columns.map(col => {
                const items = jobs.filter(j => j.status === col.key);
                return (
                  <div key={col.key} className="flex flex-col rounded-xl bg-muted/30 p-3">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${col.color}`} />
                        <h3 className="text-sm font-semibold">{col.label}</h3>
                      </div>
                      <Badge variant="secondary" className="h-5 text-[10px]">{items.length}</Badge>
                    </div>
                    <div className="space-y-2 min-h-[100px]">
                      {items.map(j => (
                        <Card
                          key={j.id}
                          className="p-3 hover:shadow-md hover:border-primary/40 transition-all bg-card cursor-pointer"
                          onClick={() => setOpenJob(j)}
                        >
                          <div className="flex items-start justify-between mb-1">
                            <span className="text-xs font-mono text-primary font-bold">{j.job_no}</span>
                            <Badge variant="outline" className="text-[10px] h-4">{elapsed(j.started_at)}</Badge>
                          </div>
                          <p className="font-bold text-sm">{j.plate}</p>
                          <p className="text-xs text-muted-foreground truncate">{j.vehicle_label ?? "—"}</p>
                          <div className="mt-2 pt-2 border-t flex items-center justify-between text-[11px]">
                            <span className="flex items-center gap-1 text-muted-foreground"><User className="h-3 w-3" />{j.mechanic ?? "Unassigned"}</span>
                            {j.previous_job_id && (
                              <span className="flex items-center gap-1 text-amber-600" title="Re-admitted vehicle"><History className="h-3 w-3" /></span>
                            )}
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="billing" className="mt-4">
          <Card>
            <div className="p-4 border-b">
              <h3 className="font-semibold">Completed jobs ready for billing & gate pass</h3>
            </div>
            <div className="divide-y">
              {jobs.filter(j => j.status === "completed" || j.status === "closed").map(j => (
                <BillingRow key={j.id} job={j} onOpen={() => setOpenJob(j)} onChange={load} />
              ))}
              {jobs.filter(j => j.status === "completed" || j.status === "closed").length === 0 && (
                <p className="p-6 text-center text-muted-foreground text-sm">No completed jobs yet.</p>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BillingRow({ job, onOpen, onChange }: { job: Job; onOpen: () => void; onChange: () => void }) {
  const issueGatePass = async () => {
    const { data, error } = await supabase
      .from("gate_passes")
      .insert({ job_id: job.id })
      .select()
      .single();
    if (error) { toast.error(error.message); return; }
    await supabase.from("jobs").update({ gate_pass_issued: true, status: "closed", closed_at: new Date().toISOString() }).eq("id", job.id);
    await generateGatePassPDF({
      pass_no: data.pass_no,
      job_no: job.job_no,
      plate: job.plate,
      vehicle: job.vehicle_label ?? "",
      customer_name: job.customer_name ?? "",
      customer_phone: job.customer_phone ?? "",
      amount_paid: job.estimate,
      issued_by: "Reception",
      date: new Date().toLocaleString(),
    });
    toast.success("Gate pass issued — drive safely!");
    onChange();
  };

  return (
    <div className="flex items-center justify-between p-4 hover:bg-muted/40">
      <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={onOpen}>
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-success/10 text-success">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold">{job.plate} <span className="text-xs font-mono text-primary ml-1">{job.job_no}</span></p>
          <p className="text-xs text-muted-foreground">{job.customer_name ?? "—"} · {job.vehicle_label ?? "—"}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-bold text-sm">KSh {Number(job.estimate).toLocaleString()}</span>
        {job.gate_pass_issued ? (
          <Badge className="bg-success">Gate pass issued</Badge>
        ) : (
          <Button size="sm" className="bg-gradient-primary" onClick={issueGatePass}>
            <ShieldCheck className="h-3 w-3 mr-1" />Issue gate pass
          </Button>
        )}
      </div>
    </div>
  );
}

function CheckInForm({ onCreated, userId }: { onCreated: () => void; userId?: string }) {
  const [plate, setPlate] = useState("");
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [mechanic, setMechanic] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [complaint, setComplaint] = useState("");
  const [serviceType, setServiceType] = useState<string>("mechanical");
  const [paintCode, setPaintCode] = useState("");
  const [estimate, setEstimate] = useState("");
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<{ count: number; lastJobNo?: string }>({ count: 0 });

  // Re-admission detection
  useEffect(() => {
    const p = plate.trim().toUpperCase();
    if (p.length < 4) { setHistory({ count: 0 }); return; }
    const t = setTimeout(async () => {
      const { data } = await supabase
        .from("jobs")
        .select("job_no")
        .eq("plate", p)
        .order("created_at", { ascending: false })
        .limit(5);
      setHistory({ count: data?.length ?? 0, lastJobNo: data?.[0]?.job_no });
    }, 400);
    return () => clearTimeout(t);
  }, [plate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim()) { toast.error("Plate is required"); return; }
    setBusy(true);
    const { error } = await supabase.from("jobs").insert({
      plate: plate.trim().toUpperCase(),
      customer_name: customer || null,
      customer_phone: phone || null,
      vehicle_label: vehicle || null,
      mechanic: mechanic || null,
      complaint: complaint || null,
      service_type: serviceType,
      paint_color_code: serviceType === "body" ? (paintCode || null) : null,
      estimate: Number(estimate || 0),
      status: "diagnosis",
      created_by: userId ?? null,
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else { toast.success("Job card created — number assigned"); onCreated(); }
  };

  return (
    <Card className="p-6 max-w-3xl">
      <h3 className="font-semibold mb-4 flex items-center gap-2"><Plus className="h-4 w-4 text-primary" />New Check-In</h3>

      {history.count > 0 && (
        <div className="mb-4 rounded-md border-2 border-amber-500/40 bg-amber-500/10 p-3 text-sm flex items-start gap-2">
          <History className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">Welcome back! This vehicle has {history.count} previous job{history.count > 1 ? "s" : ""}.</p>
            <p className="text-xs text-amber-700 dark:text-amber-300">Last job: {history.lastJobNo}. Past history will auto-link to this new job.</p>
          </div>
        </div>
      )}

      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Plate Number</Label>
          <div className="flex gap-2">
            <Input placeholder="KCA 123A" value={plate} onChange={e => setPlate(e.target.value)} required />
            <CameraInput onPick={(_, url) => setPhotos(p => ({ ...p, plate: url }))} />
          </div>
          {photos.plate && <img src={photos.plate} alt="plate" className="h-12 rounded mt-1" />}
        </div>
        <div className="space-y-2">
          <Label>Customer</Label>
          <Input placeholder="Customer name" value={customer} onChange={e => setCustomer(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input placeholder="+254 7XX XXX XXX" value={phone} onChange={e => setPhone(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Vehicle (make / model)</Label>
          <Input placeholder="Toyota Premio 2008" value={vehicle} onChange={e => setVehicle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Service type</Label>
          <Select value={serviceType} onValueChange={setServiceType}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="mechanical">Mechanical</SelectItem>
              <SelectItem value="service">Service</SelectItem>
              <SelectItem value="body">Body / Paint</SelectItem>
              <SelectItem value="diagnosis">Diagnosis only</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {serviceType === "body" && (
          <div className="space-y-2">
            <Label className="flex items-center gap-1"><Palette className="h-3 w-3" />Paint colour code</Label>
            <Input placeholder="e.g. 1G3 (Toyota Magnetic Gray)" value={paintCode} onChange={e => setPaintCode(e.target.value)} />
          </div>
        )}
        <div className="space-y-2">
          <Label>Assign mechanic</Label>
          <Input placeholder="John K." value={mechanic} onChange={e => setMechanic(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Estimate (KSh)</Label>
          <Input type="number" placeholder="0" value={estimate} onChange={e => setEstimate(e.target.value)} />
        </div>
        <div className="md:col-span-2 space-y-2">
          <Label>Customer complaint</Label>
          <Textarea placeholder="Describe what the customer reported…" value={complaint} onChange={e => setComplaint(e.target.value)} />
        </div>
        <div className="md:col-span-2 space-y-2">
          <Label>Vehicle photos (4 angles) — tap to take photo or pick from files</Label>
          <div className="grid grid-cols-4 gap-3">
            {["front", "back", "left", "right"].map(side => (
              <div key={side} className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-muted/40 flex flex-col items-center justify-center gap-1 relative overflow-hidden">
                {photos[side] ? (
                  <img src={photos[side]} alt={side} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-muted-foreground capitalize">{side}</span>
                )}
                <div className="absolute bottom-1 right-1">
                  <CameraInput
                    size="sm"
                    onPick={(_, url) => setPhotos(p => ({ ...p, [side]: url }))}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="md:col-span-2 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => { setPlate(""); setCustomer(""); setPhone(""); setMechanic(""); setVehicle(""); setComplaint(""); setEstimate(""); setPhotos({}); setPaintCode(""); }}>Reset</Button>
          <Button type="submit" disabled={busy} className="bg-gradient-primary">
            <Plus className="h-4 w-4 mr-2" />{busy ? "Creating…" : "Create Job Card"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

// ===== Job workspace (single job detail) =====
function JobWorkspace({ jobId, onBack, onMoveStatus }: {
  jobId: string;
  onBack: () => void;
  onMoveStatus: (s: JobStatus) => void;
}) {
  const [job, setJob] = useState<Job | null>(null);
  const [previous, setPrevious] = useState<Job | null>(null);
  const [partsUsed, setPartsUsed] = useState<any[]>([]);
  const [pettyForJob, setPettyForJob] = useState<any[]>([]);
  const [invoicesForJob, setInvoicesForJob] = useState<any[]>([]);

  const load = async () => {
    const { data: j } = await supabase.from("jobs").select("*").eq("id", jobId).maybeSingle();
    setJob(j as any);
    if (j?.previous_job_id) {
      const { data: prev } = await supabase.from("jobs").select("*").eq("id", j.previous_job_id).maybeSingle();
      setPrevious(prev as any);
    }
    const [{ data: m }, { data: p }, { data: inv }] = await Promise.all([
      supabase.from("stock_movements").select("*, parts(name, sku)").eq("job_id", jobId),
      supabase.from("petty_cash_entries").select("*").eq("job_id", jobId),
      supabase.from("invoices").select("*").eq("job_id", jobId),
    ]);
    setPartsUsed(m ?? []);
    setPettyForJob(p ?? []);
    setInvoicesForJob(inv ?? []);
  };
  useEffect(() => { load(); }, [jobId]);

  if (!job) return <p className="text-center text-muted-foreground py-8">Loading…</p>;

  const partsCost = partsUsed.reduce((s, m) => s + (Number(m.buy_price ?? m.unit_price ?? 0) * Number(m.qty ?? 0)), 0);
  const partsRevenue = partsUsed.reduce((s, m) => s + (Number(m.sell_price ?? m.unit_price ?? 0) * Number(m.qty ?? 0)), 0);
  const pettyTotal = pettyForJob.reduce((s, e) => s + Number(e.amount ?? 0), 0);
  const profit = partsRevenue - partsCost - pettyTotal + Number(job.estimate ?? 0) - partsRevenue;

  const docKind: "quotation" | "invoice" | "receipt" | null = (() => {
    if (["diagnosed", "parts", "approval"].includes(job.status)) return "quotation";
    if (["repair", "completed"].includes(job.status)) return "invoice";
    if (job.status === "closed") return "receipt";
    return null;
  })();

  const buildDocData = () => ({
    doc_no: undefined as string | undefined, // let DB issue a real doc number
    job_no: job.job_no,
    job_id: job.id,
    date: new Date(job.started_at).toISOString().slice(0, 10),
    customer_name: job.customer_name ?? "",
    customer_phone: job.customer_phone ?? "",
    plate: job.plate,
    lines: [{ description: `${job.service_type ?? "Service"} — ${job.complaint ?? "Workshop services"}`, qty: 1, unit_price: Number(job.estimate) }],
    served_by: job.mechanic ?? undefined,
    vat: false,
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}><ArrowLeft className="h-4 w-4 mr-2" />Back to jobs</Button>
        <div className="flex gap-2 flex-wrap">
          {job.status !== "completed" && job.status !== "closed" && (
            <Button size="sm" className="bg-success hover:bg-success/90" onClick={() => onMoveStatus("completed")}>
              <CheckCircle2 className="h-4 w-4 mr-2" />Mark complete
            </Button>
          )}
        </div>
      </div>

      {previous && (
        <Card className="p-4 border-amber-500/40 bg-amber-500/5">
          <div className="flex items-start gap-3">
            <History className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-sm">Re-admission</p>
              <p className="text-xs text-muted-foreground">
                Linked to previous job <span className="font-mono font-bold text-primary">{previous.job_no}</span> — {previous.complaint ?? "no complaint recorded"} ·{" "}
                {previous.completed_at ? `completed ${new Date(previous.completed_at).toLocaleDateString()}` : "open"}
              </p>
              {previous.paint_color_code && <p className="text-xs">Paint code on file: <strong>{previous.paint_color_code}</strong></p>}
            </div>
          </div>
        </Card>
      )}

      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-base font-mono font-bold text-primary">{job.job_no}</span>
              <Badge variant="outline" className="capitalize">{job.status}</Badge>
              <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />{elapsed(job.started_at)}</Badge>
              {job.paint_color_code && <Badge variant="secondary"><Palette className="h-3 w-3 mr-1" />{job.paint_color_code}</Badge>}
            </div>
            <h2 className="text-2xl font-bold mt-1">{job.plate}</h2>
            <p className="text-sm text-muted-foreground">{job.vehicle_label ?? "—"} · {job.customer_name ?? "—"} · {job.customer_phone ?? "—"}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Estimate</p>
            <p className="text-2xl font-bold">KSh {Number(job.estimate).toLocaleString()}</p>
          </div>
        </div>

        {/* Status mover */}
        <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
          {(["diagnosis", "diagnosed", "parts", "repair", "approval", "completed"] as JobStatus[]).map(s => (
            <Button
              key={s}
              size="sm"
              variant={job.status === s ? "default" : "outline"}
              className={job.status === s ? "bg-gradient-primary capitalize" : "capitalize"}
              onClick={() => onMoveStatus(s)}
            >
              {s}
            </Button>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2 space-y-4">
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-2"><FileText className="h-4 w-4 text-primary" />Customer complaint</h3>
            <p className="text-sm bg-muted/40 rounded-md p-3">{job.complaint ?? "—"}</p>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-accent" />Smart documents — system suggests based on job stage
            </h3>
            <p className="text-xs text-muted-foreground mb-3">
              Current stage: <strong className="capitalize text-foreground">{job.status}</strong> →{" "}
              {docKind === "quotation" && "issue a Quotation"}
              {docKind === "invoice" && "issue an Invoice"}
              {docKind === "receipt" && "issue a Receipt"}
              {docKind === null && "no document yet"}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant={docKind === "quotation" ? "default" : "outline"} size="sm"
                className={docKind === "quotation" ? "bg-gradient-primary" : ""}
                onClick={() => generateQuotationPDF(buildDocData())}>
                <FileSignature className="h-3 w-3 mr-1" />Quotation
              </Button>
              <Button variant={docKind === "invoice" ? "default" : "outline"} size="sm"
                className={docKind === "invoice" ? "bg-gradient-primary" : ""}
                onClick={() => generateInvoicePDF(buildDocData())}>
                <FileText className="h-3 w-3 mr-1" />Invoice
              </Button>
              <Button variant={docKind === "receipt" ? "default" : "outline"} size="sm"
                className={docKind === "receipt" ? "bg-gradient-primary" : ""}
                onClick={() => generateReceiptPDF({ ...buildDocData(), payment_mode: "CASH" })}>
                <Receipt className="h-3 w-3 mr-1" />Receipt
              </Button>
              <Button variant="outline" size="sm"
                onClick={() => generateJobCardPDF({
                  job_no: job.job_no, plate: job.plate, vehicle: job.vehicle_label ?? "",
                  customer_name: job.customer_name ?? "", customer_phone: job.customer_phone ?? "",
                  customer_complaint: job.complaint ?? "", technicians: job.mechanic ?? "",
                  paint_color_code: job.paint_color_code ?? undefined,
                })}>
                <ClipboardList className="h-3 w-3 mr-1" />Job Card
              </Button>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold flex items-center gap-2 mb-3"><DollarSign className="h-4 w-4 text-primary" />Profit (live)</h3>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-md bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Parts cost</p><p className="font-bold">KSh {partsCost.toLocaleString()}</p></div>
              <div className="rounded-md bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Parts billed</p><p className="font-bold">KSh {partsRevenue.toLocaleString()}</p></div>
              <div className="rounded-md bg-muted/40 p-3"><p className="text-xs text-muted-foreground">Petty cash</p><p className="font-bold">KSh {pettyTotal.toLocaleString()}</p></div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Estimate KSh {Number(job.estimate).toLocaleString()} · est. profit ≈ <strong className={profit >= 0 ? "text-success" : "text-destructive"}>KSh {profit.toLocaleString()}</strong></p>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2"><Package className="h-4 w-4 text-primary" />Parts on this job ({partsUsed.length})</h3>
            </div>
            <div className="flex gap-2 mb-3">
              <PartActionButton job={job} kind="sale" label="Issue part" icon={<PackageMinus className="h-3 w-3 mr-1" />} onDone={load} />
              <PartActionButton job={job} kind="restock" label="Restock" icon={<PackagePlus className="h-3 w-3 mr-1" />} onDone={load} />
            </div>
            {partsUsed.length === 0 ? (
              <p className="text-sm text-muted-foreground">No parts linked yet. Use the buttons above to issue or restock for this job.</p>
            ) : (
              <div className="space-y-2 text-sm">
                {partsUsed.map((m, i) => (
                  <div key={i} className="flex justify-between bg-muted/40 rounded p-2">
                    <span>{m.parts?.name ?? "—"} ×{m.qty}</span>
                    <span className="font-mono text-xs">{m.type}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-3"><Wrench className="h-4 w-4 text-primary" />Mechanic</h3>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                {(job.mechanic ?? "??").split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-semibold">{job.mechanic ?? "Unassigned"}</p>
                <p className="text-xs text-muted-foreground">{new Date(job.started_at).toLocaleDateString()}</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold mb-3">Documents on file</h3>
            <p className="text-sm text-muted-foreground">
              {invoicesForJob.length} invoice doc(s)
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ===== Part action button (Issue / Restock for this job) =====
function PartActionButton({ job, kind, label, icon, onDone }: {
  job: Job;
  kind: "sale" | "restock";
  label: string;
  icon: React.ReactNode;
  onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [parts, setParts] = useState<Array<{ id: string; name: string; sku: string; unit_cost: number; unit_price: number }>>([]);
  const [locations, setLocations] = useState<Array<{ id: string; name: string }>>([]);
  const [partId, setPartId] = useState("");
  const [locId, setLocId] = useState("");
  const [qty, setQty] = useState("1");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    (async () => {
      const [{ data: p }, { data: l }] = await Promise.all([
        supabase.from("parts").select("id, name, sku, unit_cost, unit_price").order("name"),
        supabase.from("locations").select("id, name").order("name"),
      ]);
      setParts(p ?? []);
      setLocations(l ?? []);
      if (l?.length) setLocId(l[0].id);
    })();
  }, [open]);

  const submit = async () => {
    const q = parseInt(qty, 10);
    if (!partId || !locId || !q || q <= 0) {
      toast.error("Pick a part, location and quantity");
      return;
    }
    setBusy(true);
    const part = parts.find((x) => x.id === partId);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("stock_movements").insert({
      part_id: partId,
      location_id: locId,
      type: kind,
      qty: q,
      unit_price: kind === "sale" ? Number(part?.unit_price ?? 0) : Number(part?.unit_cost ?? 0),
      buy_price: Number(part?.unit_cost ?? 0),
      sell_price: Number(part?.unit_price ?? 0),
      job_id: job.id,
      reference: job.job_no,
      created_by: user?.id ?? null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${label} recorded for ${job.job_no}`);
    setOpen(false);
    setPartId(""); setQty("1");
    onDone();
  };

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>{icon}{label}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{label} — {job.job_no} · {job.plate}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="grid gap-2">
              <Label>Part</Label>
              <Select value={partId} onValueChange={setPartId}>
                <SelectTrigger><SelectValue placeholder="Pick a part" /></SelectTrigger>
                <SelectContent>
                  {parts.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="font-mono text-xs text-muted-foreground mr-2">{p.sku}</span>{p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>Location</Label>
                <Select value={locId} onValueChange={setLocId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {locations.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Quantity</Label>
                <Input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {kind === "sale"
                ? "Reduces stock at the chosen location and links the issue to this job."
                : "Adds stock at the chosen location and tags the restock to this job (useful when buying parts specifically for it)."}
            </p>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} disabled={busy} className="bg-gradient-primary">{busy ? "Saving…" : label}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
