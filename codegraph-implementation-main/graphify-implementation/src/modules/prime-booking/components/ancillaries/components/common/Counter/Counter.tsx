import * as React from "react";
import { CounterProps } from "./Counter.types";
import * as styles from "./Counter.css";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";

export const Counter: React.FC<CounterProps> = ({
  value,
  lowerLimit,
  upperLimit,
  size = "md",
  onChange,
  dataTestId,
}) => {
  const decrement = () => {
    if (value > lowerLimit) {
      onChange(value - 1);
    }
  };

  const increment = () => {
    if (value < upperLimit) {
      onChange(value + 1);
    }
  };

  const isMin = value <= lowerLimit;
  const isMax = value >= upperLimit;

  return (
    <div className={styles.container({ size })} data-test-id={dataTestId}>
      <button
        className={styles.button}
        onClick={decrement}
        disabled={isMin}
        aria-label="decrement"
      >
        <RemoveIcon fontSize="inherit" className="icons" />
      </button>

      <span className={styles.valueText}>{value}</span>

      <button
        className={styles.button}
        onClick={increment}
        disabled={isMax}
        aria-label="increment"
      >
        <AddIcon fontSize="inherit" className="icons" />
      </button>
    </div>
  );
};
