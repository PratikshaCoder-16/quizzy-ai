"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface FlashcardProps {
  front: string
  back: string
}

export function Flashcard({ front, back }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <div 
      className="perspective-1000 w-full max-w-md aspect-[3/4] cursor-pointer mx-auto"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={cn(
        "relative w-full h-full transition-all duration-500 preserve-3d",
        isFlipped && "rotate-y-180"
      )}>
        {/* Front */}
        <Card className="absolute inset-0 backface-hidden p-8 flex flex-col items-center justify-center border-2 shadow-md">
          <p className="text-2xl font-medium text-center">{front}</p>
          <p className="absolute bottom-12 text-muted-foreground text-sm uppercase tracking-widest">
            Tap to flip
          </p>
        </Card>

        {/* Back */}
        <Card className="absolute inset-0 backface-hidden rotate-y-180 p-8 flex flex-col items-center justify-center border-2 shadow-md bg-secondary/30">
          <p className="text-xl text-center leading-relaxed">{back}</p>
          <p className="absolute bottom-12 text-muted-foreground text-sm uppercase tracking-widest">
            Tap to flip
          </p>
        </Card>
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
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
  )
}
