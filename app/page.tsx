"use client"

import { Sidebar } from "@/components/Sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ArrowRight, Upload, BrainCircuit, FileText, Loader2, X, AlertCircle, RefreshCw } from "lucide-react"
import { useState, useRef, useTransition, useEffect } from "react"
import { handleGenerate } from "@/app/actions"
import { cn } from "@/lib/utils"

export default function HomePage() {
  const [notes, setNotes] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [size, setSize] = useState(10)
  const [error, setError] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const [isPending, startTransition] = useTransition()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null)
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setNotes("") 
    }
  }

  const resetAll = () => {
    setFile(null)
    setNotes("")
    setError(null)
    setResetKey(prev => prev + 1)
  }

  const onGenerate = (mode: "quiz" | "flashcard") => {
    if (!notes.trim() && !file) {
      setError("Please provide some notes or upload a file first.")
      return
    }

    setError(null)
    startTransition(async () => {
      const formData = new FormData()
      if (file) formData.append("file", file)
      formData.append("notes", notes)
      formData.append("mode", mode)
      formData.append("size", size.toString())

      try {
        await handleGenerate(formData)
      } catch (err: any) {
        if (err.message !== "NEXT_REDIRECT") {
          console.error("Generation failed:", err.message)
          setError(err.message)
          // Force reset input to prevent stale file issues
          setResetKey(prev => prev + 1) 
        }
      }
    })
  }

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    setFile(null)
    setResetKey(prev => prev + 1)
  }

  const getErrorMessage = (code: string) => {
    switch (code) {
      case "FILE_READ_EMPTY": return "The file appears to be empty or unreadable."
      case "TEXT_TOO_SHORT": return "The content is too short. Please provide at least 50 characters."
      case "FAILED_TO_EXTRACT_TEXT": return "Failed to extract text from the file. Try a different format."
      case "AI_GENERATION_FAILED": return "The AI couldn't generate questions. Try adding more detail."
      default: return "Something went wrong. Please check your connection and try again."
    }
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto w-full">
        <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col h-full">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-12">
            <div className="bg-primary/5 p-3 rounded-2xl mb-4">
              <BrainCircuit className="w-12 h-12 text-primary" />
            </div>
            <h1 className="text-5xl font-bold mb-2 tracking-tight text-slate-900">Quizzy AI</h1>
            <p className="text-muted-foreground text-lg">Learn any topic with fun</p>
          </div>

          <Card className="p-8 border-2 shadow-md relative group bg-white/50 backdrop-blur-sm overflow-hidden">
            <div className="grid md:grid-cols-2 gap-8 items-start">
              {/* Drop Zone */}
              <div 
                className={cn(
                  "flex flex-col h-full min-h-[300px] border-2 border-dashed rounded-xl items-center justify-center p-8 bg-muted/20 transition-colors cursor-pointer group-hover:border-primary/50 relative",
                  file && "border-primary/50 bg-primary/5",
                  error && "border-destructive/30 bg-destructive/5"
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  key={resetKey}
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".pdf,.docx,.txt" 
                  className="hidden" 
                />
                
                <div className="text-center space-y-4 w-full">
                  <div className="mx-auto w-12 h-12 bg-background border rounded-full flex items-center justify-center shadow-sm">
                    {file ? (
                      <FileText className="w-6 h-6 text-primary" />
                    ) : (
                      <Upload className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  
                  {file ? (
                    <div className="space-y-1">
                       <p className="text-sm font-medium truncate max-w-[200px] mx-auto text-slate-800">{file.name}</p>
                       <p className="text-xs text-muted-foreground">Click to change file</p>
                       <Button 
                         variant="ghost" 
                         size="icon" 
                         className="h-8 w-8 rounded-full absolute top-2 right-2 hover:bg-destructive/10 hover:text-destructive"
                         onClick={removeFile}
                       >
                         <X className="h-4 w-4" />
                       </Button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-lg font-medium text-slate-900">Drop your notes here</p>
                      <p className="text-sm text-muted-foreground">PDF, DOCX, or TXT</p>
                    </div>
                  )}

                  {!file && (
                    <Textarea 
                      placeholder="Or paste your text manually..." 
                      className="mt-4 border-none shadow-none resize-none focus-visible:ring-0 bg-transparent min-h-[150px] text-center text-slate-800 placeholder:text-muted-foreground/60"
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value)
                        if(error) setError(null)
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-col gap-6 justify-center h-full min-h-[300px]">
                <div className="space-y-3">
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Quiz Size</label>
                  <div className="flex gap-2">
                    {[8, 10, 12].map((v) => (
                      <Button 
                        key={v} 
                        variant={size === v ? "default" : "outline"} 
                        className={cn(
                          "flex-1 h-12 border-2 transition-all active:scale-95 disabled:opacity-100",
                          size === v ? "border-primary bg-primary text-primary-foreground shadow-md" : "hover:border-primary text-slate-600 bg-white"
                        )}
                        onClick={() => setSize(v)}
                        disabled={isPending}
                      >
                        {v}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                   <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Choose Mode</label>
                   <div className="flex flex-col gap-3">
                      <Button 
                        variant="outline"
                        className="w-full h-14 text-lg font-medium shadow-sm active:scale-[0.98] transition-all bg-white border-2 hover:bg-muted text-slate-700 hover:scale-[1.01]"
                        onClick={() => onGenerate("quiz")}
                        disabled={isPending || !!error}
                      >
                        {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Practice Quiz"}
                      </Button>
                      <Button 
                        variant="outline"
                        className="w-full h-14 text-lg font-medium shadow-sm active:scale-[0.98] transition-all bg-white border-2 hover:bg-muted text-slate-700 hover:scale-[1.01]"
                        onClick={() => onGenerate("flashcard")}
                        disabled={isPending || !!error}
                      >
                        {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Flashcard Mode"}
                      </Button>
                   </div>
                </div>
              </div>
            </div>

            {/* Error Overlay */}
            {error && (
              <div className="absolute inset-0 bg-destructive/5 backdrop-blur-sm flex items-center justify-center p-8 z-10">
                <div className="bg-white p-8 rounded-2xl shadow-2xl border-2 border-destructive/20 max-w-sm w-full text-center space-y-6">
                  <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-10 h-10 text-destructive" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-slate-900">Generation Failed</h3>
                    <p className="text-muted-foreground text-sm">{getErrorMessage(error)}</p>
                  </div>
                  <Button 
                    className="w-full h-12 rounded-xl gap-2 font-bold shadow-lg" 
                    variant="destructive"
                    onClick={resetAll}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Reset & Try Again
                  </Button>
                </div>
              </div>
            )}

            {/* Loading Overlay */}
            {isPending && !error && (
              <div className="absolute inset-0 bg-white/40 backdrop-blur-sm flex items-center justify-center rounded-xl pointer-events-none z-20">
                 <div className="bg-white p-6 rounded-3xl shadow-2xl border flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 animate-spin text-primary" />
                    <p className="font-bold text-primary animate-pulse">Generating your quiz...</p>
                 </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  )
}
