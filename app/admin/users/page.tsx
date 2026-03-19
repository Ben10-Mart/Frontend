import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { revalidatePath } from 'next/cache'
import { ShieldBan, ShieldCheck } from 'lucide-react'

export const revalidate = 0

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('users').select('is_admin').eq('id', user.id).single()
  
  if (!profile?.is_admin) redirect('/dashboard')

  const { data: users } = await supabase.from('users').select('*').order('created_at', { ascending: false })

  async function toggleBan(userId: string, isBanned: boolean) {
    "use server"
    const supabase = await createClient()
    await supabase.from('users').update({ is_banned: !isBanned }).eq('id', userId)
    revalidatePath('/admin/users')
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-heading font-black text-foreground">Manage Users</h1>
      </div>

      <div className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase tracking-widest bg-muted/50">
              <tr>
                <th className="px-6 py-5 font-bold">User</th>
                <th className="px-6 py-5 font-bold">Contact Info</th>
                <th className="px-6 py-5 font-bold">Stats</th>
                <th className="px-6 py-5 font-bold">Status</th>
                <th className="px-6 py-5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users?.map(u => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-bold text-foreground">
                    {u.full_name}
                    {u.is_admin && <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary border-transparent">Admin</Badge>}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                    <div className="font-medium text-foreground">{u.email}</div>
                    <div className="text-xs mt-1">{u.phone}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium">Score: <span className="text-accent font-bold">⭐ {u.trust_score}</span></span><br/>
                    <span className="text-xs text-muted-foreground">Deals: {u.total_ratings}</span>
                  </td>
                  <td className="px-6 py-4">
                    {u.is_banned ? <Badge variant="destructive" className="border-none shadow-sm">Banned</Badge> : <Badge variant="outline" className="border-success/50 bg-success/10 text-success">Active</Badge>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {!u.is_admin && (
                      <form action={toggleBan.bind(null, u.id, u.is_banned)}>
                        {u.is_banned ? (
                           <Button type="submit" variant="outline" size="sm" className="border-success/50 text-success hover:bg-success hover:text-white rounded-lg transition-colors"><ShieldCheck className="w-4 h-4 mr-2"/> Unban</Button>
                        ) : (
                           <Button type="submit" variant="destructive" size="sm" className="rounded-lg shadow-sm hover:shadow-destructive/20 transition-all"><ShieldBan className="w-4 h-4 mr-2"/> Ban User</Button>
                        )}
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
