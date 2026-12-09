import type { LocalizedText } from './weddingData';

export type GalleryCategoryId =
  | 'friends-and-family'
  | 'weddings'
  | 'milestones'
  | 'adventures'
  | 'silliness'
  | 'special-moments';

export interface GalleryCategoryDefinition {
  id: GalleryCategoryId;
  chapterNumber: string;
  title: LocalizedText;
  intro: LocalizedText;
}

/**
 * The six curated galleries of Thomas & Tiffany's photo album.
 * Sentimental intro copy can be edited directly here for both English and Cantonese.
 */
export const GALLERY_CATEGORIES: readonly GalleryCategoryDefinition[] = [
  {
    id: 'friends-and-family',
    chapterNumber: '01',
    title: {
      en: 'Friends & Family',
      yue: '親友相聚',
    },
    intro: {
      en: 'Every chapter of our story has been made brighter by the people beside us. From long dinners and spontaneous catch-ups to the quiet afternoons that feel like home, thank you for filling our lives with so much warmth and laughter.',
      yue: '我哋故事入面每一個章節，都因為有身邊嘅家人同朋友而變得更加閃耀。由一餐又一餐長傾唔停嘅飯局，到隨時約出嚟見面嘅輕鬆午後，多謝你哋一直為我哋嘅生活帶嚟咁多溫暖同笑聲。',
    },
  },
  {
    id: 'weddings',
    chapterNumber: '02',
    title: {
      en: 'Weddings',
      yue: '見證幸福',
    },
    intro: {
      en: 'Over the years we have had the joy of celebrating so many friends and loved ones tying the knot — raising glasses, taking notes on the dance floor, and quietly imagining the day it would finally be our turn.',
      yue: '呢幾年我哋好榮幸見證過好多摯友同親人步入人生新階段——一齊舉杯祝賀、喺舞池盡情起舞，心入面亦悄悄想像住終於輪到我哋嘅那一日。',
    },
  },
  {
    id: 'milestones',
    chapterNumber: '03',
    title: {
      en: 'Milestones',
      yue: '人生里程碑',
    },
    intro: {
      en: 'New homes, big leaps, and all the little turning points in between. Looking back at how far we have come reminds us how lucky we are to build a life together, one step at a time.',
      yue: '新居入伙、重要突破，仲有當中無數個細微嘅轉捩點。回望一齊走過嘅路，更加令我哋珍惜能夠一步一步攜手建立屬於我哋嘅生活。',
    },
  },
  {
    id: 'adventures',
    chapterNumber: '04',
    title: {
      en: 'Adventures',
      yue: '結伴遠行',
    },
    intro: {
      en: 'Whether catching an early train, wandering unfamiliar streets, or chasing the last light at the top of a hill, exploring the world side by side has always been our favourite way to spend time together.',
      yue: '無論係趕搭一早嘅火車、喺陌生街道漫無目的咁散步，定係登高追趕日落前最後一縷光線，並肩探索世界一直都係我哋最鍾意一齊做嘅事。',
    },
  },
  {
    id: 'silliness',
    chapterNumber: '05',
    title: {
      en: 'A Touch of Silliness',
      yue: '趣事與日常',
    },
    intro: {
      en: 'Behind every dressed-up portrait are a hundred terrible jokes, questionable poses, and moments where neither of us could keep a straight face. Life together has never once been dull.',
      yue: '每一張端莊合照嘅背後，其實都藏住無數個冷笑話、古靈精怪嘅甫士，同埋忍唔住爆笑嘅瞬間。有你喺身邊，生活從來都唔會悶。',
    },
  },
  {
    id: 'special-moments',
    chapterNumber: '06',
    title: {
      en: 'Special Moments',
      yue: '難忘時刻',
    },
    intro: {
      en: 'The quiet glances, the golden evenings, and the memories we still talk about years later. These are the snapshots we will always hold closest to our hearts.',
      yue: '嗰啲無需言語嘅默契眼神、金色黃昏下嘅片刻，同埋多年後依然回味無窮嘅回憶——呢啲都係我哋會永遠珍藏喺心底嘅畫面。',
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
