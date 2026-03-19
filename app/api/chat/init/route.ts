import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const supabase = await createClient()
  const formData = await req.formData()
  const listing_id = formData.get('listing_id') as string
  const seller_id = formData.get('seller_id') as string

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', req.url))

  // Prevent seller from buying own item
  if (user.id === seller_id) {
    return NextResponse.redirect(new URL(`/listing/${listing_id}`, req.url))
  }

  // Check if room already exists
  const { data: existingRoom } = await supabase
    .from('chat_rooms')
    .select('id')
    .eq('listing_id', listing_id)
    .eq('buyer_id', user.id)
    .single()

  if (existingRoom) {
     return NextResponse.redirect(new URL(`/listing/${listing_id}/chat`, req.url))
  }

  // Create new room
  const { data: newRoom, error: createError } = await supabase
    .from('chat_rooms')
    .insert({
      listing_id,
      buyer_id: user.id,
      seller_id
    })
    .select()
    .single()

  if (createError || !newRoom) {
     return NextResponse.redirect(new URL(`/listing/${listing_id}?error=create_failed`, req.url))
  }

  // Create notification for seller
  await supabase.from('notifications').insert({
     user_id: seller_id,
     type: 'CHAT_REQUEST',
     message: 'Someone is interested in your item! Tap to chat.',
     link: `/listing/${listing_id}/chat`
  })

  return NextResponse.redirect(new URL(`/listing/${listing_id}/chat`, req.url))
}
