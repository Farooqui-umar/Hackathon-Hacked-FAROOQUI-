"use client";

import { History, UserCircle, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface SidebarProps {
  className?: string;
}

const mockHistory = [
  "French Revolution Quiz",
  "World Capitals Flashcards",
  "Photosynthesis Basics",
  "Quantum Physics Intro",
];

export function Sidebar({ className }: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col h-screen w-64 border-r bg-card/50 backdrop-blur-sm",
        className
      )}
    >
      <div className="p-6 border-b">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Quizzy AI
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground px-2">
          <History className="w-4 h-4" />
          History
        </div>
        <div className="space-y-1">
          {mockHistory.map((item, index) => (
            <Button
              key={index}
              variant="ghost"
              className="w-full justify-start text-sm font-normal truncate hover:bg-accent/50 group"
            >
              <span className="truncate">{item}</span>
            </Button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t space-y-2">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-3 py-6 rounded-xl hover:bg-accent/50"
        >
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <UserCircle className="w-6 h-6" />
          </div>
          <span className="font-medium">Account</span>
        </Button>
      </div>
    </aside>
  );
}
