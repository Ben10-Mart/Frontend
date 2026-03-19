import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, ShieldCheck, Zap, UserCheck, MessageSquare, PlusCircle, ShoppingBag } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { ListingCard } from '@/components/ListingCard'

export default async function Home() {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const user = userData?.user

  let recentListings = null
  if (user) {
    const { data } = await supabase
      .from('listings')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(8)
    recentListings = data
  }

  const categories = [
    { name: 'Clothes', icon: '👕' },
    { name: 'Shoes', icon: '👟' },
    { name: 'Electronics', icon: '💻' },
    { name: 'Food', icon: '🍱' },
    { name: 'Gym', icon: '🏋️' },
    { name: 'Daily Use', icon: '🧴' },
    { name: 'Dry Fruits', icon: '🥜' },
    { name: 'Others', icon: '📦' },
  ]

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-secondary text-secondary-foreground py-20 lg:py-32 px-4">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        <div className="container mx-auto max-w-5xl relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-accent font-medium text-sm mb-4 border border-primary/30">
            <ShieldCheck className="w-4 h-4" />
            <span>Exclusively for Bennett University Students</span>
          </div>
          <h1 className="text-5xl lg:text-7xl font-heading font-extrabold tracking-tight leading-tight">
            The Campus Marketplace <br/><span className="text-primary">Without The Noise.</span>
          </h1>
          <p className="text-lg lg:text-xl text-muted-foreground/80 max-w-2xl mx-auto">
            Buy, sell, and find lost items anonymously. Your identity remains private until you physically meet to close the deal.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            <Link href="/browse" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto text-lg px-8 h-14 rounded-full">
                Browse Listings <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/sell" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg px-8 h-14 rounded-full text-foreground hover:text-foreground">
                Start Selling
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-12 px-4 container mx-auto">
        <h2 className="text-2xl font-heading font-bold mb-6">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map((cat) => (
            <Link key={cat.name} href={`/browse?category=${encodeURIComponent(cat.name)}`}>
              <div className="group bg-card border border-border rounded-2xl p-4 text-center hover:border-primary hover:shadow-sm transition-all cursor-pointer">
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{cat.icon}</div>
                <div className="font-medium text-xs text-card-foreground">{cat.name}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Listings */}
      <section className="py-12 px-4 container mx-auto bg-muted/40 rounded-3xl mb-12 border border-border">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-heading font-bold">Fresh on Campus</h2>
          <Link href="/browse" className="text-primary font-medium hover:underline flex items-center">
            View all <ArrowRight className="ml-1 w-4 h-4" />
          </Link>
        </div>
        {user ? (
          recentListings && recentListings.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {recentListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  id={listing.id}
                  title={listing.title}
                  price={listing.price}
                  condition={listing.condition}
                  category={listing.category}
                  images={listing.images}
                  createdAt={listing.created_at}
                  status={listing.status}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No active listings right now. Be the first to sell something!
            </div>
          )
        ) : (
          <div className="bg-background rounded-2xl p-8 text-center border border-border">
            <h3 className="text-xl font-heading font-bold mb-3">Student Authentication Required</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">You must be a verified Bennett University student to view items currently for sale on campus.</p>
            <Link href="/register">
              <Button size="lg" className="rounded-full px-8 font-bold">Register to View Listings</Button>
            </Link>
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-secondary text-secondary-foreground rounded-t-3xl border-t-4 border-primary">
        <div className="container mx-auto">
          <h2 className="text-3xl font-heading font-bold text-center mb-12">How it works</h2>
          <div className="grid md:grid-cols-4 gap-8 text-center max-w-5xl mx-auto">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto text-primary">
                <UserCheck className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg">1. Register</h3>
              <p className="text-sm text-secondary-foreground/70">Sign up using your verified Bennett email. OTP only.</p>
            </div>
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto text-primary">
                <PlusCircle className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg">2. List or Browse</h3>
              <p className="text-sm text-secondary-foreground/70">Post your item in 60 seconds or find what you need.</p>
            </div>
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto text-primary">
                <MessageSquare className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg">3. Chat Anonymously</h3>
              <p className="text-sm text-secondary-foreground/70">Negotiate in real-time. Names and numbers stay hidden.</p>
            </div>
            <div className="space-y-4">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto text-primary">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg">4. Meet & Deal</h3>
              <p className="text-sm text-secondary-foreground/70">Meet safely on campus to exchange the item and mark deal as done.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-secondary border-t border-secondary-foreground/10 text-secondary-foreground">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-secondary-foreground/60">
          <div className="flex items-center gap-2 font-heading font-bold">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <span className="text-primary">Ben10</span>
            <span className="text-white">Mart</span>
          </div>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-primary transition-colors">About</Link>
            <Link href="#" className="hover:text-primary transition-colors">Report an Issue</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
          </div>
          <div>© {new Date().getFullYear()} Ben10 Mart. Student run.</div>
        </div>
      </footer>
    </div>
  )
}
