"use client"
import { useState, useEffect, Suspense } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ListingCard } from '@/components/ListingCard'
import { AdUnit } from '@/components/AdUnit'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SlidersHorizontal, Search, Lock } from 'lucide-react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'

const CATEGORIES = [
  'Clothes', 'Shoes', 'Electronics', 'Dry Fruits', 'Gym', 'Daily Use', 'Food', 'Others'
]

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair']

function BrowseContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()
  
  const initialCategory = searchParams.get('category')
  const [search, setSearch] = useState('')
  const [categories, setCategories] = useState<string[]>(initialCategory ? [initialCategory] : [])
  const [conditions, setConditions] = useState<string[]>([])
  const [isFree, setIsFree] = useState(false)
  const [sortBy, setSortBy] = useState('newest')
  
  const [listings, setListings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [authed, setAuthed] = useState<boolean | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        setAuthed(false)
      } else {
        setAuthed(true)
      }
    })
  }, [supabase])

  const fetchListings = async () => {
    setLoading(true)
    let query = supabase.from('listings').select('*').eq('status', 'active')

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
    }
    if (categories.length > 0) {
      query = query.in('category', categories)
    }
    if (conditions.length > 0) {
      query = query.in('condition', conditions)
    }
    if (isFree) {
      query = query.eq('price', 0)
    }

    if (sortBy === 'newest') query = query.order('created_at', { ascending: false })
    if (sortBy === 'price_low') query = query.order('price', { ascending: true })
    if (sortBy === 'price_high') query = query.order('price', { ascending: false })

    const { data } = await query
    setListings(data || [])
    setLoading(false)
  }

  useEffect(() => {
    if (authed) fetchListings()
  }, [search, categories, conditions, isFree, sortBy, authed])

  const toggleCategory = (cat: string) => {
    setCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat])
  }

  const toggleCondition = (cond: string) => {
    setConditions(prev => prev.includes(cond) ? prev.filter(c => c !== cond) : [...prev, cond])
  }

  // Show auth gate if not logged in
  if (authed === false) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center min-h-[60vh] px-4 py-16 text-center gap-6">
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-2">
          <Lock className="w-12 h-12 text-primary" />
        </div>
        <h2 className="text-4xl font-heading font-black">Log in to Browse</h2>
        <p className="text-muted-foreground text-lg max-w-md">
          Ben10 Mart is exclusively for verified Bennett University students. Please log in to discover listings from your campus community.
        </p>
        <div className="flex gap-4">
          <Link href="/login"><Button size="lg" className="rounded-xl h-14 text-lg font-bold px-10 shadow-md hover:-translate-y-1 transition-all">Log In</Button></Link>
          <Link href="/register"><Button variant="outline" size="lg" className="rounded-xl h-14 text-lg font-bold px-10">Register</Button></Link>
        </div>
      </div>
    )
  }

  if (authed === null) {
    return <div className="container mx-auto p-8"><div className="h-40 bg-muted animate-pulse rounded-xl"></div></div>
  }

  return (
    <div className="container mx-auto py-8 px-4 flex flex-col md:flex-row gap-6">
      {/* Mobile Filter Toggle */}
      <div className="md:hidden flex gap-2">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button variant="outline" size="icon" onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      </div>

      {/* Sidebar Filters */}
      <aside className={`w-full md:w-64 shrink-0 space-y-6 ${showFilters ? 'block' : 'hidden md:block'}`}>
        <div className="hidden md:block relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search listings..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="space-y-4 bg-muted/40 p-4 rounded-xl border border-border/50">
          <h3 className="font-semibold font-heading text-sm uppercase tracking-wider text-muted-foreground">Sort By</h3>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price_low">Price: Low to High</SelectItem>
              <SelectItem value="price_high">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold font-heading text-sm uppercase tracking-wider text-muted-foreground">Categories</h3>
          <div className="space-y-3">
            {CATEGORIES.map(cat => (
              <div key={cat} className="flex items-center space-x-2">
                <Checkbox id={`cat-${cat}`} checked={categories.includes(cat)} onCheckedChange={() => toggleCategory(cat)} />
                <Label htmlFor={`cat-${cat}`} className="text-sm font-medium leading-none cursor-pointer">{cat}</Label>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold font-heading text-sm uppercase tracking-wider text-muted-foreground">Condition</h3>
          <div className="space-y-3">
            {CONDITIONS.map(cond => (
              <div key={cond} className="flex items-center space-x-2">
                <Checkbox id={`cond-${cond}`} checked={conditions.includes(cond)} onCheckedChange={() => toggleCondition(cond)} />
                <Label htmlFor={`cond-${cond}`} className="text-sm font-medium leading-none cursor-pointer">{cond}</Label>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center space-x-2 border p-3 rounded-lg border-primary/20 bg-primary/5">
            <Checkbox id="free-only" checked={isFree} onCheckedChange={(c) => setIsFree(c === true)} />
            <Label htmlFor="free-only" className="font-semibold cursor-pointer text-primary">Show Free Items Only</Label>
          </div>
        </div>
      </aside>

      {/* Main Content Grid */}
      <main className="flex-1 space-y-6">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1,2,3,4,5,6,7,8].map(n => (
              <div key={n} className="h-[300px] bg-muted animate-pulse rounded-xl"></div>
            ))}
          </div>
        ) : listings.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {listings.slice(0, 8).map(listing => (
                <ListingCard key={listing.id} {...listing} createdAt={listing.created_at} />
              ))}
            </div>
            
            <AdUnit slot="BROWSE" format="horizontal" />
            
            {listings.length > 8 && (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
               {listings.slice(8).map(listing => (
                 <ListingCard key={listing.id} {...listing} createdAt={listing.created_at} />
               ))}
             </div>
            )}
          </>
        ) : (
           <div className="text-center py-20 bg-card rounded-xl border border-border flex flex-col items-center justify-center">
             <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
                <Search className="w-10 h-10 text-muted-foreground/50" />
             </div>
             <h2 className="text-xl font-heading font-semibold text-foreground mb-2">No listings found</h2>
             <p className="text-muted-foreground/70 mb-6">We couldn't find anything matching your filters.</p>
             <Button variant="outline" onClick={() => { setSearch(''); setCategories([]); setConditions([]); setIsFree(false) }}>Clear All Filters</Button>
           </div>
        )}
      </main>
    </div>
  )
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-8"><div className="h-40 bg-muted animate-pulse rounded-xl"></div></div>}>
      <BrowseContent />
    </Suspense>
  )
}
