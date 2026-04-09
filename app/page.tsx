"use client";

import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, Loader2, Paperclip, UploadCloud, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { generateContent } from "@/app/actions";

export default function HomePage() {
  const [mode, setMode] = useState<"quiz" | "flashcard">("quiz");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── File pick handler ──────────────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    setFile(picked);
    setError(null);
    // Clear the text area so we signal "file takes priority"
    if (picked) setNotes("");
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    setError(null);

    if (!notes.trim() && !file) {
      setError("Please paste some notes or upload a file first.");
      return;
    }

    const formData = new FormData();
    formData.set("mode", mode);
    formData.set("notes", notes);
    formData.set("count", "10");
    if (file) formData.set("file", file);

    startTransition(async () => {
      try {
        await generateContent(formData);
      } catch (err: any) {
        // Next.js redirect() throws internally — ignore it
        if (
          err?.message?.includes("NEXT_REDIRECT") ||
          err?.digest?.startsWith("NEXT_REDIRECT")
        )
          return;
        setError(err?.message ?? "Something went wrong. Please try again.");
      }
    });
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar hidden on mobile, visible on desktop */}
      <Sidebar className="hidden lg:flex" />

      <main className="flex-1 flex flex-col p-6 lg:p-12 max-w-7xl mx-auto w-full">
        {/* Header section */}
        <div className="text-center mb-12 space-y-2 pt-8">
          <h1 className="text-5xl font-black tracking-tight lg:text-7xl">
            Quizzy AI
          </h1>
          <p className="text-xl text-muted-foreground font-medium">
            Learn any topic with fun
          </p>
        </div>

        {/* Generate Card */}
        <Card className="max-w-4xl mx-auto w-full border-none shadow-xl rounded-[2.5rem] bg-card overflow-hidden">
          <div className="flex flex-col md:flex-row h-full min-h-[400px]">
            {/* Left side: Notes Input */}
            <div className="flex-1 p-8 bg-muted/30 border-b md:border-b-0 md:border-r border-border/50">
              <div className="h-full flex flex-col space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  <UploadCloud className="w-4 h-4" />
                  Drop your notes here
                </div>

                <Textarea
                  placeholder="Paste your notes or text here…"
                  className="flex-1 bg-transparent border-none focus-visible:ring-0 text-lg resize-none placeholder:text-muted-foreground/50 min-h-[180px]"
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setError(null);
                    if (e.target.value) clearFile();
                  }}
                  disabled={isPending}
                />

                {/* File upload row */}
                <div className="flex items-center gap-3 pt-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={isPending}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl gap-2 font-semibold border-dashed"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isPending}
                  >
                    <Paperclip className="w-4 h-4" />
                    {file ? "Change file" : "Upload .pdf / .docx / .txt"}
                  </Button>

                  {file && (
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-muted rounded-lg px-3 py-1.5 max-w-[200px]">
                      <span className="truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={clearFile}
                        className="shrink-0 hover:text-destructive transition-colors"
                        disabled={isPending}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Error message */}
                {error && (
                  <p className="text-sm font-medium text-destructive rounded-lg bg-destructive/10 px-3 py-2">
                    {error}
                  </p>
                )}
              </div>
            </div>

            {/* Right side: Options */}
            <div className="w-full md:w-[360px] p-8 flex flex-col justify-between space-y-8 bg-card">
              <div className="space-y-6">
                {/* Mode Selector */}
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-muted rounded-2xl">
                  <Button
                    variant={mode === "quiz" ? "default" : "ghost"}
                    className="rounded-xl font-bold h-12"
                    onClick={() => setMode("quiz")}
                    disabled={isPending}
                  >
                    Quiz
                  </Button>
                  <Button
                    variant={mode === "flashcard" ? "default" : "ghost"}
                    className="rounded-xl font-bold h-12"
                    onClick={() => setMode("flashcard")}
                    disabled={isPending}
                  >
                    Flash card
                  </Button>
                </div>

                {/* Count (fixed at 10 per requirements) */}
                <div className="space-y-3">
                  <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground ml-1">
                    Quiz Size
                  </label>
                  <div className="h-14 rounded-2xl border-2 font-semibold text-lg flex items-center px-4 text-muted-foreground bg-muted/40 select-none">
                    10 Questions
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <Button
                className="w-full h-20 rounded-3xl text-2xl font-black group transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:scale-100"
                onClick={handleSubmit}
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-3 w-7 h-7 animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    Start Learning
                    <ArrowRight className="ml-3 w-8 h-8 group-hover:translate-x-2 transition-transform" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Footer info for mobile */}
        <div className="lg:hidden mt-12 text-center">
          <Button variant="outline" className="rounded-full">
            View History
          </Button>
        </div>
      </main>
    </div>
  );
}
