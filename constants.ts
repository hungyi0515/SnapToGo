
import { LayoutType, LayoutConfig, Language, FilterType } from './types';

export const LAYOUTS: LayoutConfig[] = [
  {
    type: LayoutType.STRIP_1X3,
    shots: 3,
    nameEn: '1x3 Strip',
    nameZh: '1x3 直式',
    descriptionEn: 'Classic Photo Strip (Half 4x6)',
    descriptionZh: '經典拍貼條 (4x6的一半)'
  },
  {
    type: LayoutType.STRIP_1X4,
    shots: 4,
    nameEn: '1x4 Strip',
    nameZh: '1x4 直式',
    descriptionEn: '4-Shot Photo Strip (Half 4x6)',
    descriptionZh: '四格拍貼條 (4x6的一半)'
  },
  {
    type: LayoutType.STRIP_1X4_SIDE,
    shots: 4,
    nameEn: '1x4 Designer Strip',
    nameZh: '1x4 設計師版',
    descriptionEn: '4-Shot Strip on 4x6 Canvas (Left Side)',
    descriptionZh: '4x6 滿版 (左側四格條)'
  },
  {
    type: LayoutType.GRID_2X2,
    shots: 4,
    nameEn: '2x2 Grid',
    nameZh: '2x2 網格',
    descriptionEn: 'Standard 4x6 Photo',
    descriptionZh: '標準 4x6 照片'
  }
];

export const TRANSLATIONS = {
  [Language.EN]: {
    title: 'SimpleSnap Booth',
    start: 'Start Booth',
    next: 'Next',
    back: 'Back',
    home: 'Home',
    contact: 'Contact',
    support: 'Donate',
    faq: 'FAQ',
    selectLayout: 'Select Layout',
    ready: 'Get Ready',
    smile: 'Smile!',
    reshootAll: 'Reshoot All',
    reshootSingle: 'Retake Photo',
    save: 'Save & Share',
    downloadImg: 'Download Image',
    downloadPrint: 'Download 4x6 Print',
    downloadGif: 'Download GIF',
    shareQr: 'Share via QR',
    filters: 'Filters',
    styles: 'Styles',
    date: 'Date Stamp',
    color: 'Background Color',
    pattern: 'Background Pattern',
    whiteBorder: 'Photo Frame (White)',
    wait: 'Processing...',
    dragHint: 'Tap two photos to swap their positions.',
    camPerm: 'Camera access is required to use this app.',
    sending: 'Sending...',
    sent: 'Sent!',
    contactDesc: 'Have feedback? Let us know!',
    donateDesc: 'If you love this app, buy me a coffee!',
    faqDesc: 'Common Questions.',
    processing: 'Generating...',
    donateBtn: 'Donate with PayPal',
    selectFilter: 'Select Filter'
  },
  [Language.ZH]: {
    title: '簡易拍拍趣',
    start: '開始拍貼',
    next: '下一步',
    back: '返回',
    home: '首頁',
    contact: '聯絡意見',
    support: '贊助支持',
    faq: '常見問題',
    selectLayout: '選擇版型',
    ready: '準備',
    smile: '笑一個！',
    reshootAll: '全部重拍',
    reshootSingle: '單張重拍',
    save: '儲存與分享',
    downloadImg: '下載照片',
    downloadPrint: '下載 4x6 沖印檔',
    downloadGif: '下載 GIF 動圖',
    shareQr: 'QR Code 分享',
    filters: '濾鏡',
    styles: '樣式',
    date: '日期戳記',
    color: '背景顏色',
    pattern: '背景圖案',
    whiteBorder: '照片白框',
    wait: '處理中...',
    dragHint: '點選兩張照片即可交換位置',
    camPerm: '需要相機權限才能使用此應用程式。',
    sending: '發送中...',
    sent: '已發送！',
    contactDesc: '有任何意見嗎？告訴我們！',
    donateDesc: '如果您喜歡這個應用程式，歡迎贊助！',
    faqDesc: '常見問題。',
    processing: '產生中...',
    donateBtn: '透過 PayPal 贊助',
    selectFilter: '選擇濾鏡'
  }
};

export const COLORS = [
  '#FFFFFF', '#000000', '#FFD700', '#FFB6C1', '#87CEEB', '#98FB98', '#E6E6FA', '#D8BFD8', '#F0E68C'
];

export const PATTERNS = [
  { name: 'None', value: 'none', type: 'none' },
  { name: 'tucl', value: 'tucl_1x4', type: 'overlay', layout: LayoutType.STRIP_1X4_SIDE },
  { name: 'Lines', value: 'lines', type: 'draw' },
  { name: 'Dots', value: 'dots', type: 'draw' },
  { name: 'Stars', value: 'stars', type: 'draw' },
  { name: 'Hearts', value: 'hearts', type: 'draw' },
  { name: 'Grid', value: 'grid', type: 'draw' },
  { name: 'Mix', value: 'mix', type: 'draw' },
];

export const FILTER_OPTIONS = [
  { name: 'Normal', value: FilterType.NORMAL },
  { name: 'Soft', value: FilterType.SOFT },
  { name: 'B&W', value: FilterType.BW },
  { name: 'Vintage', value: FilterType.VINTAGE },
  { name: 'Contrast', value: FilterType.HIGH_CONTRAST },
  { name: 'Warm', value: FilterType.WARM },
  { name: 'Cool', value: FilterType.COOL },
];

export const OVERLAY_MAP: Record<string, string> = {
  'tucl_1x4': '/img/1x4_3.png'
};
