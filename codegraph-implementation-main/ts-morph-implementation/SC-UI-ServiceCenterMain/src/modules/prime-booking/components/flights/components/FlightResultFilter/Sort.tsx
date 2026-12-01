import React from "react";
import { FilterDropdown, Icon } from "@nevioservicecenter/design-system";
import { ComponentVisibilityWrapper } from "../../../visibility-wrapper/ComponentVisibilityWrapper";
import UI_KEY_Translation from "@/ui-key-translation.json";
import { useCurrentFeatureUIID } from "@/common/utils/featureUtils";


import {
  SortField,
  SortDirection,
  SortState,
  SORT_OPTIONS,
  toggleSortDirection,
} from "../../../../../../modules/prime-booking/components/flights/utils/sortUtils";

interface SortProps {
  sortState: SortState;
  onChange: (state: SortState) => void;
  disabled?: boolean;
}

export function Sort({ sortState, onChange, disabled }: SortProps) {
  
const currentFeatureUIID = useCurrentFeatureUIID();
  const options = SORT_OPTIONS.map((opt) => ({
    label:
      opt.value === sortState.field && opt.value !== "bestmatch"
        ? `${opt.label} ${sortState.direction === "asc" ? "↑" : "↓"}`
        : opt.label,
    value: opt.value,
  }));

  const handleSortChange = (value: string) => {
    const field = value as SortField;
    if (field === sortState.field && field !== "bestmatch") {
      onChange({ field, direction: toggleSortDirection(sortState.direction) });
    } else {
      onChange({ field, direction: "asc" });
    }
  };

  // const handleDirectionToggle = () => {
  //   if (sortState.field === "bestmatch") return;
  //   onChange({
  //     ...sortState,
  //     direction: toggleSortDirection(sortState.direction),
  //   });
  // };

  return (
    <>
    <ComponentVisibilityWrapper
                type="component"
                featureUI_ID={currentFeatureUIID}
                componentUI_ID={UI_KEY_Translation.components["bestMatchFilter"]}
                defaultVisible={true}
                defaultEnable={true}
    >
      <FilterDropdown
        label="Sort"
        autoWidth
        size="small"
        sortVariant={true}
        multiple={false}
        onChange={handleSortChange}
        options={options}
        value={sortState.field || "bestmatch"}
        disabled={disabled}
      />
      {/* <span
        onClick={handleDirectionToggle}
        style={{ cursor: sortState.field === 'bestmatch' ? 'default' : 'pointer', opacity: sortState.field === 'bestmatch' ? 0.4 : 1 }}
        title={sortState.field !== 'bestmatch' ? `Sort ${sortState.direction === 'asc' ? 'descending' : 'ascending'}` : undefined}
      >
        <Icon variant="sort" />
      </span> */}
    </ComponentVisibilityWrapper>
    </>
  );
}
