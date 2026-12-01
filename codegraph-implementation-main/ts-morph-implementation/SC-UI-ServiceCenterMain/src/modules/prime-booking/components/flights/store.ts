import { create } from "zustand";

interface FlightResultsState {
  expandedRow: number | null;
  expandedColumn: number | null;
  setExpandedRow: (row: number | null) => void;
  setExpandedColumn: (column: number | null) => void;
  handlePriceClick: (rowIndex: number, columnIndex: number) => void;
}

export const useFlightResultsStore = create<FlightResultsState>((set, get) => ({
  expandedRow: null,
  expandedColumn: null,

  setExpandedRow: (row) => set({ expandedRow: row }),
  setExpandedColumn: (column) => set({ expandedColumn: column }),

  handlePriceClick: (rowIndex, columnIndex) => {
    const { expandedRow, expandedColumn } = get();

    if (expandedRow === rowIndex && expandedColumn === columnIndex) {
      set({ expandedRow: null, expandedColumn: null });
    } else {
      set({ expandedRow: rowIndex, expandedColumn: columnIndex });
    }
  },
}));
