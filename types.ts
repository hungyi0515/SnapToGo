
export enum AppStep {
  HOME = 'HOME',
  LAYOUT_SELECT = 'LAYOUT_SELECT',
  SHOOTING = 'SHOOTING',
  PROCESSING = 'PROCESSING',
  CONTACT = 'CONTACT',
  DONATE = 'DONATE',
  FAQ = 'FAQ'
}

export enum Language {
  EN = 'EN',
  ZH = 'ZH'
}

export enum LayoutType {
  STRIP_1X3 = 'STRIP_1X3',
  STRIP_1X4 = 'STRIP_1X4',
  GRID_2X2 = 'GRID_2X2',
  STRIP_1X4_SIDE = 'STRIP_1X4_SIDE'
}

export interface LayoutConfig {
  type: LayoutType;
  shots: number;
  nameEn: string;
  nameZh: string;
  descriptionEn: string;
  descriptionZh: string;
}

export enum FilterType {
  NORMAL = 'none',
  SOFT = 'contrast(0.9) brightness(1.1) saturate(0.9)',
  BW = 'grayscale(1)',
  VINTAGE = 'sepia(0.6) contrast(1.1)',
  HIGH_CONTRAST = 'contrast(1.5)',
  WARM = 'sepia(0.3) hue-rotate(-10deg) saturate(1.2)',
  COOL = 'contrast(1.1) brightness(1.1) saturate(0.8)'
}

export interface PhotoData {
  id: string;
  dataUrl: string;
  gifFrames?: string[]; // Captured frames during countdown
}

export interface UserSettings {
  layout: LayoutType;
  timerSeconds: number;
  filter: FilterType;
  borderColor: string;
  bgPattern: string;
  showDate: boolean;
  hasWhiteBorder: boolean;
}
