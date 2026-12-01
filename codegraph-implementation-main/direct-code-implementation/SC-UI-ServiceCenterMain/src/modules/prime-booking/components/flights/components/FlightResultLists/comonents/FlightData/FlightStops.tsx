import React, { useState } from "react";
import * as styles from "./FlightStops.css";
import { Icon, Tooltip } from "@nevioservicecenter/design-system";
import FlightDetailsContent from "../FlightTooltip/FlightDetailsContent";
import { FLIGHTS_TEST_IDS } from "../../../../utils/data-testids";

interface FlightStopsProps {
  stoppingStations: string[];
  stops: number;
  flightOption: any;
  flightIndex: number;
  activeTooltip?: {
    type: "price" | "flight";
    flightIndex: number;
    columnIndex?: number;
  } | null;
  onTooltipChange?: (
    tooltip: {
      type: "price" | "flight";
      flightIndex: number;
      columnIndex?: number;
    } | null,
  ) => void;
}

export function FlightStops({
  stoppingStations,
  stops,
  flightOption,
  flightIndex,
  activeTooltip,
  onTooltipChange,
}: FlightStopsProps) {
  const isTooltipActive =
    activeTooltip?.type === "flight" &&
    activeTooltip?.flightIndex === flightIndex;

  const handleTooltipToggle = () => {
    if (isTooltipActive) {
      onTooltipChange?.(null);
    } else {
      onTooltipChange?.({ type: "flight", flightIndex });
    }
  };

  // Calculate dot positions based on actual stops count (not endpoints)
  const getDotPositions = (stopCount: number): string[] => {
    if (stopCount === 0) return [];
    if (stopCount === 1) return ["50%"];

    const positions: string[] = [];
    // Create equal segments: for n stops, we have n+1 segments
    // Dots go at the boundaries between segments (excluding start/end)
    for (let i = 1; i <= stopCount; i++) {
      const position = i * (100 / (stopCount + 1));
      positions.push(`${position}%`);
    }
    return positions;
  };

  const dotPositions = getDotPositions(stops);

  const handleIconClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    handleTooltipToggle();
  };

  return (
    <div className={styles.container} data-testid={FLIGHTS_TEST_IDS.flightStops.container(flightIndex)}>
      {/* First div: Formatted Duration */}
      <div className={styles.duration}>
        {flightOption?.formattedDuration || ""}
      </div>

      {/* Second div: Custom Blue Line with Dots */}
      <div className={styles.lineContainer}>
        {/* Render dots based on stops count */}
        {dotPositions.map((position, index) => (
          <div key={index} className={styles.dot} style={{ left: position }} />
        ))}
      </div>

      {/* Third div: Stopping Stations with Tooltip */}
      <div className={styles.stopsContainer}>
        <span className={styles.stopsText} data-testid={stops === 0 ? FLIGHTS_TEST_IDS.flightStops.nonStopLabel(flightIndex) : FLIGHTS_TEST_IDS.flightStops.stopCount(flightIndex)}>
          {stops === 0
            ? "Non-Stop"
            : stoppingStations && stoppingStations.length > 0
              ? stoppingStations.join(", ")
              : `${stops} stop${stops !== 1 ? "s" : ""}`}
        </span>

        <Tooltip
          key={isTooltipActive ? "open" : "closed"}
          content={<FlightDetailsContent flightOption={flightOption} onClose={() => onTooltipChange?.(null)} />}
          position="right"
          alwaysVisible={isTooltipActive}
          trigger="both"
        >
          <div
            onClick={handleIconClick}
            className={styles.infoIconWrapper}
          >
            <Icon 
              variant="info" 
              color="#666666"
              size="small"
            />
          </div>
        </Tooltip>
      </div>
    </div>
  );
}
