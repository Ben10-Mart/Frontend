import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDistanceToNow } from 'date-fns'
import { MapPin, Search } from 'lucide-react'
import { AdUnit } from '@/components/AdUnit'

export const revalidate = 0

export default async function LostFoundPage({ searchParams }: { searchParams: { tab?: string } }) {
  const supabase = await createClient()
  const currentTab = searchParams.tab === 'found' ? 'found' : 'lost'

  const { data: posts } = await supabase
    .from('lost_found')
    .select('*')
    .eq('type', currentTab)
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-heading font-black">Lost & Found</h1>
          <p className="text-muted-foreground mt-2">Find what you lost, return what you found.</p>
        </div>
        <Link href="/lost-found/post">
          <Button size="lg" className="rounded-xl font-bold">Post an Item</Button>
        </Link>
      </div>

      <div className="flex gap-4 mb-8 border-b border-border">
        <Link href="/lost-found?tab=lost" className={`pb-3 px-2 font-medium text-lg border-b-2 transition-colors ${currentTab === 'lost' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          Lost Items
        </Link>
        <Link href="/lost-found?tab=found" className={`pb-3 px-2 font-medium text-lg border-b-2 transition-colors ${currentTab === 'found' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          Found Items
        </Link>
      </div>

      {posts && posts.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <div key={post.id} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all hover:border-primary/30 group flex flex-col">
               {post.images && post.images.length > 0 ? (
                 <div className="aspect-video w-full overflow-hidden bg-muted">
                   <img src={post.images[0]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                 </div>
               ) : (
                 <div className="aspect-video w-full bg-muted/30 flex items-center justify-center">
                    <Search className="w-8 h-8 text-muted-foreground/20" />
                 </div>
               )}
               <div className="p-5 flex-1 flex flex-col">
                 <div className="flex justify-between items-start gap-2 mb-2">
                   <h3 className="font-bold text-lg line-clamp-1">{post.item_name}</h3>
                   {post.is_resolved && <Badge variant="secondary" className="bg-success/10 text-success shrink-0 font-bold border-success/20">Resolved</Badge>}
                 </div>
                 <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                   {post.description}
                 </p>
                 {post.location_hint && (
                   <div className="flex items-center text-xs font-medium text-muted-foreground mb-4 bg-muted/50 p-2 rounded-md">
                     <MapPin className="w-3.5 h-3.5 mr-1.5 shrink-0" /> <span className="line-clamp-1">{post.location_hint}</span>
                   </div>
                 )}
                 <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                   <span className="text-xs font-medium text-muted-foreground">{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
                   {!post.is_resolved && (
                     <Link href={`/lost-found/${post.id}/chat`}>
                       <Button variant="outline" size="sm" className="h-8 text-xs font-bold rounded-lg hover:border-primary hover:text-primary transition-colors">{currentTab === 'lost' ? 'I found this' : 'This is mine'}</Button>
                     </Link>
                   )}
                 </div>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center bg-card border border-border rounded-2xl flex flex-col items-center justify-center">
          <Search className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-heading font-semibold mb-2">No {currentTab} items posted</h2>
          <p className="text-muted-foreground max-w-sm">When students post {currentTab} items around campus, they will appear here.</p>
        </div>
      )}

      <div className="mt-8">
        <AdUnit slot="LOST_FOUND" format="horizontal" />
      </div>
    </div>
  )
}
