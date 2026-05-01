import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Wallet, TrendingDown, ArrowUpCircle, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { JobPicker } from "@/components/JobPicker";

type Entry = {
  id: string;
  date: string;
  type: "opening_balance" | "payment" | "topup";
  payee: string | null;
  details: string | null;
  amount: number;
  transaction_cost: number;
};

const fmt = (n: number) => `KSh ${Number(n).toLocaleString()}`;

export default function PettyCash() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: "payment" as Entry["type"],
    payee: "",
    details: "",
    amount: "",
    transaction_cost: "",
  });

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("petty_cash_entries")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Could not load", description: error.message, variant: "destructive" });
    else setEntries((data ?? []) as Entry[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter(e =>
      (e.payee ?? "").toLowerCase().includes(q) ||
      (e.details ?? "").toLowerCase().includes(q)
    );
  }, [entries, search]);

  const totals = useMemo(() => {
    let opening = 0, payments = 0, topups = 0, txnCost = 0;
    for (const e of entries) {
      if (e.type === "opening_balance") opening += Number(e.amount);
      else if (e.type === "payment") { payments += Number(e.amount); txnCost += Number(e.transaction_cost); }
      else if (e.type === "topup") topups += Number(e.amount);
    }
    const balance = opening + topups - payments - txnCost;
    return { opening, payments, topups, txnCost, balance, totalExpenditure: payments + txnCost };
  }, [entries]);

  const submit = async () => {
    if (!form.amount) { toast({ title: "Amount required", variant: "destructive" }); return; }
    const { error } = await supabase.from("petty_cash_entries").insert({
      date: form.date,
      type: form.type,
      payee: form.payee || null,
      details: form.details || null,
      amount: Number(form.amount),
      transaction_cost: Number(form.transaction_cost || 0),
      job_id: jobId,
    });
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Entry saved" });
    setOpen(false);
    setJobId(null);
    setForm({ ...form, payee: "", details: "", amount: "", transaction_cost: "" });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Petty Cash Book</h1>
          <p className="text-sm text-muted-foreground">Daily cash in / cash out · transaction costs tracked</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary"><Plus className="h-4 w-4 mr-2" />New entry</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New petty cash entry</DialogTitle>
            </DialogHeader>
            <div className="grid gap-3 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
                <div>
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v: Entry["type"]) => setForm({ ...form, type: v, payee: "", details: "", transaction_cost: "" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="opening_balance">Opening balance</SelectItem>
                      <SelectItem value="topup">Top-up (cash in)</SelectItem>
                      <SelectItem value="payment">Payment (cash out)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {form.type === "opening_balance" && (
                <>
                  <p className="text-xs text-muted-foreground -mt-1">
                    Set the cash in the box at the start of the period. No payee or transaction cost needed.
                  </p>
                  <div><Label>Notes (optional)</Label><Textarea value={form.details} onChange={e => setForm({ ...form, details: e.target.value })} placeholder="e.g. Opening balance for May 2026" rows={2} /></div>
                  <div><Label>Opening amount (KSh)</Label><Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></div>
                </>
              )}

              {form.type === "topup" && (
                <>
                  <p className="text-xs text-muted-foreground -mt-1">
                    Cash being added to the petty cash float (e.g. from bank, M-PESA, owner top-up).
                  </p>
                  <div><Label>Source</Label><Input value={form.payee} onChange={e => setForm({ ...form, payee: e.target.value })} placeholder="e.g. M-PESA, Bank withdrawal, Owner" /></div>
                  <div><Label>Reference / details</Label><Textarea value={form.details} onChange={e => setForm({ ...form, details: e.target.value })} rows={2} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Amount (KSh)</Label><Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></div>
                    <div><Label>Transaction cost</Label><Input type="number" value={form.transaction_cost} onChange={e => setForm({ ...form, transaction_cost: e.target.value })} placeholder="0" /></div>
                  </div>
                </>
              )}

              {form.type === "payment" && (
                <>
                  <div><Label>Payee</Label><Input value={form.payee} onChange={e => setForm({ ...form, payee: e.target.value })} placeholder="e.g. Ester Ndungu" /></div>
                  <div><Label>What was paid for</Label><Textarea value={form.details} onChange={e => setForm({ ...form, details: e.target.value })} rows={2} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Amount (KSh)</Label><Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} /></div>
                    <div><Label>Transaction cost</Label><Input type="number" value={form.transaction_cost} onChange={e => setForm({ ...form, transaction_cost: e.target.value })} placeholder="0" /></div>
                  </div>
                </>
              )}

              {form.type === "payment" && (
                <JobPicker value={jobId} onChange={setJobId} label="Link this expense to a Job (optional)" />
              )}
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={submit} className="bg-gradient-primary">Save entry</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground"><Wallet className="h-3.5 w-3.5" />Cash balance</div>
          <p className={`mt-1 text-2xl font-bold ${totals.balance < 0 ? "text-destructive" : ""}`}>{fmt(totals.balance)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground"><ArrowUpCircle className="h-3.5 w-3.5" />Opening + top-ups</div>
          <p className="mt-1 text-2xl font-bold">{fmt(totals.opening + totals.topups)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground"><TrendingDown className="h-3.5 w-3.5" />Payments</div>
          <p className="mt-1 text-2xl font-bold">{fmt(totals.payments)}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs uppercase text-muted-foreground"><TrendingDown className="h-3.5 w-3.5" />Total expenditure</div>
          <p className="mt-1 text-2xl font-bold">{fmt(totals.totalExpenditure)}</p>
          <p className="text-[11px] text-muted-foreground">incl. {fmt(totals.txnCost)} txn cost</p>
        </Card>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search payee or details…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase text-muted-foreground">
              <th className="p-3">Date</th>
              <th className="p-3">Type</th>
              <th className="p-3">Payee</th>
              <th className="p-3">Details</th>
              <th className="p-3 text-right">Amount</th>
              <th className="p-3 text-right">Txn cost</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Loading…</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No entries</td></tr>
            ) : filtered.map(e => (
              <tr key={e.id} className="border-b last:border-0 hover:bg-muted/40">
                <td className="p-3 text-muted-foreground">{e.date}</td>
                <td className="p-3">
                  {e.type === "payment" && <Badge variant="secondary">Payment</Badge>}
                  {e.type === "opening_balance" && <Badge className="bg-status-diagnosed text-primary-foreground">Opening</Badge>}
                  {e.type === "topup" && <Badge className="bg-gradient-primary text-primary-foreground">Top-up</Badge>}
                </td>
                <td className="p-3 font-medium">{e.payee ?? "—"}</td>
                <td className="p-3 text-muted-foreground">{e.details ?? "—"}</td>
                <td className={`p-3 text-right font-bold ${e.type === "payment" ? "text-destructive" : ""}`}>
                  {e.type === "payment" ? "-" : "+"}{fmt(Number(e.amount))}
                </td>
                <td className="p-3 text-right text-muted-foreground">{e.transaction_cost ? fmt(Number(e.transaction_cost)) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
