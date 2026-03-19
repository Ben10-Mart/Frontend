import Link from 'next/link'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ImageIcon } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface ListingCardProps {
  id: string
  title: string
  price: number
  condition: string
  category: string
  images: string[]
  createdAt: string
  status?: string
}

export function ListingCard({ id, title, price, condition, category, images, createdAt, status }: ListingCardProps) {
  const isFree = price === 0
  
  const getConditionColor = (cond: string) => {
    switch (cond) {
      case 'New': return 'bg-green-500 hover:bg-green-600 text-white'
      case 'Like New': return 'bg-teal-500 hover:bg-teal-600 text-white'
      case 'Good': return 'bg-amber-500 hover:bg-amber-600 text-white'
      default: return 'bg-gray-500 hover:bg-gray-600 text-white'
    }
  }

  return (
    <Link href={`/listing/${id}`}>
      <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col group border-border">
        <div className="relative aspect-square bg-muted flex items-center justify-center overflow-hidden">
          {images && images.length > 0 ? (
            <img src={images[0]} alt={title} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
          )}
          {status === 'sold' && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center backdrop-blur-sm">
              <span className="text-xl font-bold uppercase tracking-widest text-foreground">Sold</span>
            </div>
          )}
        </div>
        <CardContent className="p-4 flex-grow space-y-2">
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-semibold line-clamp-1 flex-grow text-foreground text-sm" title={title}>{title}</h3>
            {isFree ? (
              <Badge className="bg-green-500 hover:bg-green-600 shrink-0 font-extrabold uppercase py-0 text-[10px]">Free</Badge>
            ) : (
              <span className="font-bold text-primary shrink-0 text-sm">₹{price}</span>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            <Badge variant="outline" className="text-[10px] py-0">{category}</Badge>
            <Badge className={`text-[10px] py-0 ${getConditionColor(condition)}`} variant="secondary">{condition}</Badge>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 text-[10px] text-muted-foreground flex justify-between items-center">
          <span>{formatDistanceToNow(new Date(createdAt), { addSuffix: true })}</span>
        </CardFooter>
      </Card>
    </Link>
  )
}
