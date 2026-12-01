import { useI18n } from '@/common/contexts/i18n-context'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Button } from '@nevioservicecenter/design-system'

interface ServicesLoadingProps {
  className?: string
  error?: string | null
  onRetry?: () => void
}

export function ServicesLoading({ className, error, onRetry }: ServicesLoadingProps) {
  const { getHomeLabel } = useI18n()
  
  if (error) {
    return (
      <div className={`flex flex-col items-center justify-center py-16 space-y-4 ${className || ''}`}>
        <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{error}</h3>
        <p className="text-gray-600 text-center mb-4">
          Please try again or contact support if the problem persists.
        </p>
        {onRetry && (
          <Button variant="primary" size="medium" onClick={onRetry}>
            Try Again
          </Button>
        )}
      </div>
    )
  }
  
  return (
    <div className={`flex flex-col items-center justify-center py-16 space-y-4 ${className || ''}`}>
      <LoadingSpinner 
        size="lg" 
        text={getHomeLabel("loading_services", "Loading Services...")} 
      />
    </div>
  )
}

export default ServicesLoading