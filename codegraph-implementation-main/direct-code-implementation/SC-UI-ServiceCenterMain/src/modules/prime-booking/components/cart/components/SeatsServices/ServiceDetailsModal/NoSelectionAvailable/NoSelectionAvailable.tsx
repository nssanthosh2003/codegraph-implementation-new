import * as styles from './NoSelectionAvailable.css'

interface NoSelectionProps{
    type: string
    airlineName?: string
}

export default function NoSelectionAvailable(props: NoSelectionProps){
    return (
        <div className={styles.container}>
            <span className={styles.boldText}>{props.type} selection is not available in this flight</span>
            <span className={styles.text}>This flight is operated by {props.airlineName}</span>
        </div>
    )
}