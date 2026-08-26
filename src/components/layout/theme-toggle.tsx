"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return <Button aria-label={dark ? "切换浅色模式" : "切换深色模式"} onClick={() => setTheme(dark ? "light" : "dark")} size="icon" type="button" variant="ghost">{dark ? <Sun /> : <Moon />}</Button>;
}
