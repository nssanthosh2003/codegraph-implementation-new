import { LoadingSpinner } from '@/common/components/ui/loading-spinner'
import * as styles from './ThemeLoader.css'

export function ThemeLoader() {
  return (
    <div className={styles.fullScreenLoader}>
      <LoadingSpinner 
        size="lg" 
        text="Loading theme..."
      />
    </div>
  )
}