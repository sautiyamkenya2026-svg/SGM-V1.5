// One smart button — opens the native sheet so the user can choose camera OR files.
// On mobile this gives the OS prompt ("Take photo / Choose from gallery / Files").
// `accept="image/*"` (no `capture`) is the magic that does this.
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";

interface Props {
  onPick: (file: File, dataUrl: string) => void;
  disabled?: boolean;
  size?: "sm" | "default" | "icon" | "lg";
  variant?: "outline" | "ghost" | "default" | "secondary";
  className?: string;
  label?: string;
  /** When true, force the rear camera instead of giving choice */
  forceCamera?: boolean;
}

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });

export function CameraInput({
  onPick, disabled, size = "icon", variant = "outline", className,
  label, forceCamera,
}: Props) {
  const ref = useRef<HTMLInputElement>(null);

  const handle = async (file: File) => {
    const dataUrl = await readAsDataUrl(file);
    onPick(file, dataUrl);
  };

  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        // when forceCamera is set, lock to rear camera (mobile only)
        {...(forceCamera ? { capture: "environment" as any } : {})}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handle(f);
          // reset so picking same file twice still fires
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        size={size}
        variant={variant}
        disabled={disabled}
        onClick={() => ref.current?.click()}
        className={className}
        title={forceCamera ? "Take photo" : "Take photo or choose from files"}
      >
        <Camera className="h-4 w-4" />
        {label && size !== "icon" && <span className="ml-2">{label}</span>}
      </Button>
    </>
  );
}
