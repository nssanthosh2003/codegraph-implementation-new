import { useEffect, useRef, useState, useCallback } from "react";
import * as styles from "./PassengerDropdown.css";
import CloseIcon from "@mui/icons-material/Close";
import { DropdownIcon } from "@nevioservicecenter/design-system";
import * as T from "./PassengerDropdown.types";
export function PassengerDropdown({
  label,
  value: selectedValues,
  options,
  placeholder,
  onChange,
  size = "medium",
  disabled = false,
  error,
  maxSelections,
  minSelections = 1,
  testId,
}: T.PassengerDropdownProps) {
  const errorMessage = Array.isArray(error)
    ? error.find((e) => e.condition)?.message
    : error;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const ignoreNextOutsideClick = useRef(false);
  const allPassengers = "All passengers";
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ignoreNextOutsideClick.current) {
        ignoreNextOutsideClick.current = false;
        return;
      }
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard navigation - ONLY when dropdown is open
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Early return if dropdown is closed - no keyboard navigation
      if (!isOpen) {
        return; // Let default behavior handle focus, etc.
      }

      // Only handle navigation when dropdown is open
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          // Move to next option (wrap to first if at end)
          setHighlightedIndex((prev) =>
            prev < options.length - 1 ? prev + 1 : 0,
          );
          break;

        case "ArrowUp":
          e.preventDefault();
          // Move to previous option (wrap to last if at beginning)
          setHighlightedIndex((prev) =>
            prev > 0 ? prev - 1 : options.length - 1,
          );
          break;

        case "Enter":
          e.preventDefault();
          if (highlightedIndex >= 0 && highlightedIndex < options.length) {
            // Select/deselect the highlighted option
            const selectedOption = options[highlightedIndex];
            const isSelected = selectedValues.some(
              (v) => v.id === selectedOption.id,
            );
            const isDisabled =
              !isSelected &&
              maxSelections != null &&
              selectedValues.length >= maxSelections;
            const wouldViolateMin =
              isSelected && selectedValues.length <= minSelections;

            if (!isDisabled && !wouldViolateMin) {
              const newValues = isSelected
                ? selectedValues.filter((v) => v.id !== selectedOption.id)
                : [...selectedValues, selectedOption];
              onChange(newValues);
            }
          }
          break;

        case "Tab":
          // Close dropdown and allow natural tab behavior
          setIsOpen(false);
          setHighlightedIndex(-1);
          // Don't prevent default - let Tab work naturally
          break;

        case "Escape":
          e.preventDefault();
          // Close dropdown and return focus to input
          setIsOpen(false);
          setHighlightedIndex(-1);
          inputRef.current?.focus();
          break;

        default:
          // Ignore all other keys when dropdown is open
          break;
      }
    },
    [
      isOpen,
      highlightedIndex,
      options.length,
      selectedValues,
      maxSelections,
      minSelections,
      onChange,
    ],
  );

  let selectedDisplayOptions;
  if (selectedValues.length === 1) {
    selectedDisplayOptions = [
      `${selectedValues[0].firstName} ${selectedValues[0].lastName}`,
    ];
  } else if (selectedValues.length === options.length) {
    selectedDisplayOptions = [allPassengers];
  } else {
    let paxTypeCount: Record<string, number> = {};
    selectedValues.map((val) => {
      paxTypeCount[val.type] = paxTypeCount[val.type]
        ? paxTypeCount[val.type] + 1
        : 1;
    });
    selectedDisplayOptions = Object.entries(paxTypeCount).map(
      ([type, count]) => count + " " + type,
    );
  }
  return (
    <div className={styles.container({ size })} ref={dropdownRef}>
      <label className={styles.label}>{label}</label>
      <div style={{ width: "100%" }}>
        <div
          ref={inputRef}
          className={`${styles.input} ${errorMessage ? styles.inputError : ""} ${disabled ? styles.inputDisabled : ""}`}
          onFocus={() => {
            if (!disabled && !isOpen) setIsOpen(true);
          }}
          onMouseDown={(e) => {
            if (disabled) return;
            e.preventDefault();
            e.stopPropagation();
            ignoreNextOutsideClick.current = true;
            setIsOpen(!isOpen);
            if (!isOpen) setHighlightedIndex(0); // Start with first option highlighted
          }}
          onKeyDown={handleKeyDown}
          tabIndex={disabled ? -1 : 0}
          data-testid={testId}
        >
          <div className={styles.selectedContainer}>
            {selectedDisplayOptions.length > 0 ? (
              selectedDisplayOptions.map((val) => {
                const isLastSelection = selectedValues.length === minSelections;
                return (
                  <span key={val} className={styles.selectedOptions}>
                    {val}
                    <CloseIcon
                      fontSize="inherit"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isLastSelection) return;
                        if (selectedValues.length == 1) {
                          onChange(
                            selectedValues.filter(
                              (e) => val !== `${e.firstName} ${e.lastName}`,
                            ),
                          );
                        } else if (selectedValues.length == options.length) {
                          onChange([]);
                        } else {
                          let type = val.split(" ")[1];
                          onChange(
                            selectedValues.filter((e) => e.type !== type),
                          );
                        }
                      }}
                      style={{
                        cursor: isLastSelection ? "not-allowed" : "pointer",
                      }}
                    />
                  </span>
                );
              })
            ) : (
              <span>{placeholder}</span>
            )}
          </div>
          <div>
            <DropdownIcon isOpen={isOpen} />
          </div>
        </div>
        {isOpen && (
          <div className={styles.dropdown}>
            {options.map((pax, index: number) => {
              const isSelected = selectedValues.some((v) => v.id === pax.id);
              const isDisabled =
                !isSelected &&
                maxSelections != null &&
                selectedValues.length >= maxSelections;
              const wouldViolateMin =
                isSelected && selectedValues.length <= minSelections;
              const isHighlighted = index === highlightedIndex;

              return (
                <div
                  key={pax.id}
                  className={`${styles.checkboxOption} ${isHighlighted ? styles.highlighted : ""}`}
                  style={{
                    opacity: isDisabled ? 0.5 : 1,
                    cursor:
                      isDisabled ? "not-allowed" : "pointer",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isDisabled || wouldViolateMin) return;
                    const newValues = isSelected
                      ? selectedValues.filter((v) => v.id !== pax.id)
                      : [...selectedValues, pax];
                    onChange(newValues);
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseLeave={() => {
                    // Optional: maintain highlight for keyboard users
                    // setHighlightedIndex(-1);
                  }}
                >
                  <div className={styles.checkBoxContainer}>
                    <input
                      type="checkbox"
                      className={styles.checkboxInput}
                      checked={isSelected}
                      disabled={isDisabled}
                      readOnly
                    />
                    <span>{`${pax.firstName} ${pax.lastName}`}</span>
                  </div>
                  <span className={styles.codeContainer}>
                    {pax.type} {pax.typeIndex}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {errorMessage && (
          <div className={styles.inputErrorText}>{errorMessage}</div>
        )}
      </div>
    </div>
  );
}
