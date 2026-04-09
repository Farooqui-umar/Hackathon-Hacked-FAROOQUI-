"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FlashcardProps {
  front: string;
  back: string;
}

export function Flashcard({ front, back }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="perspective-1000 w-full max-w-xl mx-auto h-[400px] cursor-pointer"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className={cn(
          "relative w-full h-full transition-transform duration-500 transform-style-3d",
          isFlipped && "rotate-y-180"
        )}
      >
        {/* Front */}
        <Card className="absolute inset-0 backface-hidden flex items-center justify-center p-8 text-center rounded-3xl border-none shadow-lg bg-card border-border">
          <div className="space-y-4">
            <h3 className="text-2xl font-semibold leading-tight">{front}</h3>
            <p className="text-sm text-muted-foreground animate-pulse">
              Tap to flip
            </p>
          </div>
        </Card>

        {/* Back */}
        <Card className="absolute inset-0 backface-hidden rotate-y-180 flex items-center justify-center p-8 text-center rounded-3xl border-none shadow-lg bg-primary text-primary-foreground border-border">
          <h3 className="text-2xl font-bold leading-tight">{back}</h3>
        </Card>
      </div>

      <style jsx global>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}