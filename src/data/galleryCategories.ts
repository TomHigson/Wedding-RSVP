import type { LocalizedText } from './weddingData';

export type GalleryCategoryId =
  | 'familiar-faces'
  | 'our-story'
  | 'adventures-and-laughter'
  | 'celebrating-love';

export interface GalleryCategoryDefinition {
  id: GalleryCategoryId;
  chapterNumber: string;
  title: LocalizedText;
  intro: LocalizedText;
}

/**
 * The four curated chapters of Thomas & Tiffany's wedding gallery, designed to
 * warmly introduce familiar faces, share the story of their relationship, and
 * build joyful anticipation for the wedding day.
 */
export const GALLERY_CATEGORIES: readonly GalleryCategoryDefinition[] = [
  {
    id: 'familiar-faces',
    chapterNumber: '01',
    title: {
      en: 'Familiar Faces',
      yue: '親友點滴',
    },
    intro: {
      en: "A few of the family members and dear friends who will be celebrating with us — just a small glimpse of the many wonderful people in our lives. We're so excited for you to meet them, say hello, and share the day together.",
      yue: '先介紹幾位婚禮當日會同我哋一齊慶祝嘅親友——佢哋只係我哋生命中眾多珍貴夥伴嘅一小部分。好期待大家可以認識佢哋、打聲招呼，一齊開開心心度過呢個大日子。',
    },
  },
  {
    id: 'our-story',
    chapterNumber: '02',
    title: {
      en: 'Our Story So Far',
      yue: '我哋嘅故事',
    },
    intro: {
      en: 'For anyone catching up after a few years apart — the milestones that carried us from our first summer together to saying yes.',
      yue: '如果你好耐無見我哋，呢度記錄咗我哋由第一個夏天走到訂婚嘅每一個重要時刻。',
    },
  },
  {
    id: 'adventures-and-laughter',
    chapterNumber: '03',
    title: {
      en: 'Adventures & Laughter',
      yue: '結伴同遊與歡笑',
    },
    intro: {
      en: 'From cycling through Cheung Chau to hiking in southern Spain, exploring the world side by side has always been our favourite way to spend time together.',
      yue: '由踩雙人單車遊長洲，到並肩行過西班牙山徑，一齊探索世界同放聲大笑一直都係我哋最鍾意嘅日常。',
    },
  },
  {
    id: 'celebrating-love',
    chapterNumber: '04',
    title: {
      en: 'Celebrating Love',
      yue: '見證幸福',
    },
    intro: {
      en: 'Over the years we have loved celebrating friends and family tying the knot — raising glasses, sharing the dance floor, and looking forward to welcoming you all to our own.',
      yue: '呢幾年我哋好開心見證咗唔少親友步入人生新階段——舉杯祝賀、喺舞池盡情起舞，而家終於輪到我哋滿心期待迎接大家嘅到來。',
    },
  },
] as const;

const VALID_CATEGORY_IDS = new Set<string>(
  GALLERY_CATEGORIES.map((category) => category.id)
);

export function isGalleryCategoryId(value: unknown): value is GalleryCategoryId {
  return typeof value === 'string' && VALID_CATEGORY_IDS.has(value);
}

export function getGalleryCategoryById(
  id: GalleryCategoryId
): GalleryCategoryDefinition {
  return (
    GALLERY_CATEGORIES.find((category) => category.id === id) ??
    GALLERY_CATEGORIES[0]
  );
}
