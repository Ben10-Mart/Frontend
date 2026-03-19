"use client"
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { UploadCloud, X } from 'lucide-react'

export default function PostLostFound() {
  const [type, setType] = useState('lost')
  const [itemName, setItemName] = useState('')
  const [description, setDescription] = useState('')
  const [locationHint, setLocationHint] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [imagePreview, setImagePreview] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  
  const router = useRouter()
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/login')
      else setUser(data.user)
    })
  }, [router, supabase])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).slice(0, 3 - images.length)
      setImages(prev => [...prev, ...selectedFiles])
      const newPreviews = selectedFiles.map(file => URL.createObjectURL(file))
      setImagePreview(prev => [...prev, ...newPreviews])
    }
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
    setImagePreview(prev => prev.filter((_, i) => i !== index))
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!itemName || !description) return toast.error('Please fill required fields')
    setLoading(true)
    
    try {
      const uploadedUrls: string[] = []
      for (const file of images) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const { error: uploadError } = await supabase.storage.from('listings').upload(`${user.id}/lf/${fileName}`, file)
        if (uploadError) throw uploadError
        const { data } = supabase.storage.from('listings').getPublicUrl(`${user.id}/lf/${fileName}`)
        uploadedUrls.push(data.publicUrl)
      }

      const { error } = await supabase.from('lost_found').insert({
        posted_by: user.id,
        type,
        item_name: itemName,
        description,
        location_hint: locationHint,
        images: uploadedUrls
      })

      if (error) throw error
      toast.success('Post published successfully!')
      router.push('/lost-found')
    } catch (err: any) {
      toast.error(err.message || 'Failed to publish post')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="container mx-auto py-8 px-4 max-w-xl">
      <h1 className="text-4xl font-heading font-black mb-2 text-center text-primary">Report {type === 'lost' ? 'Lost' : 'Found'} Item</h1>
      <p className="text-center text-muted-foreground mb-8">Help keep the campus community connected.</p>
      
      <form onSubmit={handlePublish} className="bg-card p-6 md:p-8 rounded-3xl border border-border flex flex-col shadow-sm space-y-6">
        <div className="flex p-1.5 bg-muted rounded-xl">
          <button type="button" onClick={() => setType('lost')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${type === 'lost' ? 'bg-card shadow-sm text-foreground scale-100' : 'text-muted-foreground hover:text-foreground scale-95'}`}>I Lost Something</button>
          <button type="button" onClick={() => setType('found')} className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${type === 'found' ? 'bg-card shadow-sm text-foreground scale-100' : 'text-muted-foreground hover:text-foreground scale-95'}`}>I Found Something</button>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label className="font-bold">Item Name <span className="text-destructive">*</span></Label>
            <Input required value={itemName} onChange={e => setItemName(e.target.value)} placeholder="e.g. Blue Water Bottle, ID Card" className="h-12" />
          </div>
          
          <div className="space-y-2">
            <Label className="font-bold">Description <span className="text-destructive">*</span></Label>
            <Textarea required value={description} onChange={e => setDescription(e.target.value)} placeholder="Color, brand, identifying marks..." className="resize-none h-32 p-4" />
          </div>

          <div className="space-y-2">
            <Label className="font-bold">Location Hint</Label>
            <Input value={locationHint} onChange={e => setLocationHint(e.target.value)} placeholder="e.g. Near Library Block, Cafeteria" className="h-12" />
          </div>

          <div className="space-y-3">
            <Label className="font-bold flex items-center gap-2">Photos <span className="font-normal text-muted-foreground">({images.length}/3)</span></Label>
            <div className="flex gap-4">
               {imagePreview.map((src, idx) => (
                  <div key={idx} className="relative w-24 h-24 rounded-2xl border border-border/50 overflow-hidden shadow-sm group">
                    <img src={src} className="object-cover w-full h-full" alt="Preview"/>
                    <button type="button" onClick={() => removeImage(idx)} className="absolute top-2 right-2 bg-black/70 p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
                {images.length < 3 && (
                  <label className="flex flex-col items-center justify-center w-24 h-24 rounded-2xl border-2 border-dashed border-primary/20 hover:border-primary cursor-pointer transition-colors bg-primary/5 hover:bg-primary/10">
                    <UploadCloud className="w-6 h-6 text-primary mb-1" />
                    <span className="text-[10px] font-medium text-primary uppercase">Upload</span>
                    <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageUpload} />
                  </label>
                )}
            </div>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full text-lg font-black rounded-xl h-14 mt-4 shadow-md hover:shadow-primary/20 transition-all hover:-translate-y-1" disabled={loading}>
          {loading ? 'Publishing...' : 'Publish Post'}
        </Button>
      </form>
    </div>
  )
}
