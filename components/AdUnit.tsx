"use client"
import { usePathname } from "next/navigation"

interface AdUnitProps {
  slot: string
  format?: 'horizontal' | 'vertical' | 'rectangle'
}

export function AdUnit({ slot, format = 'horizontal' }: AdUnitProps) {
  const pathname = usePathname()
  
  if (pathname.includes('/chat')) return null

  return (
    <div className={`w-full my-6 bg-muted/20 border border-border/50 rounded-xl overflow-hidden flex flex-col items-center justify-center p-4 min-h-[100px] text-muted-foreground text-xs`}>
      <div className="bg-primary/10 text-primary px-2 py-1 object-fit font-bold uppercase rounded text-[10px] mb-2 tracking-widest">Advertisement Placeholder</div>
      <div>Google AdSense Slot: {process.env[`NEXT_PUBLIC_ADSENSE_SLOT_${slot}`] || slot}</div>
      <div className="text-[9px] opacity-70">Format: {format}</div>
    </div>
  )
}
