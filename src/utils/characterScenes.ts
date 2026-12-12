import type { LanguageCode, LocalizedText } from '../data/weddingData';

export type CharacterPhase = 'before' | 'after';
export type SquiggleFrame = 1 | 2;

export interface CharacterSceneFrames {
  frame1: string;
  frame2: string;
}

export interface CharacterSceneConfig {
  id: 1 | 2 | 3 | 5 | 6 | 7 | 8 | 9;
  width: number;
  height: number;
  widthClass: string;
  aspectClass: string;
  before: CharacterSceneFrames;
  after: CharacterSceneFrames;
  altBefore: LocalizedText;
  altAfter: LocalizedText;
}

export interface RevealEvaluationInput {
  rectTop: number;
  rectHeight: number;
  viewportHeight: number;
  scrollY: number;
  maxScrollY: number;
  currentPhase: CharacterPhase;
  hysteresisPx?: number;
  bottomSnapMarginPx?: number;
}

export const CHARACTER_ASSET_VERSION = '2';

function buildCharacterAssetUrl(filename: string): string {
  return `/characters/${filename}?v=${CHARACTER_ASSET_VERSION}`;
}

function buildSceneFrames(
  id: number,
  phase: CharacterPhase
): CharacterSceneFrames {
  return {
    frame1: buildCharacterAssetUrl(`${id}_${phase}_watercolour1.webp`),
    frame2: buildCharacterAssetUrl(`${id}_${phase}_watercolour2.webp`),
  };
}

/**
 * Ordered list of the 8 humorous watercolour character vignettes (1–3, 5–9).
 * Each scene alternates rapidly between frames 1 and 2 for a hand-drawn
 * squigglevision effect, and cross-fades from `before` to `after` once the
 * vignette scrolls from the bottom half into the top half of the viewport.
 */
export const CHARACTER_SCENES: readonly CharacterSceneConfig[] = [
  {
    id: 1,
    width: 300,
    height: 239,
    widthClass: 'w-[265px] sm:w-[285px] lg:w-[305px]',
    aspectClass: 'aspect-[300/239]',
    before: buildSceneFrames(1, 'before'),
    after: buildSceneFrames(1, 'after'),
    altBefore: {
      en: 'Watercolour illustration of Thomas and Tiffany hesitating in front of a muddy garden puddle',
      yue: 'Thomas 同 Tiffany 企喺泥氹前面猶豫緊嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of Thomas giving a delighted Tiffany a piggyback across the muddy puddle',
      yue: 'Thomas 揹起開心指路嘅 Tiffany 衝過泥氹嘅水彩插畫',
    },
  },
  {
    id: 2,
    width: 300,
    height: 283,
    widthClass: 'w-[240px] sm:w-[255px] lg:w-[270px]',
    aspectClass: 'aspect-[300/283]',
    before: buildSceneFrames(2, 'before'),
    after: buildSceneFrames(2, 'after'),
    altBefore: {
      en: 'Watercolour illustration of Thomas tangled in Tiffany’s bridal veil while she finishes her makeup',
      yue: 'Tiffany 化妝嗰陣 Thomas 唔小心被頭紗纏住嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of Tiffany standing on a chair determinedly tying Thomas’s bowtie',
      yue: 'Tiffany 企上櫈仔認真幫 Thomas 打煲呔嘅水彩插畫',
    },
  },
  {
    id: 3,
    width: 300,
    height: 132,
    widthClass: 'w-[335px] sm:w-[375px] lg:w-[410px]',
    aspectClass: 'aspect-[300/132]',
    before: buildSceneFrames(3, 'before'),
    after: buildSceneFrames(3, 'after'),
    altBefore: {
      en: 'Watercolour illustration of a fluffy white dog trotting happily towards Thomas and Tiffany’s bouquet',
      yue: '一隻白色毛茸茸小狗開開心心跑向 Thomas 同 Tiffany 手上花球嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of Thomas and Tiffany chasing the fluffy white dog after it steals the wedding bouquet',
      yue: '白色小狗搶走花球逃跑，Thomas 同 Tiffany 慌張追趕嘅水彩插畫',
    },
  },
  {
    id: 5,
    width: 300,
    height: 167,
    widthClass: 'w-[310px] sm:w-[335px] lg:w-[355px]',
    aspectClass: 'aspect-[300/167]',
    before: buildSceneFrames(5, 'before'),
    after: buildSceneFrames(5, 'after'),
    altBefore: {
      en: 'Watercolour illustration of Tiffany holding a red teapot while a lovestruck Thomas holds a teacup',
      yue: 'Tiffany 拎住紅色茶壺、心心眼嘅 Thomas 捧住茶杯嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of Thomas and Tiffany hiding under a tablecloth sneaking pizza and a burger',
      yue: 'Thomas 同 Tiffany 匿喺枱布下面偷食薄餅同漢堡包嘅水彩插畫',
    },
  },
  {
    id: 6,
    width: 300,
    height: 167,
    widthClass: 'w-[330px] sm:w-[355px] lg:w-[380px]',
    aspectClass: 'aspect-[300/167]',
    before: buildSceneFrames(6, 'before'),
    after: buildSceneFrames(6, 'after'),
    altBefore: {
      en: 'Watercolour illustration of Tiffany giving an emotional speech while Thomas tears up beside her',
      yue: 'Tiffany 感動致辭，Thomas 喺旁邊熱淚盈眶嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of Thomas presenting Slide 47 of 184 about their love story while Tiffany naps beside him',
      yue: 'Thomas 認真講緊第 47 頁簡報，Tiffany 喺旁邊瞓著流口水嘅水彩插畫',
    },
  },
  {
    id: 7,
    width: 300,
    height: 207,
    widthClass: 'w-[285px] sm:w-[310px] lg:w-[330px]',
    aspectClass: 'aspect-[300/207]',
    before: buildSceneFrames(7, 'before'),
    after: buildSceneFrames(7, 'after'),
    altBefore: {
      en: 'Watercolour illustration of Thomas and Tiffany smiling eagerly as they prepare to cut the tiered wedding cake',
      yue: 'Thomas 同 Tiffany 開心準備切多層結婚蛋糕嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of the wedding cake tipping dramatically as Tiffany grins mischievously and Thomas panics',
      yue: '結婚蛋糕差啲傾倒，Tiffany 鬼馬大笑而 Thomas 嚇親嘅水彩插畫',
    },
  },
  {
    id: 8,
    width: 300,
    height: 167,
    widthClass: 'w-[310px] sm:w-[335px] lg:w-[355px]',
    aspectClass: 'aspect-[300/167]',
    before: buildSceneFrames(8, 'before'),
    after: buildSceneFrames(8, 'after'),
    altBefore: {
      en: 'Watercolour illustration of Thomas and Tiffany sharing a romantic first dance with Tiffany in her red qipao',
      yue: '着住紅色旗袍嘅 Tiffany 同 Thomas 浪漫跳第一舞嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of Thomas and Tiffany comically losing their balance mid-dip during their first dance',
      yue: '跳第一舞嗰陣 Thomas 同 Tiffany 搞笑失平衡嘅水彩插畫',
    },
  },
  {
    id: 9,
    width: 300,
    height: 240,
    widthClass: 'w-[270px] sm:w-[290px] lg:w-[310px]',
    aspectClass: 'aspect-[300/240]',
    before: buildSceneFrames(9, 'before'),
    after: buildSceneFrames(9, 'after'),
    altBefore: {
      en: 'Watercolour illustration of Tiffany shivering slightly under a warm evening lamppost as Thomas walks over',
      yue: '夜晚路燈下 Tiffany 有啲凍，Thomas 行過去關心佢嘅水彩插畫',
    },
    altAfter: {
      en: 'Watercolour illustration of Thomas warmly draping his suit jacket around Tiffany’s shoulders under the glowing lamppost',
      yue: '溫暖路燈下 Thomas 幫 Tiffany 披上西裝外套嘅水彩插畫',
    },
  },
] as const;

export function getCharacterSceneById(
  id: CharacterSceneConfig['id']
): CharacterSceneConfig {
  const found = CHARACTER_SCENES.find((scene) => scene.id === id);
  if (!found) {
    throw new Error(`Unknown character scene id: ${id}`);
  }
  return found;
}

export function getCharacterSceneAlt(
  scene: CharacterSceneConfig,
  phase: CharacterPhase,
  language: LanguageCode
): string {
  return phase === 'after' ? scene.altAfter[language] : scene.altBefore[language];
}

export function getNextSquiggleFrame(current: SquiggleFrame): SquiggleFrame {
  return current === 1 ? 2 : 1;
}

/**
 * Determines whether a character vignette should display its `before` or `after` state.
 * - While the element's vertical center is in the bottom half of the viewport, use `before`.
 * - Once scrolled so the vertical center enters the top half of the viewport (`<= 50%`),
 *   transition to `after` (with a subtle hysteresis margin to avoid jitter right on the midpoint).
 * - For a closing vignette positioned so near the document footer that it cannot physically
 *   scroll past the viewport midpoint even at max scroll, reveal `after` once the user
 *   reaches the bottom of the page.
 */
export function evaluateCharacterRevealState({
  rectTop,
  rectHeight,
  viewportHeight,
  scrollY,
  maxScrollY,
  currentPhase,
  hysteresisPx = 14,
  bottomSnapMarginPx = 48,
}: RevealEvaluationInput): CharacterPhase {
  if (viewportHeight <= 0) {
    return currentPhase;
  }

  const centerY = rectTop + rectHeight / 2;
  const midpointY = viewportHeight * 0.5;

  // Safeguard for closing vignettes near the footer that can never physically cross 50%
  const remainingScroll = Math.max(0, maxScrollY - scrollY);
  const highestReachableCenterY = centerY - remainingScroll;
  const cannotReachTopHalf = highestReachableCenterY > midpointY;

  if (cannotReachTopHalf) {
    if (remainingScroll <= bottomSnapMarginPx && rectTop < viewportHeight) {
      return 'after';
    }
    if (
      currentPhase === 'after' &&
      remainingScroll <= bottomSnapMarginPx + hysteresisPx * 2
    ) {
      return 'after';
    }
    return 'before';
  }

  if (currentPhase === 'before') {
    return centerY <= midpointY ? 'after' : 'before';
  }

  // Currently 'after': stay 'after' until scrolled clearly back into the bottom half
  return centerY >= midpointY + hysteresisPx ? 'before' : 'after';
}

export type RsvpReactionState = 'waiting' | 'attending' | 'not_attending';

export interface RsvpReactionSceneConfig {
  id: 10;
  width: number;
  height: number;
  widthClass: string;
  aspectClass: string;
  variantSizeClass: Record<RsvpReactionState, string>;
  states: Record<RsvpReactionState, CharacterSceneFrames>;
  alt: Record<RsvpReactionState, LocalizedText>;
}

/**
 * Closing RSVP character scene (prefix 10) with three states triggered on submission:
 * - `attending` when any guest in the submitted RSVP is attending
 * - `not_attending` when every guest in the submitted RSVP is not attending
 * - `waiting` before the RSVP is submitted
 *
 * The outer frame reserves the full dimensions of the larger `attending` illustration
 * so transitioning states never causes page layout shifts.
 */
export const RSVP_REACTION_SCENE: RsvpReactionSceneConfig = {
  id: 10,
  width: 300,
  height: 171,
  widthClass: 'w-full max-w-[440px] sm:max-w-[500px] lg:max-w-[540px]',
  aspectClass: 'aspect-[300/171]',
  variantSizeClass: {
    waiting: 'w-[72%]',
    attending: 'w-full',
    not_attending: 'w-[72%]',
  },
  states: {
    waiting: {
      frame1: buildCharacterAssetUrl('10_waiting_watercolour1.webp'),
      frame2: buildCharacterAssetUrl('10_waiting_watercolour2.webp'),
    },
    attending: {
      frame1: buildCharacterAssetUrl('10_attending_watercolour1.webp'),
      frame2: buildCharacterAssetUrl('10_attending_watercolour2.webp'),
    },
    not_attending: {
      frame1: buildCharacterAssetUrl('10_not_attending_watercolour1.webp'),
      frame2: buildCharacterAssetUrl('10_not_attending_watercolour2.webp'),
    },
  },
  alt: {
    waiting: {
      en: 'Watercolour illustration of Thomas and Tiffany standing side by side waiting hopefully for your RSVP',
      yue: 'Thomas 同 Tiffany 並肩企喺度滿懷期待等你回覆嘅水彩插畫',
    },
    attending: {
      en: 'Watercolour illustration of Thomas and Tiffany jumping for joy amidst colourful flowers to celebrate your attendance',
      yue: 'Thomas 同 Tiffany 喺繽紛花海之中開心跳起慶祝你出席嘅水彩插畫',
    },
    not_attending: {
      en: 'Watercolour illustration of Thomas and Tiffany looking wistfully sad that you cannot make it',
      yue: 'Thomas 同 Tiffany 得知你未能出席而依依不捨嘅水彩插畫',
    },
  },
};

export function resolveRsvpReactionState(
  submittedResponses: ReadonlyArray<{ attending: string }> | null | undefined
): RsvpReactionState {
  if (!submittedResponses || submittedResponses.length === 0) {
    return 'waiting';
  }
  if (submittedResponses.some((m) => m.attending === 'Yes')) {
    return 'attending';
  }
  if (submittedResponses.every((m) => m.attending === 'No')) {
    return 'not_attending';
  }
  return 'waiting';
}

