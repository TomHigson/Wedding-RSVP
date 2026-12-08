/**
 * Central wedding configuration file.
 * Edit names, dates, schedule items, venue details, and manifest paths
 * in this single location.
 */

import heroCantleyHouse from '../assets/hero/cantley-house.webp';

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
  | 'carriages'
  | 'morning_breakfast';

export interface TimetableEvent {
  time: string;
  illustration: ItineraryIllustrationId;
  dayBanner?: LocalizedText;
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

export interface DietaryOption {
  value: string; // Standardized English value stored in Google Sheets
  label: LocalizedText;
}

export interface NearbyHotel {
  id: string;
  name: string;
  area: LocalizedText;
  distance: LocalizedText;
  description: LocalizedText;
  mapsUrl: string;
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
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
      en: 'Invite you to celebrate their marriage at Cantley House in Wokingham.',
      yue: '誠邀閣下蒞臨 Wokingham 嘅 Cantley House，共同見證我哋嘅婚禮喜悅。',
    },
    image: heroCantleyHouse,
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
        id: 'red',
        hex: '#9E2A2B',
        borderHex: '#822021',
        name: {
          en: 'Red',
          yue: '紅色',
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
    ] as DressCodeSwatch[],
  },
  gifts: {
    // Populate with your payment / honeymoon fund URL when ready (e.g. 'https://...')
    honeymoonFundUrl: '',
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
      {
        time: '10:00',
        illustration: 'morning_breakfast',
        dayBanner: {
          en: 'Sunday 15th August — The Following Morning',
          yue: '翌日早上 · 2027年8月15日（星期日）',
        },
        title: {
          en: 'Breakfast',
          yue: '翌日早餐',
        },
        location: {
          en: 'Cantley House',
          yue: 'Cantley House',
        },
        note: {
          en: 'For guests staying overnight at Cantley House, breakfast is included with your room.',
          yue: '僅供留宿 Cantley House 嘅賓客享用——房價已包括翌日早餐。',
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
      {
        time: '10:00',
        illustration: 'morning_breakfast',
        dayBanner: {
          en: 'Sunday 15th August — The Following Morning',
          yue: '翌日早上 · 2027年8月15日（星期日）',
        },
        title: {
          en: 'Breakfast',
          yue: '翌日早餐',
        },
        location: {
          en: 'Cantley House',
          yue: 'Cantley House',
        },
        note: {
          en: 'For guests staying overnight at Cantley House, breakfast is included with your room.',
          yue: '僅供留宿 Cantley House 嘅賓客享用——房價已包括翌日早餐。',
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
  accommodation: {
    nearbyHotels: [
      {
        id: 'premier-inn-wokingham',
        name: 'Premier Inn Wokingham Town Centre',
        area: {
          en: 'Wokingham Town Centre',
          yue: 'Wokingham 市中心',
        },
        distance: {
          en: '~1.3 miles · ~5 mins by taxi',
          yue: '約 1.3 英里 · 乘的士約 5 分鐘',
        },
        description: {
          en: 'A straightforward, comfortable town-centre option close to Wokingham Station and local shops and cafés.',
          yue: '位於市中心、交通方便嘅舒適酒店，鄰近 Wokingham 火車站及市內餐廳商店。',
        },
        mapsUrl:
          'https://www.google.com/maps/search/?api=1&query=Premier+Inn+Wokingham+Town+Centre',
      },
      {
        id: 'the-rose-inn',
        name: 'The Rose Inn',
        area: {
          en: 'Market Place, Wokingham',
          yue: 'Wokingham 市集廣場（Market Place）',
        },
        distance: {
          en: '~1.4 miles · ~5 mins by taxi',
          yue: '約 1.4 英里 · 乘的士約 5 分鐘',
        },
        description: {
          en: 'A characterful boutique pub with stylish guest rooms right in the heart of Wokingham.',
          yue: '位於 Wokingham 市中心嘅特色精品英式旅舍連餐廳，房間佈置雅緻。',
        },
        mapsUrl:
          'https://www.google.com/maps/search/?api=1&query=The+Rose+Inn+Market+Place+Wokingham',
      },
      {
        id: 'holiday-inn-winnersh',
        name: 'Holiday Inn Reading M4, Jct. 10',
        area: {
          en: 'Winnersh Triangle',
          yue: 'Winnersh Triangle',
        },
        distance: {
          en: '~2.2 miles · ~8 mins by taxi',
          yue: '約 2.2 英里 · 乘的士約 8 分鐘',
        },
        description: {
          en: 'Modern full-service hotel with leisure facilities and direct access to the M4 and Winnersh Triangle station.',
          yue: '設備齊全嘅現代化酒店，附設康樂設施，連接 M4 公路及 Winnersh Triangle 火車站。',
        },
        mapsUrl:
          'https://www.google.com/maps/search/?api=1&query=Holiday+Inn+Reading+M4+Jct+10+Winnersh',
      },
      {
        id: 'easthampstead-park',
        name: 'Easthampstead Park',
        area: {
          en: 'Peacock Lane, Wokingham',
          yue: 'Wokingham Peacock Lane',
        },
        distance: {
          en: '~3.2 miles · ~10 mins by taxi',
          yue: '約 3.2 英里 · 乘的士約 10 分鐘',
        },
        description: {
          en: 'A Victorian country-house hotel set in tranquil Berkshire parkland just south of Wokingham.',
          yue: '座落於 Wokingham 南面寧靜園林之中嘅維多利亞式莊園酒店。',
        },
        mapsUrl:
          'https://www.google.com/maps/search/?api=1&query=Easthampstead+Park+Wokingham',
      },
    ] as NearbyHotel[],
  },
  faq: {
    // Add more questions and answers here anytime — they render automatically in the FAQ view
    items: [
      {
        id: 'update-rsvp',
        question: {
          en: 'Can I update my RSVP after submitting?',
          yue: '提交回覆之後，仲可以更改資料嗎？',
        },
        answer: {
          en: 'Yes — simply revisit your personal invitation link at any time before 1st May 2027 to update your attendance, dietary notes, or room requests.',
          yue: '可以！只要喺 2027年5月1日 之前重開你嘅專屬邀請連結，就可以隨時更新出席狀況、飲食要求或房間安排。',
        },
      },
      {
        id: 'checkin-baggage',
        question: {
          en: 'When can overnight guests check in to their rooms?',
          yue: '留宿賓客幾點可以辦理入住手續？',
        },
        answer: {
          en: 'Guests are welcome to leave baggage at reception upon arrival. Hotel rooms at Cantley House will be ready from 15:00 so you can check in before the wedding breakfast.',
          yue: '賓客到達時可以先將行李寄存於酒店前台；Cantley House 客房會於下午 15:00 開放入住，方便大家喺婚禮午宴前安頓行李。',
        },
      },
      {
        id: 'overnight-parking',
        question: {
          en: 'Is parking available, and can cars be left overnight?',
          yue: '場地有泊車位嗎？車輛可唔可以停泊過夜？',
        },
        answer: {
          en: 'Yes, complimentary guest parking is available directly on the Cantley House grounds. Cars may be left overnight and collected by 11:00 on Sunday morning.',
          yue: '有，Cantley House 莊園內設有免費賓客泊車位。車輛可以停泊過夜，並於星期日早上 11:00 前取車即可。',
        },
      },
      {
        id: 'pets',
        question: {
          en: 'Are pets welcome?',
          yue: '可以帶寵物出席嗎？',
        },
        answer: {
          en: 'Yes, pets are welcome! Please note that if you are staying overnight at Cantley House, the hotel charges an additional £25 per night for them to stay in your room — just let us know in your room requests on the RSVP form so we can arrange it for you.',
          yue: '歡迎帶同寵物出席！如果你打算喺 Cantley House 留宿，請留意酒店會就寵物入住客房收取每晚額外 £25 費用——記得喺回覆出席（RSVP）表格嘅房間特別要求入面話我哋知，方便我哋為你安排。',
        },
      },
    ] as FaqItem[],
  },
  galleryManifestUrl: '/gallery/manifest.json',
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
