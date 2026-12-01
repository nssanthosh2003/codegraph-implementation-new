import { Passenger } from "../../../models/service-catalogue.model";

export type PassengerDropdownProps = {
  className: string;
  label: string;
  value: Array<Passenger>;
  options: Array<Passenger>;
  placeholder?: string;
  onChange: (value: Array<Passenger>) => void;
  size?: "small" | "medium" | "large";
  required?: boolean;
  disabled?: boolean;
  error?: string | { condition: boolean; message: string }[];
  maxSelections?: number;
  minSelections?: number;
  testId?: string;
};
export type PassengerOption = {
  label: string;
  value: string;
  code: string;
  codeIndex: number;
};
