// Auto-create invoice/quotation/receipt rows in DB whenever we generate a PDF.
// Called from pdf-templates so every printed document leaves a trace.
import { supabase } from "@/integrations/supabase/client";
import type { InvoiceData } from "./pdf-templates";

export type DocKind = "quotation" | "invoice" | "receipt";

export async function persistDoc(kind: DocKind, data: InvoiceData & { job_id?: string | null }) {
  try {
    // Generate a doc number if none supplied
    let docNo = data.doc_no;
    if (!docNo) {
      const { data: gen } = await supabase.rpc("next_doc_no", { _kind: kind });
      docNo = (gen as string) ?? `${kind.toUpperCase()}-${Date.now()}`;
    }

    const sub = data.lines.reduce((s, l) => s + (l.qty || 0) * (l.unit_price || 0), 0);
    const discount = Number(data.discount ?? 0);
    const vat = data.vat ? (sub - discount) * 0.16 : 0;
    const total = sub - discount + vat;

    const { data: inv, error } = await supabase
      .from("invoices")
      .insert({
        invoice_no: docNo,
        doc_type: kind,
        plate: data.plate ?? null,
        customer_phone: data.customer_phone ?? null,
        date: (data.date ?? new Date().toISOString().slice(0, 10)),
        amount: total,
        discount,
        amount_paid: Number(data.amount_paid ?? 0),
        notes: data.notes ?? null,
        technicians: data.served_by ?? null,
        job_id: data.job_id ?? null,
        status: kind === "receipt" ? "paid" : "issued",
      })
      .select("id")
      .single();
    if (error || !inv) return { docNo, error: error?.message };

    if (data.lines.length) {
      await supabase.from("invoice_items").insert(
        data.lines.map((l) => ({
          invoice_id: inv.id,
          kind: "part",
          description: l.description,
          qty: l.qty,
          unit_price: l.unit_price,
        })),
      );
    }
    return { docNo, error: null };
  } catch (e: any) {
    return { docNo: data.doc_no, error: e?.message ?? String(e) };
  }
}
