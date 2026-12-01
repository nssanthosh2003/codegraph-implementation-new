import { useI18n } from '@/common/contexts/i18n-context'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

interface seatservicesLoaderProps {
  className?: string
}

export function seatservicesLoader({ className }: seatservicesLoaderProps) {
  const { getHomeLabel } = useI18n()
  
  return (
    <div className={`flex flex-col items-center justify-center py-16 space-y-4 ${className || ''}`}>
      <LoadingSpinner 
        size="lg" 
        text={getHomeLabel("Loading", "Loading Services...")} 
      />
    </div>
  )
}

export default seatservicesLoader
