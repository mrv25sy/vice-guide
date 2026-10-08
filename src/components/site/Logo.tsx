import red from "@/assets/vice-logo-red-upload.png.asset.json";
import white from "@/assets/vice-logo-white-upload.png.asset.json";
import { cn } from "@/lib/utils";

/** Uses the supplied logo silhouettes with transparent backgrounds. */
export function Logo({ variant = "white", className }: { variant?: "white" | "red"; className?: string }) {
  return (
    <span className={cn("logo-mark", className)} aria-label="Vice" role="img">
      <img className={variant === "white" ? "logo-dark" : ""} src={variant === "red" ? red.url : white.url} alt="" draggable={false} />
      {variant === "white" && <img className="logo-light" src={red.url} alt="" draggable={false} />}
    </span>
  );
}
