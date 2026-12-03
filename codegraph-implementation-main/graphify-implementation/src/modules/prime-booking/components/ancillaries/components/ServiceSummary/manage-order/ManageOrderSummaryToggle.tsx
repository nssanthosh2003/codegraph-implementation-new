import * as styles from "../Components/ServiceSummary.css";
import type { ManageOrderSummaryView } from "./manageOrderSummaryRows";

const VIEW_OPTIONS: { view: ManageOrderSummaryView; label: string }[] = [
  { view: "all", label: "All Services" },
  { view: "pending", label: "Pending Services" },
  { view: "purchased", label: "Purchased Services" },
];

interface ManageOrderSummaryToggleProps {
  view: ManageOrderSummaryView;
  onChange: (view: ManageOrderSummaryView) => void;
}

export default function ManageOrderSummaryToggle({
  view,
  onChange,
}: ManageOrderSummaryToggleProps) {
  return (
    <div className={styles.manageOrderToggleRow}>
      {VIEW_OPTIONS.map((option) => (
        <button
          key={option.view}
          type="button"
          className={`${styles.manageOrderToggleButton} ${view === option.view ? styles.manageOrderToggleButtonActive : ""}`}
          onClick={() => onChange(option.view)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
