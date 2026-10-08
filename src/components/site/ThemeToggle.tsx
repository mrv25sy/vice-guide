import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("vice-theme");
      if (saved === "light") {
        setTheme("light");
        document.documentElement.dataset["theme"] = "light";
      }
    } catch { /* Keep the default when storage is unavailable. */ }
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset["theme"] = next;
    try { localStorage.setItem("vice-theme", next); } catch { /* Theme still works without storage. */ }
  }

  const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} title={label} className="rounded-none">
      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
}