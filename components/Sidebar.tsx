"use client"

import { History, LayoutGrid, CircleUser } from "lucide-react"
import { cn } from "@/lib/utils"
import Link from "next/link"

const mockHistory = [
  "History item 1",
  "History item 2",
  "History item 3",
  "History item 4",
]

export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-card flex flex-col h-screen max-md:hidden">
      <div className="p-4 flex items-center gap-2 border-b">
        <LayoutGrid className="w-6 h-6" />
        <span className="font-semibold text-lg">Menu</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 opacity-70" />
          <h2 className="font-medium">History</h2>
        </div>
        <div className="space-y-2">
          {mockHistory.map((item, i) => (
            <div 
              key={i} 
              className="px-3 py-2 rounded-md hover:bg-accent text-sm cursor-pointer transition-colors"
            >
              {item}
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t">
        <div className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent cursor-pointer transition-colors">
          <CircleUser className="w-8 h-8 rounded-full border bg-muted p-1" />
          <span className="text-sm font-medium">Account</span>
        </div>
      </div>
    </aside>
  )
}
