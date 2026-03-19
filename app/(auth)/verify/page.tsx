"use client"
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function Verify() {
  const [otp, setOtp] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const storedEmail = localStorage.getItem('auth_email')
    if (storedEmail) setEmail(storedEmail)
    else router.push('/login')
  }, [router])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: 'signup'
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    if (data?.user) {
      // Ensure users table is populated
      const { data: existing } = await supabase.from('users').select('id').eq('id', data.user.id).single()
      if (!existing) {
         const { error: insertError } = await supabase.from('users').insert({
            id: data.user.id,
            email: data.user.email,
            full_name: data.user.user_metadata?.full_name || 'Student',
            phone: data.user.user_metadata?.phone || '0000000000'
         })
         if (insertError && insertError.code !== '23505') { 
           console.error('Failed to create user profile', insertError)
         }
      }
      toast.success('Logged in successfully!')
      localStorage.removeItem('auth_email')
      router.push('/dashboard')
    }
  }

  return (
    <div className="flex bg-background min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md bg-card p-8 rounded-xl shadow-sm border border-border">
        <h1 className="text-2xl font-heading font-bold text-center text-primary mb-2">Verify OTP</h1>
        <p className="text-muted-foreground text-center mb-6">Enter the 6-digit code sent to {email}</p>
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otp">6-Digit OTP</Label>
            <Input id="otp" type="text" maxLength={6} required placeholder="123456" value={otp} onChange={e => setOtp(e.target.value)} className="text-center text-2xl tracking-widest" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify & Login'}
          </Button>
        </form>
      </div>
    </div>
  )
}
