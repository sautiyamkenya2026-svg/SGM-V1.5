import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, CheckCircle2, ClipboardList, Cpu, Loader2, Sparkles, X } from "lucide-react";
import { CameraInput } from "@/components/CameraInput";
import { toast } from "sonner";
import { INSPECTION_TREE, type Finding, type FindingStatus, type Severity } from "@/lib/inspection-tree";
import { runSimulatedScan, type DtcCode } from "@/lib/obd-simulator";

interface Props {
  jobId: string;
  plate: string;
  vehicle: string;
  onClose: () => void;
  onFinished: (summary: { findings: Finding[]; codes: DtcCode[] }) => void;
}

type Mode = "choose" | "manual" | "obd" | "summary";

export function InspectionWizard({ jobId, plate, vehicle, onClose, onFinished }: Props) {
  const [inspectionId, setInspectionId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("choose");
  const [doBoth, setDoBoth] = useState(false);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [codes, setCodes] = useState<DtcCode[]>([]);
  const [scanning, setScanning] = useState(false);
  const [activeSystem, setActiveSystem] = useState(INSPECTION_TREE[0].key);

  // Create inspection row when wizard opens
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("inspections")
        .insert({ job_id: jobId, job_ref: jobId, plate, vehicle })
        .select()
        .single();
      if (error) { toast.error("Could not start inspection: " + error.message); return; }
      setInspectionId(data.id);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setItem = (system: string, part: string, subpart: string | null, patch: Partial<Finding>) => {
    setFindings(prev => {
      const i = prev.findIndex(f => f.system === system && f.part === part && (f.subpart ?? null) === subpart);
      if (i === -1) return [...prev, { system, part, subpart, status: "ok", ...patch } as Finding];
      const next = [...prev];
      next[i] = { ...next[i], ...patch };
      return next;
    });
  };

  const getItem = (system: string, part: string, subpart: string | null): Finding | undefined =>
    findings.find(f => f.system === system && f.part === part && (f.subpart ?? null) === subpart);

  const issuesCount = findings.filter(f => f.status !== "ok").length;

  async function uploadPhoto(file: File): Promise<string | null> {
    if (!inspectionId) return null;
    const path = `${inspectionId}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("inspection-photos").upload(path, file);
    if (error) { toast.error("Upload failed: " + error.message); return null; }
    const { data } = supabase.storage.from("inspection-photos").getPublicUrl(path);
    return data.publicUrl;
  }

  async function finishManual() {
    if (!inspectionId) return;
    const issues = findings.filter(f => f.status !== "ok");
    if (issues.length > 0) {
      const { error } = await supabase.from("inspection_findings").insert(
        issues.map(f => ({ inspection_id: inspectionId, ...f }))
      );
      if (error) { toast.error(error.message); return; }
    }
    await supabase.from("inspections").update({ manual_done: true }).eq("id", inspectionId);
    toast.success(`Manual inspection saved · ${issues.length} issue(s)`);
    if (doBoth && !codes.length) setMode("obd");
    else setMode("summary");
  }

  async function runOBD() {
    if (!inspectionId) return;
    setScanning(true);
    try {
      const found = await runSimulatedScan();
      setCodes(found);
      const { data: scan, error: e1 } = await supabase
        .from("obd_scans").insert({ inspection_id: inspectionId, source: "simulated" }).select().single();
      if (e1) { toast.error(e1.message); return; }
      if (found.length > 0) {
        await supabase.from("obd_codes").insert(found.map(c => ({ scan_id: scan.id, ...c })));
      }
      await supabase.from("inspections").update({ obd_done: true }).eq("id", inspectionId);
      toast.success(`OBD scan complete · ${found.length} code(s)`);
    } finally { setScanning(false); }
  }

  async function finishAll() {
    if (!inspectionId) return;
    await supabase.from("inspections").update({ status: "finished" }).eq("id", inspectionId);
    onFinished({ findings: findings.filter(f => f.status !== "ok"), codes });
  }

  // ---- CHOOSE MODE ----
  if (mode === "choose") {
    return (
      <div className="space-y-5">
        <Header onClose={onClose} title="Diagnostics" subtitle={`${plate} · ${vehicle}`} />
        <div className="grid gap-4 md:grid-cols-3">
          <ChoiceCard
            icon={<ClipboardList className="h-6 w-6" />}
            title="Manual inspection"
            desc="Walk around the car and tick every system, part by part."
            onClick={() => { setDoBoth(false); setMode("manual"); }}
          />
          <ChoiceCard
            icon={<Cpu className="h-6 w-6" />}
            title="Virtual (OBD-II)"
            desc="Plug in scanner, pull live trouble codes and meanings."
            onClick={() => { setDoBoth(false); setMode("obd"); }}
          />
          <ChoiceCard
            icon={<Sparkles className="h-6 w-6" />}
            title="Both"
            desc="Manual first, then OBD scan, merged into one summary."
            highlighted
            onClick={() => { setDoBoth(true); setMode("manual"); }}
          />
        </div>
      </div>
    );
  }

  // ---- MANUAL MODE ----
  if (mode === "manual") {
    return (
      <div className="space-y-5">
        <Header onClose={onClose} title="Manual inspection" subtitle={`${plate} · ${vehicle}`}
          right={
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{issuesCount} issue(s)</Badge>
              <Button onClick={finishManual} className="bg-gradient-primary">
                <CheckCircle2 className="h-4 w-4 mr-2" />Save & continue
              </Button>
            </div>
          }
        />

        <Tabs value={activeSystem} onValueChange={setActiveSystem}>
          <TabsList className="flex flex-wrap h-auto justify-start">
            {INSPECTION_TREE.map(s => (
              <TabsTrigger key={s.key} value={s.key} className="text-xs">
                {s.label}
                {findings.some(f => f.system === s.key && f.status !== "ok") && (
                  <span className="ml-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {INSPECTION_TREE.map(system => (
            <TabsContent key={system.key} value={system.key} className="mt-4">
              <Accordion type="multiple" className="space-y-2">
                {system.parts.map(part => {
                  const partIssues = findings.filter(f => f.system === system.key && f.part === part.label && f.status !== "ok").length;
                  return (
                    <AccordionItem key={part.key} value={part.key} className="border rounded-lg px-3">
                      <AccordionTrigger className="hover:no-underline">
                        <div className="flex items-center gap-2 flex-1">
                          <span className="font-medium">{part.label}</span>
                          {partIssues > 0 && <Badge variant="destructive" className="h-5 text-[10px]">{partIssues}</Badge>}
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-3 pb-2">
                          {part.subparts.map(sub => {
                            const item = getItem(system.key, part.label, sub);
                            return (
                              <SubpartRow
                                key={sub}
                                label={sub}
                                value={item}
                                onChange={(patch) => setItem(system.key, part.label, sub, patch)}
                                onPhoto={async (file) => {
                                  const url = await uploadPhoto(file);
                                  if (url) setItem(system.key, part.label, sub, { photo_url: url });
                                }}
                              />
                            );
                          })}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    );
  }

  // ---- OBD MODE ----
  if (mode === "obd") {
    return (
      <div className="space-y-5">
        <Header onClose={onClose} title="Virtual OBD-II diagnostic" subtitle={`${plate} · ${vehicle}`} />
        <Card className="p-6">
          {!codes.length && !scanning && (
            <div className="text-center space-y-4 py-8">
              <Cpu className="h-12 w-12 mx-auto text-primary" />
              <div>
                <h3 className="font-semibold text-lg">Ready to scan</h3>
                <p className="text-sm text-muted-foreground">Make sure ignition is ON. Bluetooth/cable adapter coming soon — running simulated scan for now.</p>
              </div>
              <Button onClick={runOBD} size="lg" className="bg-gradient-primary">
                <Cpu className="h-4 w-4 mr-2" />Start scan
              </Button>
            </div>
          )}
          {scanning && (
            <div className="text-center py-12 space-y-3">
              <Loader2 className="h-10 w-10 mx-auto animate-spin text-primary" />
              <p className="font-medium">Scanning ECU…</p>
              <p className="text-xs text-muted-foreground">Reading trouble codes</p>
            </div>
          )}
          {!scanning && codes.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Found {codes.length} trouble code(s)</h3>
              {codes.map(c => <DtcRow key={c.code} dtc={c} />)}
            </div>
          )}
        </Card>
        {!scanning && (
          <div className="flex justify-end gap-2">
            {!doBoth && codes.length > 0 && <Button variant="outline" onClick={() => setMode("manual")}>Also do manual</Button>}
            {codes.length > 0 && (
              <Button onClick={() => setMode("summary")} className="bg-gradient-primary">
                Continue to summary
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }

  // ---- SUMMARY MODE ----
  const issues = findings.filter(f => f.status !== "ok");
  const bySystem = issues.reduce<Record<string, Finding[]>>((acc, f) => {
    (acc[f.system] ??= []).push(f); return acc;
  }, {});

  return (
    <div className="space-y-5">
      <Header onClose={onClose} title="Diagnostic summary" subtitle={`${plate} · ${vehicle}`}
        right={
          <Button onClick={finishAll} className="bg-success hover:bg-success/90">
            <CheckCircle2 className="h-4 w-4 mr-2" />Finish & generate Job Card
          </Button>
        }
      />

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-primary" />
            Manual findings ({issues.length})
          </h3>
          {issues.length === 0 ? (
            <p className="text-sm text-muted-foreground">No issues recorded.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(bySystem).map(([sys, items]) => {
                const sysLabel = INSPECTION_TREE.find(s => s.key === sys)?.label ?? sys;
                return (
                  <div key={sys}>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">{sysLabel}</p>
                    <ul className="space-y-1">
                      {items.map((f, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <SeverityDot severity={f.severity ?? "low"} />
                          <span><strong>{f.part}</strong>{f.subpart ? ` · ${f.subpart}` : ""}: {f.note || (f.status === "faulty" ? "faulty" : "needs attention")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-primary" />
            OBD codes ({codes.length})
          </h3>
          {codes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No OBD scan run.</p>
          ) : (
            <div className="space-y-2">
              {codes.map(c => <DtcRow key={c.code} dtc={c} compact />)}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// ---------- subcomponents ----------

function Header({ onClose, title, subtitle, right }: { onClose: () => void; title: string; subtitle: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onClose}><ArrowLeft className="h-4 w-4" /></Button>
        <div>
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      {right}
    </div>
  );
}

function ChoiceCard({ icon, title, desc, highlighted, onClick }: { icon: React.ReactNode; title: string; desc: string; highlighted?: boolean; onClick: () => void }) {
  return (
    <Card
      onClick={onClick}
      className={`p-5 cursor-pointer hover:shadow-lg hover:border-primary transition-all ${highlighted ? "border-primary bg-primary/5" : ""}`}
    >
      <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">{icon}</div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground mt-1">{desc}</p>
    </Card>
  );
}

function SubpartRow({ label, value, onChange, onPhoto }: {
  label: string;
  value?: Finding;
  onChange: (patch: Partial<Finding>) => void;
  onPhoto: (file: File) => void;
}) {
  const status = value?.status ?? "ok";
  const showDetails = status !== "ok";

  return (
    <div className="rounded-md border p-3 space-y-2 bg-muted/30">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>
        <div className="flex gap-1">
          {(["ok", "attention", "faulty"] as FindingStatus[]).map(s => (
            <button
              key={s}
              type="button"
              onClick={() => onChange({ status: s })}
              className={`px-2.5 py-1 text-xs rounded-md border transition ${
                status === s
                  ? s === "ok" ? "bg-success text-success-foreground border-success"
                    : s === "attention" ? "bg-yellow-500 text-white border-yellow-500"
                    : "bg-destructive text-destructive-foreground border-destructive"
                  : "bg-background hover:bg-muted"
              }`}
            >
              {s === "ok" ? "OK" : s === "attention" ? "Attention" : "Faulty"}
            </button>
          ))}
        </div>
      </div>

      {showDetails && (
        <div className="space-y-2 pt-1">
          <div className="grid sm:grid-cols-[1fr_140px] gap-2">
            <Textarea
              placeholder="Describe the problem (e.g. window glass cracked, won't roll up)…"
              value={value?.note ?? ""}
              onChange={e => onChange({ note: e.target.value })}
              rows={2}
              className="text-sm"
            />
            <div className="flex flex-col gap-2">
              <Select value={value?.severity ?? "medium"} onValueChange={(v) => onChange({ severity: v as Severity })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Severity" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              <CameraInput
                size="sm"
                variant="outline"
                className="h-9"
                label={value?.photo_url ? "Replace photo" : "Add photo"}
                onPick={(file) => onPhoto(file)}
              />

            </div>
          </div>
          {value?.photo_url && (
            <div className="relative inline-block">
              <img src={value.photo_url} alt="Finding" className="h-20 rounded-md border" />
              <button type="button" onClick={() => onChange({ photo_url: null })}
                className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DtcRow({ dtc, compact }: { dtc: DtcCode; compact?: boolean }) {
  const sevColor = dtc.severity === "high" ? "bg-destructive text-destructive-foreground"
    : dtc.severity === "medium" ? "bg-yellow-500 text-white"
    : "bg-muted text-muted-foreground";
  return (
    <div className={`rounded-md border p-3 ${compact ? "" : "bg-muted/30"}`}>
      <div className="flex items-center gap-2 mb-1">
        <Badge className={sevColor}>{dtc.severity.toUpperCase()}</Badge>
        <span className="font-mono font-semibold">{dtc.code}</span>
        <Badge variant="outline" className="text-[10px]">{dtc.system}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">{dtc.meaning}</p>
    </div>
  );
}

function SeverityDot({ severity }: { severity: Severity }) {
  const c = severity === "high" ? "bg-destructive" : severity === "medium" ? "bg-yellow-500" : "bg-muted-foreground";
  return <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${c}`} />;
}
