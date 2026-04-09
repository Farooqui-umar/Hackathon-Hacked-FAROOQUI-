"use client";

interface ScoreCircleProps {
  score: number;
  total: number;
  size?: number;
}

export function ScoreCircle({ score, total, size = 240 }: ScoreCircleProps) {
  const percentage = (score / total) * 100;
  const radius = (size / 2) - 10;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center p-4 bg-background dark:bg-card rounded-full" style={{ width: size, height: size }}>
      <svg className="absolute transform -rotate-90 w-full h-full">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="12"
          fill="transparent"
          className="text-muted/30"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="12"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-primary transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="text-center z-10">
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest block mb-1">
          Score
        </span>
        <div className="flex items-baseline justify-center">
          <span className="text-6xl font-black text-foreground">{score}</span>
          <span className="text-2xl text-muted-foreground ml-1">/{total}</span>
        </div>
      </div>
    </div>
  );
}
