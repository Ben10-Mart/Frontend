import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Package, MessageSquare, AlertCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { AdUnit } from '@/components/AdUnit'

export const revalidate = 0

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch metrics
  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  const { data: listings } = await supabase.from('listings').select('*').eq('seller_id', user.id).order('created_at', { ascending: false })
  const { data: chats } = await supabase.from('chat_rooms').select('*, listings(title)').or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`).order('created_at', { ascending: false })
  
  const activeListings = listings?.filter(l => l.status === 'active') || []
  const soldListings = listings?.filter(l => l.status === 'sold') || []
  const activeChats = chats?.filter(c => c.status !== 'deal_done') || []

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-heading font-black text-foreground">My Dashboard</h1>
          <p className="text-muted-foreground mt-2 flex items-center gap-2">
            Welcome back, <span className="font-bold text-foreground">{profile?.full_name}</span> 
            <Badge variant="secondary" className="bg-accent/20 text-accent-foreground border-accent/30 font-bold ml-2">
              Trust Score: ⭐ {profile?.trust_score}/5.0
            </Badge>
          </p>
        </div>
        <Link href="/sell">
          <Button size="lg" className="rounded-xl font-bold shadow-md hover:-translate-y-1 transition-transform border border-primary/20 hover:shadow-primary/20">Post New Listing</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex items-center gap-5 hover:border-primary/50 transition-colors">
           <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
             <Package className="w-7 h-7" />
           </div>
           <div>
             <p className="text-4xl font-black">{activeListings.length}</p>
             <p className="text-muted-foreground text-sm font-bold uppercase tracking-wider">Active Listings</p>
           </div>
        </div>
        <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex items-center gap-5 hover:border-success/50 transition-colors">
           <div className="w-14 h-14 rounded-2xl bg-success/10 text-success flex items-center justify-center">
             <Package className="w-7 h-7 text-green-600" />
           </div>
           <div>
             <p className="text-4xl font-black">{soldListings.length}</p>
             <p className="text-muted-foreground text-sm font-bold uppercase tracking-wider">Items Sold</p>
           </div>
        </div>
        <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex items-center gap-5 hover:border-accent/50 transition-colors">
           <div className="w-14 h-14 rounded-2xl bg-accent/10 text-accent-foreground flex items-center justify-center">
             <MessageSquare className="w-7 h-7" />
           </div>
           <div>
             <p className="text-4xl font-black">{activeChats.length}</p>
             <p className="text-muted-foreground text-sm font-bold uppercase tracking-wider">Active Chats</p>
           </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Listings column */}
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-border pb-3">
             <h2 className="text-2xl font-heading font-bold">My Listings</h2>
          </div>
          {listings && listings.length > 0 ? (
            <div className="space-y-3">
              {listings.map(l => (
                <div key={l.id} className="p-4 bg-card rounded-2xl border border-border flex items-center justify-between shadow-sm hover:border-primary/30 transition-colors">
                   <div className="flex-1 mr-4">
                     <Link href={`/listing/${l.id}`} className="font-bold hover:text-primary transition-colors line-clamp-1">{l.title}</Link>
                     <div className="flexitems-center gap-2 mt-1.5 flex flex-wrap">
                       <p className="text-xs font-bold text-primary">₹{l.price}</p>
                       <span className="text-muted-foreground text-[10px]">•</span>
                       <Badge variant="outline" className={`text-[10px] py-0 h-4 ${l.status === 'sold' ? 'border-success text-success' : ''}`}>{l.status.toUpperCase()}</Badge>
                       <span className="text-muted-foreground text-[10px]">•</span>
                       <span className="text-[10px] text-muted-foreground font-medium">{l.view_count} views</span>
                     </div>
                   </div>
                   <Link href={`/listing/${l.id}`}>
                     <Button variant="secondary" size="sm" className="rounded-lg font-bold hover:bg-primary hover:text-white transition-colors">View</Button>
                   </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center p-12 border-2 border-dashed border-border rounded-3xl bg-muted/20 flex flex-col items-center">
              <Package className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground font-medium mb-6">You have no listings yet.</p>
              <Link href="/sell">
                <Button variant="outline" className="rounded-xl font-bold h-12 px-6">Create a Listing</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Chats column */}
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-border pb-3">
             <h2 className="text-2xl font-heading font-bold">Active Conversations</h2>
          </div>
          {chats && chats.length > 0 ? (
            <div className="space-y-3">
              {chats.map(c => {
                const isSeller = c.seller_id === user.id
                return (
                  <Link key={c.id} href={`/listing/${c.listing_id}/chat`} className="block group">
                    <div className="p-5 bg-card rounded-2xl border border-border group-hover:border-primary/50 transition-colors flex items-center gap-4 shadow-sm group-hover:shadow-md">
                       <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                         <MessageSquare className="w-5 h-5"/>
                       </div>
                       <div className="flex-1">
                         <p className="font-bold flex items-center gap-2 text-foreground">
                           {c.listings?.title || 'Listing'}
                           {c.status === 'deal_done' && <Badge className="bg-success text-xs py-0 h-4 border-none text-white">Deal Done</Badge>}
                         </p>
                         <p className="text-xs font-medium text-muted-foreground mt-1 flex items-center gap-1.5">
                           <span className={isSeller ? "text-accent font-bold" : "text-primary font-bold"}>{isSeller ? 'Chatting with Buyer' : 'Chatting with Seller'}</span> 
                           <span className="opacity-50">•</span> 
                           {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                         </p>
                       </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center p-12 border-2 border-dashed border-border rounded-3xl bg-muted/20 flex flex-col items-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground font-medium">No active chats.</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-12 hidden lg:block py-6 border-t border-border">
        <AdUnit slot="DASHBOARD_BANNER" format="horizontal" />
      </div>
    </div>
  )
}
