import { useI18n } from '@/common/contexts/i18n-context'
import { LoadingSpinner } from '@/common/components/ui/loading-spinner'

interface FlightResultsLoadingProps {
  className?: string
}

export function FlightResultsLoading({ className }: FlightResultsLoadingProps) {
  const { getHomeLabel } = useI18n()
  
  return (
    <div className={`flex flex-col items-center justify-center py-16 space-y-4 ${className || ''}`}>
      <LoadingSpinner 
        size="lg" 
        text={getHomeLabel("searching", "Searching flights...")} 
      />
    </div>
  )
}

export default FlightResultsLoading
