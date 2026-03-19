"use client"
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Checkbox } from '@/components/ui/checkbox'
import { UploadCloud, X } from 'lucide-react'

const CATEGORIES = [
  'Clothes', 'Shoes', 'Electronics', 'Dry Fruits', 'Gym', 'Daily Use', 'Food', 'Others'
]

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair']

export default function SellPage() {
  const [step, setStep] = useState(1)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [condition, setCondition] = useState('')
  const [price, setPrice] = useState('')
  const [isFree, setIsFree] = useState(false)
  const [description, setDescription] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [imagePreview, setImagePreview] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) router.push('/login')
      else setUserId(data.user.id)
    })
  }, [router, supabase])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).slice(0, 5 - images.length)
      if (images.length + selectedFiles.length > 5) {
        toast.error('You can upload a maximum of 5 images.')
      }
      setImages(prev => [...prev, ...selectedFiles])
      
      const newPreviews = selectedFiles.map(file => URL.createObjectURL(file))
      setImagePreview(prev => [...prev, ...newPreviews])
    }
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
    setImagePreview(prev => prev.filter((_, i) => i !== index))
  }

  const handlePublish = async () => {
    if (!title || !category || !condition || (!price && !isFree)) {
      toast.error('Please fill all basic details')
      return setStep(1)
    }
    if (!description) {
      toast.error('Description is required')
      return setStep(2)
    }

    setLoading(true)
    
    try {
      const uploadedUrls: string[] = []
      const timestamp = Date.now()
      for (let i = 0; i < images.length; i++) {
        const file = images[i]
        const fileExt = file.name.split('.').pop()
        const safeName = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 30)
        const fileName = `${safeName}-${timestamp}-${i + 1}.${fileExt}`
        const filePath = `${userId}/${fileName}`
        
        const { error: uploadError } = await supabase.storage
          .from('listings')
          .upload(filePath, file)
          
        if (uploadError) throw uploadError
        
        const { data } = supabase.storage.from('listings').getPublicUrl(filePath)
        uploadedUrls.push(data.publicUrl)
      }

      const { data: listingData, error: dbError } = await supabase
        .from('listings')
        .insert({
          seller_id: userId,
          title,
          category,
          condition,
          price: isFree ? 0 : parseFloat(price),
          description,
          images: uploadedUrls
        })
        .select()
        .single()

      if (dbError) throw dbError

      toast.success('Listing published successfully!')
      router.push(`/listing/${listingData.id}`)
      
    } catch (err: any) {
      console.error(err)
      toast.error('Failed to publish listing.')
    } finally {
      setLoading(false)
    }
  }

  if (!userId) return null

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-heading font-black text-primary">Sell an Item</h1>
        <p className="text-muted-foreground mt-2">Cash in your old college essentials</p>
        <div className="flex justify-center gap-4 mt-6 text-sm font-bold text-muted-foreground">
          <div className={step >= 1 ? 'text-primary' : ''}>1. Basic Info</div>
          <div className="opacity-50">&gt;</div>
          <div className={step >= 2 ? 'text-primary' : ''}>2. Description</div>
          <div className="opacity-50">&gt;</div>
          <div className={step >= 3 ? 'text-primary' : ''}>3. Images</div>
        </div>
      </div>

      <div className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border border-border">
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Listing Title</Label>
              <Input placeholder="What are you selling?" value={title} onChange={e => setTitle(e.target.value)} className="h-12" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-12"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger className="h-12"><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {CONDITIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 pb-4">
              <Label>Price (₹)</Label>
              <Input type="number" min="0" placeholder="0" value={price} onChange={e => setPrice(e.target.value)} disabled={isFree} className="h-12 text-lg font-bold" />
              <div className="flex items-center space-x-2 pt-3">
                <Checkbox id="free" checked={isFree} onCheckedChange={(c) => { setIsFree(c === true); setPrice(''); }} />
                <Label htmlFor="free" className="font-semibold cursor-pointer">Give away for free</Label>
              </div>
            </div>
            
            <Button size="lg" className="w-full text-lg font-bold rounded-xl h-14" onClick={() => setStep(2)}>Continue to Description</Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Description <span className="text-muted-foreground text-sm font-normal">(Max 1000 char)</span></Label>
              <Textarea 
                placeholder="Describe the item, any damages, how old it is, reason for selling..." 
                className="h-48 resize-none p-4" 
                maxLength={1000}
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" size="lg" className="w-1/3 rounded-xl h-14" onClick={() => setStep(1)}>Back</Button>
              <Button size="lg" className="w-2/3 text-lg font-bold rounded-xl h-14" onClick={() => setStep(3)}>Continue to Images</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            
            <div className="space-y-4">
              <Label className="text-lg">Photos ({images.length}/5)</Label>
              <div className="grid grid-cols-3 gap-4">
                {imagePreview.map((src, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl border border-border/50 overflow-hidden shadow-sm group">
                    <img src={src} className="object-cover w-full h-full" alt="Preview"/>
                    <button onClick={() => removeImage(idx)} className="absolute top-2 right-2 bg-black/70 p-1.5 rounded-full text-white hover:bg-black hover:scale-110 transition-all opacity-0 group-hover:opacity-100">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                
                {images.length < 5 && (
                  <label className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-primary/20 hover:border-primary cursor-pointer transition-colors bg-primary/5 hover:bg-primary/10">
                    <UploadCloud className="w-8 h-8 text-primary mb-2" />
                    <span className="text-xs font-medium text-primary">Upload Photo</span>
                    <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} />
                  </label>
                )}
              </div>
            </div>

            <div className="flex gap-4 pt-6">
               <Button variant="outline" size="lg" className="w-1/3 rounded-xl h-14" disabled={loading} onClick={() => setStep(2)}>Back</Button>
               <Button size="lg" className="w-2/3 text-lg font-black rounded-xl h-14 shadow-md hover:shadow-primary/20 transition-all" onClick={handlePublish} disabled={loading}>{loading ? 'Publishing...' : 'Publish Listing'}</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
