import { create } from 'zustand';
import type { WeatherState } from '@/types/weather';
import type { CropProfile } from '@/types/api';
import { deriveWeatherState, weatherStateForYield } from '@/lib/weather';

interface WeatherStoreState {
  weatherState: WeatherState;
  /** Set true when the user picks a state manually (demo/preview control). */
  pinned: boolean;
  setWeatherState: (state: WeatherState) => void;
  pinWeatherState: (state: WeatherState) => void;
  unpin: () => void;
  /** Recomputes from the crop calendar unless the state has been pinned. */
  syncFromCrops: (crops: CropProfile[], yieldScore?: number | null) => void;
}

export const useWeatherStore = create<WeatherStoreState>((set, get) => ({
  weatherState: 'morning',
  pinned: false,
  setWeatherState: (weatherState) => set({ weatherState }),
  pinWeatherState: (weatherState) => set({ weatherState, pinned: true }),
  unpin: () => set({ pinned: false }),
  syncFromCrops: (crops, yieldScore) => {
    if (get().pinned) return;
    const base = deriveWeatherState(crops);
    set({ weatherState: weatherStateForYield(base, yieldScore) });
  },
}));
