"use client";

import React from "react";
import { Shield, Zap, Scale, Trophy } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NavItem = ({
  icon: Icon,
  label,
  href,
  active = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
  active?: boolean;
}) => (
  <Link
    href={href}
    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-all rounded-lg group ${
      active
        ? "bg-primary/10 text-primary border-r-2 border-primary"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? "text-primary" : "group-hover:text-foreground"}`} />
    <span className="font-medium text-sm">{label}</span>
  </Link>
);

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-full bg-card border-r border-border flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center glow-blue">
          <Zap className="text-white w-5 h-5 fill-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-gradient">Vidyut Guard</span>
      </div>

      <div className="flex-1 px-3 space-y-1 mt-4">
        <NavItem
          icon={Scale}
          label="Comparison Module"
          href="/comparison"
          active={pathname === "/comparison"}
        />
        <NavItem
          icon={Trophy}
          label="Leaderboard"
          href="/leaderboard"
          active={pathname === "/leaderboard"}
        />
      </div>

      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-success" />
          <span className="text-xs font-semibold text-success uppercase tracking-wider">System Secure</span>
        </div>
      </div>
    </div>
  );
}
