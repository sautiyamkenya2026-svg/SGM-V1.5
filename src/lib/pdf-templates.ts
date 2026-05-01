// Branded PDF templates for Golden Automotive Solutions
// Golden-brown theme, downloadable in-browser via jsPDF.
// Every doc generated here also auto-creates a row in the `invoices` table
// (via persistDoc) so finance always has a trail.
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logoUrl from "@/assets/golden-logo.jpeg";
import { persistDoc } from "./doc-rows";

const BROWN: [number, number, number] = [135, 75, 25];
const GOLD: [number, number, number] = [212, 160, 23];
const DARK: [number, number, number] = [40, 24, 8];
const MUTED: [number, number, number] = [110, 95, 78];

const COMPANY = {
  name: "GOLDEN AUTOMOTIVE SOLUTIONS",
  tagline: "Specialist in Spares, Bodyworks, Painting, Diagnosis & Programming.",
  address: "Located in Thindigua, Kiambu road behind Shell Petrol Station",
  phone: "0742901169 / 0710 723529",
  email: "goldenautosolutions@gmail.com",
  paybill: "Paybill: 247247  ·  Account: 0710723529",
};

async function loadLogo(): Promise<string> {
  const res = await fetch(logoUrl);
  const blob = await res.blob();
  return await new Promise<string>((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.readAsDataURL(blob);
  });
}

function fmtKsh(n: number) {
  return `KSh ${Number(n || 0).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

async function drawHeader(doc: jsPDF, title: string) {
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(...BROWN);
  doc.rect(0, 0, w, 4, "F");
  try {
    const logo = await loadLogo();
    doc.addImage(logo, "JPEG", 14, 10, 32, 32);
  } catch {/* ignore */}
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...BROWN);
  doc.text(COMPANY.name, 50, 18);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(COMPANY.tagline, 50, 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...DARK);
  doc.text(COMPANY.address, 50, 30);
  doc.text(`${COMPANY.phone}  ·  ${COMPANY.email}`, 50, 35);
  doc.setTextColor(...BROWN);
  doc.text(COMPANY.paybill, 50, 40);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.8);
  doc.line(14, 46, w - 14, 46);
  doc.setFillColor(...BROWN);
  doc.roundedRect(w / 2 - 35, 50, 70, 9, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(title, w / 2, 56.5, { align: "center" });
}

function drawFooter(doc: jsPDF, msg: string) {
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.4);
  doc.line(14, h - 18, w - 14, h - 18);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(msg, w / 2, h - 12, { align: "center" });
  doc.setFillColor(...BROWN);
  doc.rect(0, h - 4, w, 4, "F");
}

function drawMetaBox(doc: jsPDF, rows: Array<[string, string]>, x: number, y: number, w: number) {
  const lh = 6.5;
  doc.setDrawColor(...BROWN);
  doc.setLineWidth(0.3);
  doc.roundedRect(x, y, w, rows.length * lh + 4, 1.5, 1.5);
  rows.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BROWN);
    doc.text(label, x + 2.5, y + 6 + i * lh);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...DARK);
    doc.text(value || "—", x + 38, y + 6 + i * lh);
  });
}

export interface InvoiceLine {
  description: string;
  qty: number;
  unit_price: number;
}

export interface InvoiceData {
  doc_no?: string;
  date?: string;
  customer_name?: string;
  customer_phone?: string;
  plate?: string;
  job_no?: string;
  job_id?: string | null;   // <-- new: link doc row to a job in DB
  lpo_no?: string;
  delivery_no?: string;
  lines: InvoiceLine[];
  vat?: boolean;
  discount?: number;
  amount_paid?: number;
  notes?: string;
  served_by?: string;
}

async function buildBaseDoc() {
  return new jsPDF({ unit: "mm", format: "a4" });
}

// ----- INVOICE -----
export async function generateInvoicePDF(data: InvoiceData) {
  // Persist DB row first so doc_no is consistent across PDF + DB
  const persisted = await persistDoc("invoice", data);
  if (persisted.docNo) data = { ...data, doc_no: persisted.docNo };

  const doc = await buildBaseDoc();
  await drawHeader(doc, "INVOICE");

  drawMetaBox(doc, [
    ["Customer", data.customer_name ?? ""],
    ["Vehicle Plate", data.plate ?? ""],
    ["Contact", data.customer_phone ?? ""],
  ], 14, 64, 110);

  drawMetaBox(doc, [
    ["Invoice No.", data.doc_no ?? ""],
    ["Job No.", data.job_no ?? ""],
    ["Date", data.date ?? new Date().toISOString().slice(0, 10)],
  ], 130, 64, 66);

  const sub = data.lines.reduce((s, l) => s + (l.qty || 0) * (l.unit_price || 0), 0);
  const discount = Number(data.discount ?? 0);
  const vat = data.vat ? (sub - discount) * 0.16 : 0;
  const total = sub - discount + vat;

  autoTable(doc, {
    startY: 92,
    head: [["QTY", "DESCRIPTION", "UNIT PRICE", "TOTAL (KSh)"]],
    body: data.lines.length
      ? data.lines.map((l) => [
          String(l.qty),
          l.description,
          fmtKsh(l.unit_price),
          fmtKsh((l.qty || 0) * (l.unit_price || 0)),
        ])
      : [["", "(no items)", "", ""]],
    theme: "grid",
    headStyles: { fillColor: BROWN, textColor: 255, fontStyle: "bold", halign: "center" },
    bodyStyles: { fontSize: 9.5, textColor: DARK },
    columnStyles: {
      0: { cellWidth: 18, halign: "center" },
      2: { cellWidth: 32, halign: "right" },
      3: { cellWidth: 36, halign: "right" },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 4;
  const w = doc.internal.pageSize.getWidth();
  const boxX = w - 90;
  const rows: Array<[string, string]> = [["SUB TOTAL", fmtKsh(sub)]];
  if (discount) rows.push(["DISCOUNT", `- ${fmtKsh(discount)}`]);
  if (data.vat) rows.push(["VAT 16%", fmtKsh(vat)]);
  rows.push(["TOTAL", fmtKsh(total)]);
  if (data.amount_paid != null) {
    rows.push(["PAID", fmtKsh(data.amount_paid)]);
    rows.push(["BALANCE", fmtKsh(Math.max(0, total - Number(data.amount_paid)))]);
  }
  rows.forEach(([k, v], i) => {
    const y = finalY + 2 + i * 7;
    const isTotal = k === "TOTAL";
    if (isTotal) {
      doc.setFillColor(...BROWN);
      doc.rect(boxX, y - 5, 76, 7, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
    } else {
      doc.setTextColor(...DARK);
      doc.setFont("helvetica", "normal");
    }
    doc.setFontSize(9.5);
    doc.text(k, boxX + 2, y);
    doc.text(v, boxX + 74, y, { align: "right" });
  });

  if (data.notes) {
    const ny = finalY + rows.length * 7 + 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BROWN);
    doc.text("Notes:", 14, ny);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...DARK);
    doc.text(doc.splitTextToSize(data.notes, w - 100), 14, ny + 5);
  }

  drawFooter(doc, "ACCOUNTS ARE DUE ON DEMAND  ·  E.&O.E");
  doc.save(`Invoice-${data.doc_no || data.job_no || data.plate || "GAS"}.pdf`);
}

// ----- QUOTATION -----
export async function generateQuotationPDF(data: InvoiceData & { valid_until?: string }) {
  const persisted = await persistDoc("quotation", data);
  if (persisted.docNo) data = { ...data, doc_no: persisted.docNo };

  const doc = await buildBaseDoc();
  await drawHeader(doc, "QUOTATION");

  drawMetaBox(doc, [
    ["To", data.customer_name ?? ""],
    ["Vehicle Plate", data.plate ?? ""],
    ["Contact", data.customer_phone ?? ""],
  ], 14, 64, 110);
  drawMetaBox(doc, [
    ["Quotation No.", data.doc_no ?? ""],
    ["Job No.", data.job_no ?? ""],
    ["Date", data.date ?? new Date().toISOString().slice(0, 10)],
    ["Valid Until", data.valid_until ?? ""],
  ], 130, 64, 66);

  const sub = data.lines.reduce((s, l) => s + (l.qty || 0) * (l.unit_price || 0), 0);
  const vat = data.vat ? sub * 0.16 : 0;
  const total = sub + vat;

  autoTable(doc, {
    startY: 96,
    head: [["NO.", "DESCRIPTION / SERVICE", "QTY", "UNIT PRICE", "AMOUNT (KSh)"]],
    body: (data.lines.length ? data.lines : Array(5).fill({ description: "", qty: 0, unit_price: 0 } as InvoiceLine))
      .map((l, i) => [
        String(i + 1),
        l.description,
        l.qty ? String(l.qty) : "",
        l.unit_price ? fmtKsh(l.unit_price) : "",
        l.qty && l.unit_price ? fmtKsh(l.qty * l.unit_price) : "",
      ]),
    theme: "grid",
    headStyles: { fillColor: BROWN, textColor: 255, fontStyle: "bold", halign: "center" },
    bodyStyles: { fontSize: 9.5, textColor: DARK, minCellHeight: 7 },
    columnStyles: {
      0: { cellWidth: 12, halign: "center" },
      2: { cellWidth: 16, halign: "center" },
      3: { cellWidth: 32, halign: "right" },
      4: { cellWidth: 36, halign: "right" },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 4;
  const w = doc.internal.pageSize.getWidth();
  const boxX = w - 90;
  const rows: Array<[string, string]> = [
    ["SUB TOTAL", fmtKsh(sub)],
    ["VAT 16%", fmtKsh(vat)],
    ["TOTAL", fmtKsh(total)],
  ];
  rows.forEach(([k, v], i) => {
    const y = finalY + 2 + i * 7;
    const isTotal = k === "TOTAL";
    if (isTotal) {
      doc.setFillColor(...BROWN);
      doc.rect(boxX, y - 5, 76, 7, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
    } else {
      doc.setTextColor(...DARK);
      doc.setFont("helvetica", "normal");
    }
    doc.setFontSize(9.5);
    doc.text(k, boxX + 2, y);
    doc.text(v, boxX + 74, y, { align: "right" });
  });

  const ty = finalY + 28;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...BROWN);
  doc.text("TERMS & CONDITIONS", 14, ty);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...DARK);
  [
    "• This quotation is valid for the period shown above only.",
    "• Prices are subject to change without prior notice.",
    "• Payment to be made in full upon approval.",
    "• No goods or services will be released without full payment.",
    "• This is not a Tax Invoice.",
  ].forEach((line, i) => doc.text(line, 14, ty + 5 + i * 4.5));

  drawFooter(doc, "THANK YOU FOR THE OPPORTUNITY TO SERVE YOU!");
  doc.save(`Quotation-${data.doc_no || data.job_no || data.plate || "GAS"}.pdf`);
}

// ----- RECEIPT -----
export async function generateReceiptPDF(data: InvoiceData & { received_from?: string; payment_mode?: string }) {
  const persisted = await persistDoc("receipt", data);
  if (persisted.docNo) data = { ...data, doc_no: persisted.docNo };

  const doc = await buildBaseDoc();
  await drawHeader(doc, "CASH RECEIPT");

  drawMetaBox(doc, [
    ["Received From", data.received_from ?? data.customer_name ?? ""],
    ["Vehicle Plate", data.plate ?? ""],
    ["Contact", data.customer_phone ?? ""],
    ["Payment Mode", data.payment_mode ?? "CASH"],
  ], 14, 64, 110);
  drawMetaBox(doc, [
    ["Receipt No.", data.doc_no ?? ""],
    ["Job No.", data.job_no ?? ""],
    ["Date", data.date ?? new Date().toISOString().slice(0, 10)],
    ["Served By", data.served_by ?? ""],
  ], 130, 64, 66);

  const sub = data.lines.reduce((s, l) => s + (l.qty || 0) * (l.unit_price || 0), 0);
  const discount = Number(data.discount ?? 0);
  const total = sub - discount;

  autoTable(doc, {
    startY: 100,
    head: [["DESCRIPTION / SERVICE", "AMOUNT (KSh)"]],
    body: data.lines.map((l) => [l.description, fmtKsh((l.qty || 1) * (l.unit_price || 0))]),
    theme: "grid",
    headStyles: { fillColor: BROWN, textColor: 255, fontStyle: "bold" },
    bodyStyles: { fontSize: 10, textColor: DARK },
    columnStyles: { 1: { cellWidth: 50, halign: "right" } },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 4;
  const w = doc.internal.pageSize.getWidth();
  const boxX = w - 90;
  const rows: Array<[string, string]> = [
    ["SUBTOTAL", fmtKsh(sub)],
    ["DISCOUNT", discount ? `- ${fmtKsh(discount)}` : "—"],
    ["TOTAL", fmtKsh(total)],
  ];
  rows.forEach(([k, v], i) => {
    const y = finalY + 2 + i * 7;
    const isTotal = k === "TOTAL";
    if (isTotal) {
      doc.setFillColor(...BROWN);
      doc.rect(boxX, y - 5, 76, 7, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
    } else {
      doc.setTextColor(...DARK);
      doc.setFont("helvetica", "normal");
    }
    doc.setFontSize(10);
    doc.text(k, boxX + 2, y);
    doc.text(v, boxX + 74, y, { align: "right" });
  });

  drawFooter(doc, "WITH THANKS  ·  GOODS ONCE SOLD ARE NOT RETURNABLE.");
  doc.save(`Receipt-${data.doc_no || data.job_no || data.plate || "GAS"}.pdf`);
}

// ----- JOB CARD -----
export interface JobCardData {
  job_no?: string;
  date?: string;
  customer_name?: string;
  customer_phone?: string;
  plate?: string;
  vehicle?: string;
  mileage_in?: number | string;
  fuel_level?: string;
  customer_complaint?: string;
  technician_diagnosis?: string;
  technicians?: string;
  accessories?: string[];
  valuables?: string;
  paint_color_code?: string;
}

export async function generateJobCardPDF(data: JobCardData) {
  const doc = await buildBaseDoc();
  await drawHeader(doc, "JOB CARD");

  drawMetaBox(doc, [
    ["Customer", data.customer_name ?? ""],
    ["Contact", data.customer_phone ?? ""],
    ["Vehicle", data.vehicle ?? ""],
    ["Plate", data.plate ?? ""],
  ], 14, 64, 110);
  drawMetaBox(doc, [
    ["Job No.", data.job_no ?? ""],
    ["Date", data.date ?? new Date().toISOString().slice(0, 10)],
    ["Mileage In", String(data.mileage_in ?? "")],
    ["Paint Code", data.paint_color_code ?? "—"],
  ], 130, 64, 66);

  const w = doc.internal.pageSize.getWidth();
  let y = 100;

  const block = (title: string, body: string) => {
    doc.setFillColor(...BROWN);
    doc.rect(14, y, w - 28, 6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    doc.text(title, 16, y + 4.2);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...DARK);
    const lines = doc.splitTextToSize(body || "—", w - 32);
    doc.text(lines, 16, y + 4);
    const blockH = Math.max(18, lines.length * 5 + 6);
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.3);
    doc.rect(14, y, w - 28, blockH);
    y += blockH + 4;
  };

  block("CUSTOMER COMPLAINT", data.customer_complaint ?? "");
  block("TECHNICIAN DIAGNOSIS", data.technician_diagnosis ?? "");
  block("ACCESSORIES ON HANDOVER", (data.accessories ?? []).join(", "));
  block("VALUABLES DECLARED", data.valuables ?? "");
  block("ASSIGNED TECHNICIAN(S)", data.technicians ?? "");

  y += 6;
  doc.setDrawColor(...BROWN);
  doc.line(20, y, 90, y);
  doc.line(w - 90, y, w - 20, y);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...BROWN);
  doc.text("Customer signature", 20, y + 4);
  doc.text("Authorised by", w - 90, y + 4);

  drawFooter(doc, "Vehicle accepted in the condition described above. E.&O.E");
  doc.save(`JobCard-${data.job_no || data.plate || "GAS"}.pdf`);
}

// ----- GATE PASS -----
export interface GatePassData {
  pass_no: string;
  job_no: string;
  date?: string;
  plate: string;
  vehicle?: string;
  customer_name?: string;
  customer_phone?: string;
  technicians?: string;
  amount_paid?: number;
  total?: number;
  issued_by?: string;
  message?: string;
}

export async function generateGatePassPDF(data: GatePassData) {
  const doc = await buildBaseDoc();
  await drawHeader(doc, "VEHICLE GATE PASS");

  const w = doc.internal.pageSize.getWidth();

  // Big PASS NO + plate banner
  doc.setFillColor(...GOLD);
  doc.roundedRect(14, 64, w - 28, 22, 2, 2, "F");
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("GATE PASS NO.", 18, 71);
  doc.setFontSize(18);
  doc.text(data.pass_no, 18, 81);

  doc.setFontSize(11);
  doc.text("PLATE", w - 90, 71);
  doc.setFontSize(20);
  doc.setTextColor(...BROWN);
  doc.text(data.plate, w - 90, 82);

  drawMetaBox(doc, [
    ["Job No.", data.job_no ?? ""],
    ["Vehicle", data.vehicle ?? ""],
    ["Customer", data.customer_name ?? ""],
    ["Contact", data.customer_phone ?? ""],
  ], 14, 92, 110);
  drawMetaBox(doc, [
    ["Date", data.date ?? new Date().toLocaleString()],
    ["Issued By", data.issued_by ?? ""],
    ["Amount Paid", data.amount_paid != null ? fmtKsh(data.amount_paid) : "—"],
    ["Status", "FULLY SETTLED ✓"],
  ], 130, 92, 66);

  // Verification block
  let y = 138;
  doc.setFillColor(...BROWN);
  doc.rect(14, y, w - 28, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("GATEMAN VERIFICATION", 16, y + 5);
  y += 12;

  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("This vehicle has completed all repairs and the bill has been fully settled.", 16, y);
  y += 6;
  doc.text("Please verify the plate and allow the vehicle to exit the premises.", 16, y);
  y += 14;

  // Sign-off boxes
  doc.setDrawColor(...BROWN);
  doc.setLineWidth(0.3);
  doc.line(20, y, 90, y);
  doc.line(w - 90, y, w - 20, y);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...BROWN);
  doc.text("Gateman signature & time", 20, y + 4);
  doc.text("Customer signature", w - 90, y + 4);

  // Thank-you message
  y += 22;
  doc.setFillColor(...GOLD);
  doc.roundedRect(14, y, w - 28, 28, 3, 3, "F");
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("THANK YOU FOR TRUSTING US WITH YOUR VEHICLE", w / 2, y + 9, { align: "center" });
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9.5);
  const thanks = data.message ??
    "It has been our pleasure serving you. We wish you safe travels and look forward to keeping your ride in top condition. Drive safe — and tell a friend!";
  doc.text(doc.splitTextToSize(thanks, w - 36), w / 2, y + 16, { align: "center" });

  drawFooter(doc, "Golden Automotive Solutions  ·  Where every car leaves shining ✨");
  doc.save(`GatePass-${data.pass_no}.pdf`);
}
