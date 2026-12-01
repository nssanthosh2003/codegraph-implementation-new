export type CounterSize = "sm" | "md" | "lg";

export interface CounterProps {
  value: number;
  lowerLimit: number;
  upperLimit: number;
  size?: CounterSize;
  onChange: (value: number) => void;
  dataTestId?: string;
}
