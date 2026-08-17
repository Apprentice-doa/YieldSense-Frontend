/** The six ambient contexts that drive the app's animation system. */
export type WeatherState =
  | 'sunny'
  | 'rainy'
  | 'dry'
  | 'harvest'
  | 'storm'
  | 'morning';

/** Condition set used by the pill badge + weather icon components. */
export type WeatherCondition = 'sunny' | 'rainy' | 'dry' | 'storm' | 'cloudy' | 'night';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

/** Growth stages for <CropGrowthAnimation />. */
export type GrowthStage = 'seed' | 'seedling' | 'growing' | 'mature' | 'harvest';

export type CropType = 'maize' | 'sorghum' | 'cassava' | 'millet' | 'rice' | 'beans' | 'generic';

export interface WeatherTheme {
  /** Ambient particle tint. */
  particle: string;
  /** Full-bleed overlay wash applied over the page background. */
  overlay: string;
  /** Accent used for badges + glow. */
  accent: string;
  label: string;
}
