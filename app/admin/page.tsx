import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Users, FileText, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react'

export const revalidate = 0

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('users').select('is_admin').eq('id', user.id).single()
  
  if (!profile?.is_admin) {
    redirect('/dashboard')
  }

  const { count: usersCount } = await supabase.from('users').select('*', { count: 'exact', head: true })
  const { count: listingsCount } = await supabase.from('listings').select('*', { count: 'exact', head: true }).eq('status', 'active')
  const { count: reportsCount } = await supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending')
  const { count: dealsCount } = await supabase.from('chat_rooms').select('*', { count: 'exact', head: true }).eq('status', 'deal_done')

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex items-center gap-3 mb-8">
        <ShieldAlert className="w-10 h-10 text-primary" />
        <h1 className="text-4xl font-heading font-black text-foreground">Admin Control Panel</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
         <StatsCard title="Total Users" value={usersCount || 0} icon={Users} color="bg-blue-500/10 text-blue-600" />
         <StatsCard title="Active Listings" value={listingsCount || 0} icon={FileText} color="bg-primary/10 text-primary" />
         <StatsCard title="Pending Reports" value={reportsCount || 0} icon={AlertTriangle} color="bg-destructive/10 text-destructive" />
         <StatsCard title="Successful Deals" value={dealsCount || 0} icon={CheckCircle} color="bg-success/10 text-success" />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-card p-8 rounded-3xl border border-border shadow-sm flex flex-col justify-center">
          <h2 className="text-2xl font-bold mb-6 font-heading">Quick Actions</h2>
          <div className="space-y-4">
             <Link href="/admin/users" className="block"><Button variant="outline" className="w-full justify-start h-16 text-lg font-bold rounded-2xl hover:border-primary/50 hover:bg-primary/5 transition-all"><Users className="mr-3" /> Manage Users</Button></Link>
             <Link href="/admin/listings" className="block"><Button variant="outline" className="w-full justify-start h-16 text-lg font-bold rounded-2xl hover:border-primary/50 hover:bg-primary/5 transition-all"><FileText className="mr-3" /> Moderate Listings</Button></Link>
             <Link href="/admin/reports" className="block relative">
               <Button variant="outline" className="w-full justify-start h-16 text-lg font-bold rounded-2xl hover:border-destructive/50 hover:bg-destructive/5 transition-all"><AlertTriangle className="mr-3 text-destructive" /> Review Reports</Button>
               {reportsCount && reportsCount > 0 ? <span className="absolute right-4 top-1/2 -translate-y-1/2 bg-destructive text-white text-sm font-black px-3 py-1 rounded-full shadow-md animate-pulse">{reportsCount}</span> : null}
             </Link>
          </div>
        </div>
        
        <div className="bg-secondary p-8 rounded-3xl border border-border shadow-inner text-secondary-foreground flex flex-col justify-center">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">Guidelines</h2>
          <ul className="list-disc pl-5 mt-2 space-y-3 font-medium text-secondary-foreground/80 leading-relaxed">
             <li>Review pending user reports within 24 hours to maintain campus safety.</li>
             <li>Never share user phone numbers outside the protected admin panel endpoints.</li>
             <li>Banned users cannot log in or create new accounts with their Bennett email domain.</li>
             <li>Removed listings are kept safely in the database for auditing but completely hidden from the public feed.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function StatsCard({ title, value, icon: Icon, color }: { title: string, value: number, icon: any, color: string }) {
  return (
    <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex items-center justify-between hover:-translate-y-1 transition-transform">
      <div>
        <p className="text-muted-foreground text-sm font-bold uppercase tracking-wider mb-1">{title}</p>
        <p className="text-5xl font-black text-foreground">{value}</p>
      </div>
      <div className={`w-16 h-16 rounded-[20px] flex items-center justify-center ${color} shadow-sm`}>
        <Icon className="w-8 h-8" />
      </div>
    </div>
  )
}
