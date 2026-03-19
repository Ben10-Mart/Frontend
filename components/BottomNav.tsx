"use client"
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, PlusCircle, User } from 'lucide-react'

export function BottomNav() {
  const pathname = usePathname()
  
  const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Browse', href: '/browse', icon: Search },
    { name: 'Sell', href: '/sell', icon: PlusCircle },
    { name: 'Dashboard', href: '/dashboard', icon: User },
  ]

  // Hide bottom nav on specific pages like chat or auth if desired, but default it's fine
  if (['/login', '/register', '/verify'].includes(pathname)) return null;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background pb-safe">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
          const Icon = item.icon
          return (
            <Link key={item.name} href={item.href} className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
              <Icon className={`h-5 w-5 ${isActive ? 'fill-primary/20 scale-110' : ''} transition-all`} />
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
