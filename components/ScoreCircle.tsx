"use client"

interface ScoreCircleProps {
  score: number
  total: number
}

export function ScoreCircle({ score, total }: ScoreCircleProps) {
  const percentage = (score / total) * 100
  const circumference = 2 * Math.PI * 45 // radius is 45

  return (
    <div className="relative flex items-center justify-center w-48 h-48 mx-auto">
      <svg className="w-full h-full transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="96"
          cy="96"
          r="45"
          className="stroke-muted"
          strokeWidth="8"
          fill="transparent"
        />
        {/* Progress circle */}
        <circle
          cx="96"
          cy="96"
          r="45"
          className="stroke-primary transition-all duration-1000 ease-out"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (percentage / 100) * circumference}
          strokeLinecap="round"
          fill="transparent"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Score</span>
        <span className="text-5xl font-bold">{score}/{total}</span>
      </div>
    </div>
  )
}
