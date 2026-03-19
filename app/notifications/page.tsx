"use client"
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Bell, Check } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) router.push('/login')
      else loadNotifications(data.user.id)
    })
  }, [router, supabase])

  const loadNotifications = async (userId: string) => {
    setLoading(true)
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (data) setNotifications(data)
    setLoading(false)
  }

  const markAsRead = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation() // Prevent link click if inside link
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const markAllRead = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false)
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <div className="flex justify-between items-end mb-8 border-b border-border pb-4">
        <div>
          <h1 className="text-4xl font-heading font-black text-primary">Notifications</h1>
        </div>
        {notifications.some(n => !n.is_read) && (
          <Button variant="outline" size="sm" onClick={markAllRead} className="rounded-xl font-bold border-success/30 text-success hover:bg-success/5 hover:text-success hover:border-success">Mark all read</Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(n => <div key={n} className="h-28 bg-card animate-pulse rounded-3xl border border-border"></div>)}
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map(n => (
            <Link key={n.id} href={n.link || '#'} className="block">
              <div className={`p-6 rounded-3xl border transition-all flex gap-4 ${n.is_read ? 'bg-card border-border hover:border-foreground/20' : 'bg-primary/5 border-primary/30 shadow-sm hover:border-primary hover:-translate-y-1'}`}>
                <div className="w-12 h-12 rounded-full bg-primary/20 flex flex-col items-center justify-center shrink-0 shadow-inner">
                  <Bell className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                   <p className={`text-lg leading-snug ${n.is_read ? 'text-foreground' : 'font-black text-foreground'}`}>{n.message}</p>
                   <p className="text-sm text-muted-foreground mt-2 font-medium bg-background inline-block px-2 py-0.5 rounded-md border border-border">{formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}</p>
                </div>
                {!n.is_read && (
                   <Button variant="ghost" size="icon" onClick={(e) => markAsRead(n.id, e)} className="shrink-0 text-success hover:text-white hover:bg-success rounded-xl h-10 w-10 transition-colors">
                     <Check className="w-5 h-5" />
                   </Button>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-card border-2 border-dashed border-border rounded-3xl flex flex-col items-center shadow-sm">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6 shadow-inner">
             <Bell className="w-10 h-10 text-muted-foreground/50" />
          </div>
          <h2 className="text-2xl font-bold mb-2 font-heading">You're all caught up!</h2>
          <p className="text-muted-foreground font-medium max-w-sm">We'll notify you when someone messages you or shows interest.</p>
        </div>
      )}
    </div>
  )
}
