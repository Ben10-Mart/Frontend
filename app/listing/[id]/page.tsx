import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AdUnit } from '@/components/AdUnit'
import { formatDistanceToNow } from 'date-fns'
import { Flag, Image as ImageIcon, User, ChevronLeft } from 'lucide-react'
import Link from 'next/link'

export const revalidate = 0

export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  
  // Auth gate - only logged-in users can see listing details
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Fetch listing (without join to avoid FK naming issues)
  const { data: listing, error } = await supabase
    .from('listings')
    .select('*')
    .eq('id', params.id)
    .single()

  if (error || !listing) return notFound()

  // Fetch seller trust score separately
  const { data: sellerProfile } = await supabase
    .from('users')
    .select('trust_score')
    .eq('id', listing.seller_id)
    .single()

  const isOwner = user.id === listing.seller_id
  const isFree = listing.price === 0

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl space-y-8">
      <Link href="/browse" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <ChevronLeft className="w-4 h-4 mr-1" /> Back to Browse
      </Link>
      
      <div className="grid md:grid-cols-2 gap-8 md:gap-12">
        {/* Images Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-muted rounded-3xl overflow-hidden border border-border shadow-sm flex items-center justify-center">
            {listing.images && listing.images.length > 0 ? (
               <img src={listing.images[0]} alt={listing.title} className="object-cover w-full h-full" />
            ) : (
               <ImageIcon className="h-20 w-20 text-muted-foreground/30" />
            )}
            {listing.status === 'sold' && (
              <div className="absolute inset-0 bg-background/80 flex items-center justify-center backdrop-blur-sm">
                <span className="text-4xl font-black uppercase tracking-widest text-foreground">Sold</span>
              </div>
            )}
          </div>
          {listing.images && listing.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {listing.images.map((img: string, idx: number) => (
                <div key={idx} className="w-20 h-20 rounded-2xl overflow-hidden border border-border shrink-0 cursor-pointer shadow-sm hover:border-primary transition-colors">
                  <img src={img} className="object-cover w-full h-full opacity-70 hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6 flex flex-col">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className="text-xs py-1 px-3 border-primary/20 bg-primary/5">{listing.category}</Badge>
              <Badge variant="secondary" className="bg-primary/10 text-primary text-xs py-1 px-3 hover:bg-primary/20">{listing.condition}</Badge>
            </div>
            <h1 className="text-4xl font-heading font-black leading-tight mb-3 text-foreground">{listing.title}</h1>
            <p className="text-muted-foreground text-sm flex items-center font-medium">
               Posted {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true })}
               {listing.view_count > 0 && (
                 <><span className="mx-2 opacity-50">•</span>{listing.view_count} views</>
               )}
            </p>
          </div>

          <div className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent pt-2">
            {isFree ? 'FREE' : `₹${listing.price}`}
          </div>

          {!isOwner && (
            <div className="p-5 bg-card rounded-2xl border border-border shadow-sm flex items-center gap-4">
               <div className="w-12 h-12 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center">
                 <User className="w-6 h-6" />
               </div>
               <div>
                 <p className="font-bold text-base text-foreground">Anonymous Seller</p>
                 <p className="text-sm text-muted-foreground font-medium flex items-center mt-0.5">
                   Trust Score: <span className="text-amber-500 ml-1">★</span>
                   <span className="ml-1 text-foreground font-bold">{sellerProfile?.trust_score ?? '5.0'}/5.0</span>
                 </p>
               </div>
            </div>
          )}

          <div className="pt-2 flex-grow">
            <h3 className="text-xl font-heading font-bold mb-3">Description</h3>
            <p className="whitespace-pre-line text-base text-muted-foreground leading-relaxed">
              {listing.description}
            </p>
          </div>

          <div className="pt-8 border-t border-border mt-auto space-y-4">
            {isOwner ? (
              <div className="p-4 bg-muted/50 rounded-2xl border border-border text-center">
                <p className="text-sm text-muted-foreground font-medium mb-3">This is your listing.</p>
                <Link href={`/dashboard`} className="w-full inline-block">
                  <Button variant="secondary" className="w-full h-12 text-base font-bold rounded-xl border border-border">View in Dashboard</Button>
                </Link>
              </div>
            ) : listing.status === 'active' ? (
              <form action="/api/chat/init" method="POST">
                 <input type="hidden" name="listing_id" value={listing.id} />
                 <input type="hidden" name="seller_id" value={listing.seller_id} />
                 <Button type="submit" size="lg" className="w-full h-14 text-lg font-black tracking-wide rounded-xl shadow-lg hover:shadow-primary/20 transition-all hover:-translate-y-1">
                   I Want This — Contact Seller
                 </Button>
              </form>
            ) : (
              <Button disabled size="lg" className="w-full h-14 text-lg font-bold rounded-xl opacity-50 cursor-not-allowed bg-muted text-muted-foreground">
                Item No Longer Available
              </Button>
            )}

            {!isOwner && (
              <div className="text-center pt-2">
                <button className="text-sm font-medium text-muted-foreground hover:text-destructive flex items-center justify-center w-full transition-colors">
                  <Flag className="w-4 h-4 mr-2" /> Report this listing
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="pt-12">
        <AdUnit slot="LISTING" format="horizontal" />
      </div>
    </div>
  )
}
