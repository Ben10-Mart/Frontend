"use client"
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { ArrowLeft, Send, CheckCircle2, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'

export default function ChatPage({ params }: { params: { id: string } }) {
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [user, setUser] = useState<any>(null)
  const [room, setRoom] = useState<any>(null)
  const [listing, setListing] = useState<any>(null)
  
  const bottomRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) router.push('/login')
      else setUser(data.user)
    })
  }, [router, supabase])

  useEffect(() => {
    if (!user) return

    const loadData = async () => {
      // 1. Get Room (Listing ID + User ID)
      const { data: rooms } = await supabase
        .from('chat_rooms')
        .select('*')
        .eq('listing_id', params.id)
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)

      if (!rooms || rooms.length === 0) {
        toast.error('Chat room not found')
        router.push(`/listing/${params.id}`)
        return
      }

      const activeRoom = rooms[0]
      setRoom(activeRoom)

      // 2. Get Listing info
      const { data: listingData } = await supabase
        .from('listings')
        .select('title, price, images')
        .eq('id', params.id)
        .single()
      setListing(listingData)

      // 3. Get existing messages
      const { data: existingMsgs } = await supabase
        .from('messages')
        .select('*')
        .eq('room_id', activeRoom.id)
        .order('created_at', { ascending: true })
        
      if (existingMsgs) setMessages(existingMsgs)
    }

    loadData()
  }, [user, params.id, supabase, router])

  useEffect(() => {
    if (!room) return

    // 4. Subscribe to new messages
    const channel = supabase
      .channel(`room_${room.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${room.id}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [room, supabase])

  useEffect(() => {
    // Scroll to bottom
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !room) return

    const { error } = await supabase
      .from('messages')
      .insert({
        room_id: room.id,
        sender_id: user.id,
        content: newMessage.trim()
      })

    if (error) toast.error('Failed to send message')
    else setNewMessage('')
  }

  const markDealDone = async () => {
    if (!room) return
    const { error } = await supabase
      .from('chat_rooms')
      .update({ status: 'deal_done' })
      .eq('id', room.id)
      
    if (!error) {
      setRoom({ ...room, status: 'deal_done' })
      toast.success('Deal marked as done! Please rate the other user.')
    }
  }

  if (!user || !room || !listing) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading secure chat...</div>

  const isSeller = user.id === room.seller_id
  const otherParty = isSeller ? 'Buyer' : 'Seller'

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl h-[calc(100vh-80px)] md:h-[calc(100vh-64px)] flex flex-col md:flex-row gap-6">
      
      {/* Left Panel: Listing info */}
      <div className="hidden md:flex flex-col w-1/3 space-y-4">
        <Link href={`/listing/${params.id}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Listing
        </Link>
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
          <div className="aspect-video bg-muted relative">
             {listing.images && listing.images.length > 0 && (
               <img src={listing.images[0]} className="object-cover w-full h-full" alt="Item" />
             )}
          </div>
          <div className="p-4 space-y-1">
            <h2 className="font-heading font-bold text-lg line-clamp-1">{listing.title}</h2>
            <p className="text-xl font-black text-primary">₹{listing.price}</p>
          </div>
        </div>

        <div className="bg-secondary/20 p-4 rounded-xl space-y-2 text-sm">
          <h3 className="font-semibold flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-warning"/> Stay Safe</h3>
          <p className="text-muted-foreground leading-relaxed">Never share your real name, phone number or social media handles. Meet during daytime at crowded campus spots like the student center or library.</p>
        </div>
      </div>

      {/* Right Panel: Chat Thread */}
      <div className="flex-1 bg-card rounded-2xl border border-border shadow-sm flex flex-col h-[80vh] md:h-full overflow-hidden">
        {/* Chat Header */}
        <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-muted/20">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">
               {otherParty[0]}
             </div>
             <div>
               <h2 className="font-bold text-foreground">Anonymous {otherParty}</h2>
               <p className="text-xs text-muted-foreground">{room.status === 'deal_done' ? 'Deal Done' : 'Online'}</p>
             </div>
          </div>
          {room.status === 'open' && (
            <Button onClick={markDealDone} variant="outline" size="sm" className="hidden sm:flex border-success text-success hover:bg-success hover:text-white transition-colors">
              <CheckCircle2 className="w-4 h-4 mr-2"/> Mark Deal Done
            </Button>
          )}
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/5">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2">
              <p className="font-medium text-foreground">Secure connection established.</p>
              <p className="text-sm">Say hi to the {otherParty.toLowerCase()}!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_id === user.id
              return (
                <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${isMine ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted text-foreground border border-border rounded-tl-sm'}`}>
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1 px-1">
                    {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                  </span>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-background border-t border-border">
          {room.status === 'deal_done' ? (
            <div className="text-center p-3 text-success font-medium flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5"/> Deal closed! Chat is now read-only.
            </div>
          ) : (
            <form onSubmit={sendMessage} className="flex gap-2">
              <Input 
                value={newMessage} 
                onChange={e => setNewMessage(e.target.value)} 
                placeholder="Type your message..." 
                className="flex-1 h-12 bg-muted/50 border-none focus-visible:ring-1 focus-visible:ring-primary !text-base shadow-none"
              />
              <Button type="submit" size="icon" className="h-12 w-12 rounded-xl" disabled={!newMessage.trim()}>
                <Send className="w-5 h-5" />
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
