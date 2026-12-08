/**
 * Central wedding configuration file.
 * Edit names, dates, schedule items, venue details, and gallery photos
 * in this single location.
 */

export type InviteType = 'all_day' | 'evening';
export type LanguageCode = 'en' | 'yue';

export interface LocalizedText {
  en: string;
  yue: string;
}

export interface GuestRecord {
  guest_id: string;
  household_name: string;
  members: string;
  invite_type: InviteType;
  language: LanguageCode;
  email?: string;
}

export type ItineraryIllustrationId =
  | 'arrival'
  | 'ceremony'
  | 'canapes'
  | 'rooms'
  | 'breakfast'
  | 'twilight'
  | 'cake_dance'
  | 'music'
  | 'grazing'
  | 'carriages';

export interface TimetableEvent {
  time: string;
  illustration: ItineraryIllustrationId;
  title: LocalizedText;
  location: LocalizedText;
  note?: LocalizedText;
}

export interface DressCodeSwatch {
  id: string;
  hex: string;
  borderHex: string;
  name: LocalizedText;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: LocalizedText;
  aspect: 'landscape' | 'portrait';
}

export interface DietaryOption {
  value: string; // Standardized English value stored in Google Sheets
  label: LocalizedText;
}

export const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbye_cgdl0vGjhi_8NCxXCfodpJ39AkXyqA5yTkjNwOLJs3D5494o42XpqO6arzpFKkC/exec';

export const WEDDING_CONFIG = {
  couple: {
    partnerOne: 'Thomas',
    partnerTwo: 'Tiffany',
    displayNames: 'Thomas & Tiffany',
    monogram: 'T & T',
  },
  date: {
    displayLong: {
      en: 'Saturday 14th August 2027',
      yue: '2027年8月14日（星期六）',
    },
    displayShort: {
      en: '14 August 2027',
      yue: '2027年8月14日',
    },
    isoDate: '2027-08-14',
    countdownTargetIso: '2027-08-14T12:00:00+01:00',
    rsvpDeadline: {
      en: '1st May 2027',
      yue: '2027年5月1日',
    },
  },
  hero: {
    kicker: {
      en: 'Together with their families',
      yue: '謹代表雙方家長誠摯邀請',
    },
    headline: 'Thomas & Tiffany',
    subtitle: {
      en: 'Invite you to celebrate their marriage at Cantley House in Berkshire.',
      yue: '誠邀閣下蒞臨伯克郡 Cantley House，共同見證我哋嘅婚禮喜悅。',
    },
    image: '/assets/aistudio/Gemini_Generated_Image_3lgqql3lgqql3lgq_25233d03.jpg',
    imageAlt: {
      en: 'Watercolour illustration of Cantley House surrounded by summer gardens, wildflowers, and an oak tree',
      yue: '被夏日花園、野花及橡樹環繞嘅 Cantley House 水彩插畫',
    },
  },
  dressCode: {
    swatches: [
      {
        id: 'cream',
        hex: '#F3ECE0',
        borderHex: '#D5CBB8',
        name: {
          en: 'Cream',
          yue: '米白色',
        },
      },
      {
        id: 'gold',
        hex: '#C6A052',
        borderHex: '#AE893D',
        name: {
          en: 'Gold',
          yue: '金色',
        },
      },
      {
        id: 'red',
        hex: '#9E2A2B',
        borderHex: '#822021',
        name: {
          en: 'Red',
          yue: '紅色',
        },
      },
    ] as DressCodeSwatch[],
  },
  venue: {
    name: 'Cantley House',
    fullAddress: 'Cantley House Hotel, Milton Road, Wokingham, Berkshire, RG40 1JY',
    postcode: 'RG40 1JY',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Cantley+House+Hotel,+Milton+Road,+Wokingham,+RG40+1JY&t=&z=14&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Cantley+House+Hotel+Milton+Road+Wokingham+RG40+1JY',
    parkingNote: {
      en: 'Complimentary guest parking is available directly on the estate grounds. Cars may be left overnight and collected by 11:00 the following morning.',
      yue: '莊園內設有免費賓客泊車位。車輛可停泊過夜，並於翌日早上 11:00 前取車。',
    },
    overnightVenueNote: {
      en: 'Bedrooms are available at Cantley House for guests wishing to stay overnight. Please let us know in the RSVP form below if you plan to stay on site and reference code HIGSON2027 when settling with reception (placeholder booking note — update before sending).',
      yue: 'Cantley House 設有莊園客房供賓客留宿。如果你想當晚留宿場地，請喺下方 RSVP 表格確認，並於辦理登記時提供參考編號 HIGSON2027（示範備註，發送前可自行更新）。',
    },
    trainStation: {
      name: {
        en: 'Wokingham Station',
        yue: 'Wokingham 火車站',
      },
      distance: {
        en: '1.5 miles (approx. 5–7 minutes by taxi)',
        yue: '距離 1.5 英里（乘的士約 5–7 分鐘）',
      },
      routeDetails: {
        en: 'Direct trains run from London Waterloo (~70 mins) and Reading (~10 mins, with fast Elizabeth Line & Great Western connections from Paddington and the West).',
        yue: '可由倫敦 Waterloo 直達（約 70 分鐘），或由 Reading 轉乘（約 10 分鐘，連接 Paddington 伊利沙伯線及 Great Western 鐵路）。',
      },
      walkingNote: {
        en: 'Walking from the station takes about 20 minutes on pavement. Google Maps will take you across a field, though Cantley House can also be reached via Milton Road.',
        yue: '由火車站步行前往約需 20 分鐘（全程行人路）。Google 地圖會指示穿過一片草地，但你亦可以沿 Milton Road 前往 Cantley House。',
      },
      taxiTip: {
        en: 'We recommend pre-booking your return carriage or taxi for midnight, as local cabs get busy on summer Saturdays. Local placeholder firms: Wokingham Cars (0118 978 0000) & Loddon Cars (0118 932 1000).',
        yue: '夏日星期六午夜時分的士比較繁忙，建議提早預訂回程的士。當地示範車行：Wokingham Cars (0118 978 0000) 及 Loddon Cars (0118 932 1000)。',
      },
    },
  },
  timetables: {
    all_day: [
      {
        time: '12:30',
        illustration: 'arrival',
        title: {
          en: 'Guest Arrival & Welcome Drinks',
          yue: '賓客蒞臨及迎賓飲品',
        },
        location: {
          en: 'The Victorian Barn & Courtyard',
          yue: '維多利亞穀倉及庭園',
        },
        note: {
          en: 'Guests are encouraged to leave any baggage at reception upon arrival.',
          yue: '建議賓客到達時先將行李寄存於酒店前台。',
        },
      },
      {
        time: '13:30',
        illustration: 'ceremony',
        title: {
          en: 'The Marriage Ceremony',
          yue: '證婚儀式',
        },
        location: {
          en: 'The Oak Barn',
          yue: '橡木禮堂（The Oak Barn）',
        },
      },
      {
        time: '14:15',
        illustration: 'canapes',
        title: {
          en: 'Champagne & Canapés on the Lawn',
          yue: '草地香檳及茶點酒會',
        },
        location: {
          en: 'South Gardens',
          yue: '南面花園',
        },
      },
      {
        time: '15:00',
        illustration: 'rooms',
        title: {
          en: 'Hotel Rooms Available',
          yue: '酒店客房開放入住',
        },
        location: {
          en: 'Main Manor Reception',
          yue: '莊園主樓前台',
        },
        note: {
          en: 'An opportunity for guests staying overnight to check in and move their bags before the wedding breakfast.',
          yue: '留宿賓客可趁婚禮午宴前辦理登記，將行李搬入客房。',
        },
      },
      {
        time: '16:00',
        illustration: 'breakfast',
        title: {
          en: 'Wedding Breakfast & Speeches',
          yue: '婚禮午宴及致辭',
        },
        location: {
          en: 'The Briar Suite',
          yue: 'The Briar Suite 宴會廳',
        },
      },
      {
        time: '19:00',
        illustration: 'twilight',
        title: {
          en: 'Twilight Drinks & Terrace Bar',
          yue: '傍晚酒會及露台酒吧',
        },
        location: {
          en: 'The Barn Terrace & Bar',
          yue: '穀倉露台及酒吧',
        },
      },
      {
        time: '19:45',
        illustration: 'cake_dance',
        title: {
          en: 'Cake Cutting & First Dance',
          yue: '切蛋糕及新人第一舞',
        },
        location: {
          en: 'The Oak Barn',
          yue: '橡木禮堂（The Oak Barn）',
        },
      },
      {
        time: '21:00',
        illustration: 'grazing',
        title: {
          en: 'Wood-Fired Grazing',
          yue: '柴火輕食及宵夜',
        },
        location: {
          en: 'Courtyard Terrace',
          yue: '庭園露台',
        },
      },
      {
        time: '00:00',
        illustration: 'carriages',
        title: {
          en: 'Carriages',
          yue: '圓滿散席',
        },
        location: {
          en: 'Main Driveway',
          yue: '莊園主入口車道',
        },
      },
    ] as TimetableEvent[],
    evening: [
      {
        time: '19:00',
        illustration: 'arrival',
        title: {
          en: 'Guest Arrival & Welcome Drinks',
          yue: '賓客蒞臨及迎賓飲品',
        },
        location: {
          en: 'The Barn Terrace & Bar',
          yue: '穀倉露台及酒吧',
        },
        note: {
          en: 'Guests are encouraged to leave any baggage at reception upon arrival.',
          yue: '建議賓客到達時先將行李寄存於酒店前台。',
        },
      },
      {
        time: '19:45',
        illustration: 'cake_dance',
        title: {
          en: 'Cake Cutting & First Dance',
          yue: '切蛋糕及新人第一舞',
        },
        location: {
          en: 'The Oak Barn',
          yue: '橡木禮堂（The Oak Barn）',
        },
      },
      {
        time: '20:15',
        illustration: 'music',
        title: {
          en: 'Live Music & Dancing',
          yue: '現場樂隊及舞會',
        },
        location: {
          en: 'The Oak Barn',
          yue: '橡木禮堂（The Oak Barn）',
        },
      },
      {
        time: '21:00',
        illustration: 'grazing',
        title: {
          en: 'Wood-Fired Grazing',
          yue: '柴火輕食及宵夜',
        },
        location: {
          en: 'Courtyard Terrace',
          yue: '庭園露台',
        },
      },
      {
        time: '00:00',
        illustration: 'carriages',
        title: {
          en: 'Carriages',
          yue: '圓滿散席',
        },
        location: {
          en: 'Main Driveway',
          yue: '莊園主入口車道',
        },
      },
    ] as TimetableEvent[],
  },
  dietaryOptions: [
    { value: 'Vegetarian', label: { en: 'Vegetarian', yue: '素食' } },
    { value: 'Vegan', label: { en: 'Vegan', yue: '純素' } },
    { value: 'Gluten-Free', label: { en: 'Gluten-Free', yue: '無麩質' } },
    { value: 'Dairy-Free', label: { en: 'Dairy-Free', yue: '無乳製品' } },
    { value: 'Nut Allergy', label: { en: 'Nut Allergy', yue: '果仁敏感' } },
  ] as DietaryOption[],
  gallery: [
    {
      id: 'photo-1',
      src: '/src/assets/images/gallery_engagement_walk_1796481593540.jpg',
      alt: {
        en: 'Thomas and Tiffany walking hand in hand down a sunlit English wildflower meadow path',
        yue: 'Thomas 同 Tiffany 喺金色夕陽下拖手行過英格蘭野花草徑',
      },
      aspect: 'landscape',
    },
    {
      id: 'photo-2',
      src: '/src/assets/images/gallery_coastal_sunset_1796481594206.jpg',
      alt: {
        en: 'Thomas and Tiffany embracing along a breezy coastal cliff path at sunset',
        yue: 'Thomas 同 Tiffany 喺康和郡海崖日落微風中相擁而笑',
      },
      aspect: 'portrait',
    },
    {
      id: 'photo-3',
      src: '/src/assets/images/gallery_coffee_morning_1796481593442.jpg',
      alt: {
        en: 'Thomas and Tiffany laughing over morning coffee and croissants at a sunlit stone courtyard cafe',
        yue: 'Thomas 同 Tiffany 喺陽光庭園咖啡座一邊歎咖啡牛角包一邊開懷大笑',
      },
      aspect: 'landscape',
    },
    {
      id: 'photo-4',
      src: '/src/assets/images/gallery_autumn_woodland_1796481595016.jpg',
      alt: {
        en: 'Thomas and Tiffany embracing beneath dappled sunlight in a quiet woodland garden',
        yue: 'Thomas 同 Tiffany 喺林間斑駁陽光下輕輕相擁',
      },
      aspect: 'portrait',
    },
    {
      id: 'photo-5',
      src: '/src/assets/images/gallery_ring_garden_1796481594605.jpg',
      alt: {
        en: 'Close-up of Thomas and Tiffany holding hands beside blooming ivory garden roses and eucalyptus',
        yue: 'Thomas 同 Tiffany 喺盛開嘅象牙白玫瑰與尤加利葉旁十指緊扣',
      },
      aspect: 'landscape',
    },
  ] as GalleryPhoto[],
  previewGuests: {
    all_day: {
      guest_id: 'PREVIEW-AD',
      household_name: 'The Hargreaves Household',
      members: 'Eleanor Hargreaves, Oliver Hargreaves',
      invite_type: 'all_day' as InviteType,
      language: 'en' as LanguageCode,
      email: 'eleanor.hargreaves@example.com',
    },
    evening: {
      guest_id: 'PREVIEW-EV',
      household_name: 'Samira Patel & Alex Chen',
      members: 'Samira Patel, Alex Chen',
      invite_type: 'evening' as InviteType,
      language: 'en' as LanguageCode,
      email: '',
    },
  },
} as const;
