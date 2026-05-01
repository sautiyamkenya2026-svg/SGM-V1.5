import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase } from "lucide-react";

interface Job {
  id: string;
  job_no: string;
  plate: string;
  status: string;
  customer_name: string | null;
}

/**
 * Small reusable selector to tag any record (stock movement, petty cash entry,
 * inspection, tool assignment, ...) to a specific job. Shows recent open jobs
 * first so the right one is one click away.
 */
export function JobPicker({
  value,
  onChange,
  label = "Link to Job (optional)",
  placeholder = "No job — general entry",
  required = false,
}: {
  value: string | null;
  onChange: (jobId: string | null) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
}) {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("jobs")
        .select("id, job_no, plate, status, customer_name")
        .in("status", ["diagnosis", "diagnosed", "parts", "repair", "approval", "completed"])
        .order("created_at", { ascending: false })
        .limit(80);
      setJobs((data ?? []) as Job[]);
    })();
  }, []);

  return (
    <div className="grid gap-2">
      <Label className="flex items-center gap-1">
        <Briefcase className="h-3 w-3" />
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <Select value={value ?? "__none"} onValueChange={(v) => onChange(v === "__none" ? null : v)}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {!required && <SelectItem value="__none">{placeholder}</SelectItem>}
          {jobs.map((j) => (
            <SelectItem key={j.id} value={j.id}>
              <span className="font-mono text-xs text-primary mr-2">{j.job_no}</span>
              {j.plate} · <span className="text-muted-foreground ml-1">{j.customer_name ?? "—"}</span>
            </SelectItem>
          ))}
          {jobs.length === 0 && (
            <div className="px-2 py-1.5 text-xs text-muted-foreground">No active jobs</div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}
