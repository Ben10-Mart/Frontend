import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'

export const revalidate = 0

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()

  return (
    <div className="container mx-auto py-12 px-4 max-w-xl">
      <div className="bg-card rounded-[40px] border border-border shadow-sm p-10 flex flex-col items-center text-center relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-32 bg-primary/10 -z-10"></div>
         <div className="w-28 h-28 bg-primary text-primary-foreground rounded-3xl flex items-center justify-center text-5xl font-black mb-6 shadow-xl border-4 border-card z-10 rotate-3">
           {profile?.full_name?.charAt(0) || 'U'}
         </div>
         
         <h1 className="text-4xl font-heading font-black mb-2 tracking-tight">{profile?.full_name}</h1>
         <p className="text-muted-foreground font-medium mb-8 bg-muted px-4 py-1 rounded-full text-sm inline-block">{profile?.email}</p>

         <div className="flex gap-4 w-full mb-10">
            <div className="flex-1 bg-muted/30 p-6 rounded-3xl border border-border">
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-2 opacity-80">Trust Score</p>
              <p className="text-4xl font-black text-accent items-center justify-center gap-1 flex">⭐ {profile?.trust_score}</p>
            </div>
            <div className="flex-1 bg-muted/30 p-6 rounded-3xl border border-border">
              <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-2 opacity-80">Deals Done</p>
              <p className="text-4xl font-black text-foreground">{profile?.total_ratings}</p>
            </div>
         </div>

         <div className="w-full flex flex-col gap-4">
            <form action="/api/auth/logout" method="POST" className="w-full">
               <Button variant="outline" className="w-full h-16 rounded-2xl text-lg font-bold border-destructive/20 text-destructive hover:bg-destructive hover:text-white transition-all shadow-sm">Sign Out Securely</Button>
            </form>
         </div>
      </div>
    </div>
  )
}
