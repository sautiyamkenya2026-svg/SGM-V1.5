-- Add job_id uuid link on inspections (keep job_ref text for backwards compat)
ALTER TABLE public.inspections
  ADD COLUMN IF NOT EXISTS job_id uuid;

CREATE INDEX IF NOT EXISTS idx_inspections_job_id ON public.inspections(job_id);
CREATE INDEX IF NOT EXISTS idx_invoices_job_id ON public.invoices(job_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_job_id ON public.stock_movements(job_id);
CREATE INDEX IF NOT EXISTS idx_petty_cash_job_id ON public.petty_cash_entries(job_id);
CREATE INDEX IF NOT EXISTS idx_tool_assignments_job_id ON public.tool_assignments(job_id);

-- Sequence for invoice numbers (independent of job_no)
CREATE SEQUENCE IF NOT EXISTS public.invoice_no_seq START 1;

-- Helper: generate next doc number
CREATE OR REPLACE FUNCTION public.next_doc_no(_kind text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  prefix text;
  n bigint;
BEGIN
  prefix := CASE
    WHEN _kind = 'quotation' THEN 'QTN'
    WHEN _kind = 'invoice'   THEN 'INV'
    WHEN _kind = 'receipt'   THEN 'RCT'
    ELSE 'DOC'
  END;
  n := nextval('public.invoice_no_seq');
  RETURN prefix || '-' || to_char(now(), 'YYMM') || '-' || lpad(n::text, 4, '0');
END;
$$;