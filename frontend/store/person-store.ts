import { create } from "zustand";
import { devtools } from "zustand/middleware";
import apiClient from "@/lib/axios";
import {
  PersonSummary,
  PersonResponse,
  PaginatedPersons,
} from "@/schemas/person-schema";
import {
  MeasurementWithBMI,
  PaginatedMeasurements,
} from "@/schemas/measurement-schema";

interface PersonStore {
  // State
  persons: PersonSummary[];
  selectedPerson: PersonResponse | null;
  searchResults: PersonSummary[];
  measurements: PaginatedMeasurements | null;
  lastBMIResult: MeasurementWithBMI | null;
  isLoading: boolean;
  isSearching: boolean;
  error: string | null;
  searchTotal: number;

  // Actions
  searchPersons: (name: string, page?: number, size?: number) => Promise<void>;
  fetchPersonDetail: (id: number) => Promise<void>;
  fetchAllPersons: (page?: number, size?: number) => Promise<void>;
  fetchMeasurements: (personId: number, page?: number) => Promise<void>;
  setSelectedPerson: (person: PersonResponse | null) => void;
  setLastBMIResult: (result: MeasurementWithBMI | null) => void;
  clearError: () => void;
  clearSearch: () => void;
}

export const usePersonStore = create<PersonStore>()(
  devtools(
    (set, get) => ({
      // ─── Initial State ─────────────────────────────────────────────────
      persons: [],
      selectedPerson: null,
      searchResults: [],
      measurements: null,
      lastBMIResult: null,
      isLoading: false,
      isSearching: false,
      error: null,
      searchTotal: 0,

      // ─── Actions ───────────────────────────────────────────────────────
      searchPersons: async (name, page = 1, size = 20) => {
        set({ isSearching: true, error: null });
        try {
          const res = await apiClient.get<PaginatedPersons>("/persons/search", {
            params: { name, page, size },
          });
          set({
            searchResults: res.data.results,
            searchTotal: res.data.total,
            isSearching: false,
          });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "Search failed",
            isSearching: false,
            searchResults: [],
          });
        }
      },

      fetchPersonDetail: async (id) => {
        set({ isLoading: true, error: null });
        try {
          const res = await apiClient.get<PersonResponse>(`/persons/${id}`);
          set({ selectedPerson: res.data, isLoading: false });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "Failed to fetch person",
            isLoading: false,
          });
        }
      },

      fetchAllPersons: async (page = 1, size = 20) => {
        set({ isLoading: true, error: null });
        try {
          const res = await apiClient.get<PaginatedPersons>("/persons/", {
            params: { page, size },
          });
          set({ persons: res.data.results, isLoading: false });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "Failed to load persons",
            isLoading: false,
          });
        }
      },

      fetchMeasurements: async (personId, page = 1) => {
        set({ isLoading: true, error: null });
        try {
          const res = await apiClient.get<PaginatedMeasurements>(
            `/measurements/${personId}`,
            { params: { page, size: 10 } }
          );
          set({ measurements: res.data, isLoading: false });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "Failed to load history",
            isLoading: false,
          });
        }
      },

      setSelectedPerson: (person) => set({ selectedPerson: person }),
      setLastBMIResult: (result) => set({ lastBMIResult: result }),
      clearError: () => set({ error: null }),
      clearSearch: () => set({ searchResults: [], searchTotal: 0 }),
    }),
    { name: "person-store" }
  )
);
