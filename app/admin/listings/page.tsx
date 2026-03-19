import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'
import { Trash2 } from 'lucide-react'

export const revalidate = 0

export default async function AdminListingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('users').select('is_admin').eq('id', user.id).single()
  
  if (!profile?.is_admin) redirect('/dashboard')

  const { data: listings } = await supabase.from('listings').select('*, users!inner(full_name, email)').order('created_at', { ascending: false })

  async function removeListing(listingId: string) {
    "use server"
    const supabase = await createClient()
    await supabase.from('listings').update({ status: 'removed' }).eq('id', listingId)
    revalidatePath('/admin/listings')
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-heading font-black text-foreground">Moderate Listings</h1>
      </div>

      <div className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase tracking-widest bg-muted/50">
              <tr>
                <th className="px-6 py-5 font-bold">Item details</th>
                <th className="px-6 py-5 font-bold">Seller</th>
                <th className="px-6 py-5 font-bold">Pricing</th>
                <th className="px-6 py-5 font-bold">Status</th>
                <th className="px-6 py-5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {listings?.map((l: any) => (
                <tr key={l.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-foreground line-clamp-1 mb-1">{l.title}</div>
                    <Link href={`/listing/${l.id}`} className="text-xs font-bold text-primary hover:underline">View Public Page ↗</Link>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                    <div className="font-bold text-foreground">{l.users.full_name}</div>
                    <div className="text-xs bg-muted/50 inline-block px-2 py-0.5 rounded text-muted-foreground">{l.users.email}</div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">
                    <div className="font-black text-lg text-foreground">₹{l.price}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider">{l.category} • {l.condition}</div>
                  </td>
                  <td className="px-6 py-4">
                    {l.status === 'active' && <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">Active</Badge>}
                    {l.status === 'sold' && <Badge variant="secondary" className="bg-success/10 text-success border-success/30">Sold</Badge>}
                    {l.status === 'removed' && <Badge variant="destructive" className="shadow-sm">Removed</Badge>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {l.status !== 'removed' && (
                      <form action={removeListing.bind(null, l.id)}>
                        <Button type="submit" variant="destructive" size="sm" className="opacity-90 hover:opacity-100 rounded-lg shadow-sm hover:-translate-y-0.5 transition-all"><Trash2 className="w-4 h-4 mr-2"/> Force Remove</Button>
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
