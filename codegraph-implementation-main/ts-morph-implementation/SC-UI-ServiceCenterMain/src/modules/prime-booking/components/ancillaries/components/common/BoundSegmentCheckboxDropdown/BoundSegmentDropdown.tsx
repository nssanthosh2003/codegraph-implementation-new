import { useEffect, useRef, useState, useCallback } from "react";
import * as styles from "./BoundSegmentDropdown.css";
import CloseIcon from "@mui/icons-material/Close";
import { DropdownIcon } from "@nevioservicecenter/design-system";
import * as T from "./BoundSegmentDropdown.types";
export function BoundSegmentDropdown({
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
  level,
  serviceAvailabilityArray,
}: T.BoundSegmentDropdownProps) {
  const errorMessage = Array.isArray(error)
    ? error.find((e) => e.condition)?.message
    : error;
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const ignoreNextOutsideClick = useRef(false);
  const showLevel = Boolean(level);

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
              (v) =>
                v.boundIndex === selectedOption.boundIndex &&
                v.flightId === selectedOption.flightId,
            );
            const isDisabled =
              !isSelected &&
              maxSelections != null &&
              selectedValues.length >= maxSelections;
            const wouldViolateMin =
              isSelected && selectedValues.length <= minSelections;

            if (!isDisabled && !wouldViolateMin) {
              const newValues = isSelected
                ? selectedValues.filter(
                    (v) =>
                      v.boundIndex === selectedOption.boundIndex &&
                      v.flightId === selectedOption.flightId,
                  )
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
          {showLevel && selectedValues.length > 0 ? (
            selectedValues.length == options.length && options.length > 0 ? (
              <div className={styles.selectedContainer}>
                <span
                  key={`All_BoundSegments`}
                  className={styles.selectedOptions}
                >
                  {`All ${level}s`}
                  <CloseIcon
                    fontSize="inherit"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Only allow clearing all if it doesn't violate minimum
                      if (selectedValues.length > minSelections) {
                        onChange([]);
                      }
                    }}
                    style={{
                      cursor:
                        selectedValues.length <= minSelections
                          ? "not-allowed"
                          : "pointer",
                      opacity: selectedValues.length <= minSelections ? 0.5 : 1,
                    }}
                  />
                </span>
              </div>
            ) : (
              <div className={styles.selectedContainer}>
                {selectedValues.length > 0 ? (
                  selectedValues.map((val) => {
                    const isLastSelection = selectedValues.length === minSelections;
                    return (
                      <span
                        key={`${val.label}${val.boundIndex}`}
                        className={styles.selectedOptions}
                      >
                        {val.label}
                        <CloseIcon
                          fontSize="inherit"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isLastSelection) {
                              onChange(
                                selectedValues.filter((e) =>
                                  level === "Bound"
                                    ? e.boundIndex !== val.boundIndex
                                    : e.flightId !== val.flightId,
                                ),
                              );
                            }
                          }}
                          style={{
                            cursor: isLastSelection ? "not-allowed" : "pointer",
                            opacity: isLastSelection ? 0.5 : 1,
                          }}
                        />
                      </span>
                    );
                  })
                ) : (
                  <span>{placeholder}</span>
                )}
              </div>
            )
          ) : null}
          <div>
            <DropdownIcon isOpen={isOpen} />
          </div>
        </div>
        {isOpen && (
          <div className={styles.dropdown}>
            {options.map((flightObj, index: number) => {
              const isSelected = selectedValues.some(
                (v) =>
                  flightObj.flightId === v.flightId &&
                  flightObj.boundIndex === v.boundIndex,
              );
              const isDisabled =
                !isSelected &&
                maxSelections != null &&
                selectedValues.length >= maxSelections;
              const wouldViolateMin =
                isSelected && selectedValues.length <= minSelections;
              const isHighlighted = index === highlightedIndex;
              const isAvailable = serviceAvailabilityArray[index];
              return (
                <div
                  key={flightObj.label}
                  className={`${styles.checkboxOption} ${isHighlighted ? styles.highlighted : ""}`}
                  style={{
                    opacity: isDisabled || !isAvailable ? 0.5 : 1,
                    cursor:
                      isDisabled || !isAvailable 
                        ? "not-allowed"
                        : "pointer",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isDisabled || !isAvailable || wouldViolateMin) return;
                    const newValues = isSelected
                      ? selectedValues.filter(
                          (v) =>
                            !(
                              v.flightId == flightObj.flightId &&
                              v.boundIndex == flightObj.boundIndex
                            ),
                        )
                      : [...selectedValues, flightObj];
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
                      disabled={isDisabled || !isAvailable}
                      readOnly
                    />
                    <span>{flightObj.label}</span>
                  </div>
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
