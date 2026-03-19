import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { revalidatePath } from 'next/cache'
import { Flag, CheckCircle } from 'lucide-react'

export const revalidate = 0

export default async function AdminReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('users').select('is_admin').eq('id', user.id).single()
  
  if (!profile?.is_admin) redirect('/dashboard')

  const { data: reports } = await supabase
    .from('reports')
    .select('*, reporter:reporter_id(full_name, email), reported:reported_user_id(full_name, email), listing:reported_listing_id(title, id)')
    .order('created_at', { ascending: false })

  async function resolveReport(reportId: string) {
    "use server"
    const supabase = await createClient()
    await supabase.from('reports').update({ status: 'resolved' }).eq('id', reportId)
    revalidatePath('/admin/reports')
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-heading font-black text-foreground flex items-center gap-3">
           <Flag className="w-8 h-8 text-destructive" /> User Reports
        </h1>
      </div>

      <div className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden flex flex-col items-center">
        {reports && reports.length > 0 ? (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase tracking-widest bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-5 font-bold">Reporter</th>
                  <th className="px-6 py-5 font-bold">Target</th>
                  <th className="px-6 py-5 font-bold">Reason / Details</th>
                  <th className="px-6 py-5 font-bold">Status</th>
                  <th className="px-6 py-5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reports.map((r: any) => (
                  <tr key={r.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-foreground">{r.reporter?.full_name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{r.reporter?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {r.reported && (
                         <>
                           <div className="font-bold text-destructive">User: {r.reported.full_name}</div>
                           <div className="text-xs text-muted-foreground">{r.reported.email}</div>
                         </>
                      )}
                      {r.listing && (
                         <div className="mt-2 text-[10px] font-bold uppercase tracking-wider bg-muted inline-block px-2 py-1 rounded">Listing: {r.listing.title}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="mb-2 font-bold">{r.reason}</Badge>
                      <p className="text-xs text-muted-foreground/80 font-medium max-w-xs leading-relaxed">{r.details || 'No details provided.'}</p>
                    </td>
                    <td className="px-6 py-4">
                      {r.status === 'pending' ? <Badge variant="destructive" className="animate-pulse shadow-sm">Pending</Badge> : <Badge variant="outline" className="border-success bg-success/10 text-success">Resolved</Badge>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {r.status === 'pending' && (
                        <form action={resolveReport.bind(null, r.id)} className="space-y-2">
                          <Button type="submit" variant="default" size="sm" className="w-full rounded-lg shadow-sm hover:shadow-primary/20 hover:-translate-y-0.5 transition-all"><CheckCircle className="w-4 h-4 mr-2"/> Resolve</Button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-24 text-muted-foreground w-full">
            <CheckCircle className="w-12 h-12 text-success/50 mx-auto mb-4" />
            <h2 className="text-2xl font-bold font-heading mb-2 text-foreground">All Clear!</h2>
            <p>No reports currently pending review.</p>
          </div>
        )}
      </div>
    </div>
  )
}
