"use client"
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email.endsWith('@bennett.edu.in')) {
      toast.error('Only @bennett.edu.in emails are allowed')
      return
    }
    
    setLoading(true)
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone }
      }
    })

    if (error) {
      setLoading(false)
      toast.error(error.message)
      return
    }

    if (data?.user) {
      const { error: insertError } = await supabase.from('users').insert({
        id: data.user.id,
        email: data.user.email || email,
        full_name: fullName,
        phone: phone
      })
      if (insertError && insertError.code !== '23505') {
        console.error('Failed creating profile:', insertError)
      }
      setLoading(false)
      toast.success('Registration successful!')
      router.push('/dashboard')
    }
  }

  return (
    <div className="flex bg-background min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md bg-card p-8 rounded-xl shadow-sm border border-border">
        <h1 className="text-2xl font-heading font-bold text-primary mb-2 text-center">Join Ben10 Mart</h1>
        <p className="text-muted-foreground text-center mb-6">Create your anonymous marketplace account</p>
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" required placeholder="John Doe" value={fullName} onChange={e => setFullName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Bennett Email</Label>
            <Input id="email" type="email" required placeholder="e21cseu0000@bennett.edu.in" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number (10 digits)</Label>
            <Input id="phone" type="tel" pattern="[0-9]{10}" required placeholder="9876543210" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required placeholder="Create a strong password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <Button type="submit" className="w-full h-12 text-base font-bold" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </Button>
        </form>
        <div className="mt-4 text-center text-sm flex justify-between px-1">
          <span className="text-muted-foreground">Already have an account?</span>
          <Link href="/login" className="text-primary hover:underline font-bold">Login</Link>
        </div>
      </div>
    </div>
  )
}
