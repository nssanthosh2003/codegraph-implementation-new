import { useI18n } from '@/common/contexts/i18n-context'
import { LoadingSpinner } from '@/common/components/ui/loading-spinner'
import * as styles from './ServicesLoading.css';


export function ServicesLoading() {
  const { getHomeLabel } = useI18n();

  return (
    <div className={styles.loadingContainer}>
      <LoadingSpinner 
        size="lg" 
        text={getHomeLabel("loading_services", "Loading Services...")} 
      />
    </div>
  )
}

export default ServicesLoading;