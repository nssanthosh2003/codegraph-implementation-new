import * as styles from "./PassengerCheckboxDropdown/PassengerDropdown.css";
interface LabelProps{
    label:string
}
export default function Label({label}:LabelProps){

    return <label className={styles.label}>
        {label}
    </label>
}