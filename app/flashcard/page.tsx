"use client"

import { Button } from "@/components/ui/button"
import { Flashcard } from "@/components/Flashcard"
import { ArrowLeft, ArrowRight, BrainCircuit, Home } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState, useMemo, Suspense } from "react"
import { cn } from "@/lib/utils"

function FlashcardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Parse and Normalize data from URL
  const cards = useMemo(() => {
    const dataRaw = searchParams.get("data")
    if (!dataRaw) return []
    try {
      const parsed = JSON.parse(decodeURIComponent(dataRaw))
      if (!Array.isArray(parsed)) return []

      // Normalize: If data is from a quiz, convert questions/answers to flashcards
      return parsed.map((item: any) => {
        if (item.front && item.back) return item // Native flashcard
        if (item.question && item.options && item.correctIndex !== undefined) {
          // Quiz question -> Flashcard conversion
          return {
            front: item.question,
            back: item.options[item.correctIndex]
          }
        }
        return item
      })
    } catch (e) {
      console.error("Failed to parse flashcard data", e)
      return []
    }
  }, [searchParams])

  const [activeIndex, setActiveIndex] = useState(0)

  if (cards.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold mb-4">No Study Material Found</h2>
        <p className="opacity-70 mb-8 text-lg max-w-md mx-auto">
          We couldn't find any flashcards or quiz data to display. Please try generating new content from the home page.
        </p>
        <Link href="/">
          <Button className="rounded-full px-8 h-12 text-lg shadow-md gap-2">
            <Home className="w-5 h-5" />
            Back to Home
          </Button>
        </Link>
      </div>
    )
  }

  const currentCard = cards[activeIndex]

  const handleNext = () => {
    if (activeIndex < cards.length - 1) {
      setActiveIndex(activeIndex + 1)
    }
  }

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(activeIndex - 1)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Header */}
      <header className="px-6 py-4 border-b bg-card">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline" size="icon" className="w-10 h-10 border-2 rounded-full hidden sm:flex">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar max-w-[200px] sm:max-w-md">
              {cards.map((_, index) => (
                <Button 
                  key={index} 
                  variant={index === activeIndex ? "default" : "outline"} 
                  size="icon"
                  className={cn(
                    "w-10 h-10 border-2 font-bold transition-all flex-shrink-0",
                    index === activeIndex && "shadow-md"
                  )}
                  onClick={() => setActiveIndex(index)}
                >
                  {index + 1}
                </Button>
              ))}
            </div>
          </div>
          
          <Link href={`/quiz?data=${searchParams.get("data")}`}>
            <Button variant="outline" size="sm" className="gap-2 border-2 rounded-full px-4 flex-shrink-0">
              <BrainCircuit className="w-4 h-4" />
              Switch Quiz
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6 bg-muted/10">
        <div className="w-full flex items-center justify-center gap-12 relative overflow-hidden">
          {/* Decorative side cards */}
          <div className="w-32 h-48 border-2 rounded-xl opacity-10 scale-75 blur-[1px] hidden lg:block -mr-24 translate-x-[-100%]" />
          
          <Flashcard 
            key={activeIndex} 
            front={currentCard.front} 
            back={currentCard.back} 
          />

          <div className="w-32 h-48 border-2 rounded-xl opacity-10 scale-75 blur-[1px] hidden lg:block -ml-24 translate-x-[100%]" />
        </div>
      </main>

      {/* Bottom Nav */}
      <footer className="p-6 border-t bg-card">
        <div className="max-w-4xl mx-auto flex justify-center gap-8 md:gap-12">
          <Button 
            variant="outline" 
            size="lg" 
            disabled={activeIndex === 0}
            className="gap-4 px-8 md:px-12 border-2 h-14 font-bold shadow-sm hover:translate-x-[-4px] transition-transform disabled:opacity-50"
            onClick={handlePrev}
          >
            <ArrowLeft className="w-5 h-5" />
            PREV
          </Button>
          
          <Button 
            size="lg" 
            disabled={activeIndex === cards.length - 1}
            className="gap-4 px-8 md:px-12 h-14 font-bold shadow-lg hover:translate-x-[4px] transition-transform disabled:opacity-50"
            onClick={handleNext}
          >
            NEXT
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </footer>
    </div>
  )
}

export default function FlashcardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    }>
      <FlashcardContent />
    </Suspense>
  )
}
