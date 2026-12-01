import { BoundSegment } from "../../../models/service-catalogue.model";

export type BoundSegmentDropdownProps = {
  level: string;
  label: string;
  value: Array<BoundSegment>;
  options: Array<BoundSegment>;
  serviceAvailabilityArray: boolean[];
  placeholder?: string;
  onChange: (value: Array<BoundSegment>) => void;
  size?: "small" | "medium" | "large";
  required?: boolean;
  disabled?: boolean;
  error?: string | { condition: boolean; message: string }[];
  maxSelections?: number;
  minSelections?: number;
  testId?: string;
};
