import type { LanguageCode } from './weddingData';

export const UI_COPY = {
  en: {
    languageControlLabel: 'Switch language',
    gate: {
      title: 'Private Wedding Invitation',
      description:
        'Please enter your personal invitation code to view your schedule, venue details, and RSVP.',
      loadingUrl: 'Retrieving your personal invitation…',
      inputLabel: 'Personal Invitation Code',
      inputPlaceholder: 'Enter your personal code',
      submitButton: 'Open Invitation',
      checkingButton: 'Checking Code…',
      emptyCodeError: 'Please enter the personal code from your invitation.',
      linkNotFoundNotice:
        'We could not match that invitation link. Please enter your personal code below.',
      linkNetworkNotice:
        'We could not reach the guest list automatically right now. Please enter your personal code below.',
      codeNotFoundError:
        'We could not find an invitation matching that code. Please check your invitation card and try again.',
      codeNetworkError:
        'We could not verify your invitation code right now. Please try again.',
    },
    hero: {
      welcomePrefix: 'Welcome,',
      welcomeSubtitle:
        'We would love for you to join us at Cantley House to celebrate our wedding day.',
      confirmCta: 'Confirm Your Attendance',
      scheduleCta: 'Order of the Day',
      estateCaption: 'Cantley House Estate · Wokingham, Berkshire',
      theDateLabel: 'The Date',
      theVenueLabel: 'The Venue',
      arrivalLabel: 'Arrival',
      arrivalPrefix: 'From',
    },
    countdown: {
      kicker: 'Counting Down to the Day',
      days: 'Days',
      day: 'Day',
      hours: 'Hours',
      hour: 'Hour',
      minutes: 'Minutes',
      minute: 'Minute',
      seconds: 'Seconds',
      second: 'Second',
      arrived: 'The celebration is here!',
      ariaLabel: 'Countdown to midday on Saturday 14th August 2027',
    },
    gallery: {
      heading: 'Our Journey so far',
      scrollPrevAria: 'Scroll gallery left',
      scrollNextAria: 'Scroll gallery right',
      viewPhotoAria: 'View photo',
      closeLightboxAria: 'Close photo lightbox',
      prevPhotoAria: 'Previous photo',
      nextPhotoAria: 'Next photo',
    },
    dressCode: {
      divider: 'Dress Code',
      heading: 'What to Wear',
      comfortParagraph:
        'Most guests will be in formal wear, though we are happy for you to come in whatever makes you feel comfortable.',
      footwearHeading: 'A Note on Footwear',
      footwearParagraph:
        'Some of the celebration will take place outdoors on the gardens and lawn, so please bear this in mind when choosing your shoes.',
      paletteHeading: 'Our Wedding Colours',
      paletteDescription:
        'Our celebration is styled around cream, gold, and red.',
    },
    timetable: {
      divider: 'Order of the Day',
      heading: 'The Day’s Schedule',
      subtitle:
        'Timings for our celebration at Cantley House.',
    },
    travel: {
      divider: 'Getting There & Accommodation',
      heading: 'Cantley House',
      intro:
        'Set in 50 acres of quiet Berkshire parkland just outside Wokingham, Cantley House is easily reached by train from London Waterloo and Reading, or by car via the M4.',
      openMaps: 'Open in Google Maps',
      mapTitle: 'Map showing Cantley House Hotel, Wokingham, RG40 1JY',
      byTrain: 'By Train',
      walkingHeading: 'Walking from the station',
      byCar: 'By Car & Parking',
      satNavLabel: 'Sat-Nav Postcode:',
      stayingAtVenue: 'Staying at Cantley House',
      overnightAvailable: 'On-site bedrooms available for wedding guests',
    },
    rsvp: {
      divider: 'Kindly Reply',
      deadlinePrefix: 'RSVP by',
      welcomeHeading: 'Welcome,',
      instructions:
        'Please respond for each guest in your party below. You can revisit your personal invitation link at any time to update your details.',
      attendingYes: 'Yes, Attending',
      attendingNo: 'No, Unable',
      dietaryHeading: 'Dietary Requirements for',
      dietaryPlaceholder: 'Any other allergies or dietary notes (optional)',
      dietaryCustomSrLabel: 'Other dietary requirements or allergies for',
      overnightQuestion: 'Staying overnight at Cantley House?',
      overnightSub:
        'On-site bedrooms are available at the venue — let us know if you plan to stay.',
      overnightYes: 'Yes, Staying',
      overnightNo: 'No, Travelling Home',
      emailUpdatesHeading: 'Wedding Updates by Email',
      emailKnownMessage:
        'We will send any wedding updates and reminders to the email address we have on file for your party:',
      emailKnownAddPrompt:
        'Want updates sent to another address as well? Add any additional email addresses below (optional).',
      emailKnownAddToggle: '+ Add another email address',
      emailUnknownMessage:
        'We do not have an email address on file for your party yet. Add one or more email addresses below if you would like to receive wedding updates (optional).',
      emailInputLabel: 'Email address for wedding updates',
      emailInputPlaceholder: 'name@example.com',
      emailAddButton: 'Add',
      emailAdditionalHeading: 'Additional email addresses to include:',
      emailAddedHeading: 'Email addresses for updates:',
      emailRemoveAria: 'Remove email address',
      emailInvalidError: 'Please enter a valid email address.',
      emailDuplicateError: 'That email address is already listed.',
      notesLabel: 'Additional Notes',
      notesHelp:
        'Anything else you would like us to know ahead of the day (optional).',
      notesPlaceholder:
        'e.g. Arrival timing, accessibility needs, or any other message for us...',
      previewFooterNote:
        'Preview mode: submissions show the confirmation state locally.',
      liveFooterNote:
        'Your RSVP saves directly to Thomas & Tiffany’s guest list.',
      submitButton: 'Submit RSVP',
      updateButton: 'Update RSVP',
      submittingButton: 'Sending RSVP…',
      submitFallbackError:
        'We could not save your RSVP right now. Please try again.',
      confirmThankYou: 'Thank You,',
      confirmAttendingBody:
        'Your RSVP has been recorded. We cannot wait to raise a glass with you at Cantley House on Saturday 14th August 2027.',
      confirmDeclineBody:
        'Your RSVP has been recorded. We are so sorry you cannot join us, and we will be thinking of you on the day.',
      confirmSimulatedNote:
        'Preview mode active — this submission was simulated locally without modifying your live spreadsheet.',
      summaryHeading: 'Summary of Your Response',
      summaryDietaryLabel: 'Dietary:',
      summaryOvernightLabel: 'Staying overnight:',
      summaryYes: 'Yes',
      summaryNo: 'No',
      summaryAttendingBadge: 'Joyfully Attending',
      summaryDeclineBadge: 'Unable to Attend',
      summaryEmailsLabel: 'Wedding updates sent to:',
      summaryNotesLabel: 'Additional notes:',
      addToCalendar: 'Add to Calendar (.ics)',
      editRsvp: 'Update RSVP',
      attendanceGroupAria: 'Attendance for',
      overnightGroupAria: 'Overnight stay at venue for',
    },
    footer: {
      backToTop: 'Back to top',
      openPreviewTools: 'Open preview tools',
    },
  },
  yue: {
    languageControlLabel: '切換語言',
    gate: {
      title: '私人婚禮邀請',
      description:
        '請輸入你嘅專屬邀請碼，查閱你嘅當日行程、場地交通資料及回覆出席。',
      loadingUrl: '正在讀取你嘅專屬邀請函…',
      inputLabel: '專屬邀請碼',
      inputPlaceholder: '請輸入你嘅專屬邀請碼',
      submitButton: '開啟邀請函',
      checkingButton: '核對邀請碼…',
      emptyCodeError: '請輸入邀請卡上面嘅專屬邀請碼。',
      linkNotFoundNotice:
        '未能配對呢條邀請連結，請喺下方手動輸入你嘅專屬邀請碼。',
      linkNetworkNotice:
        '暫時未能自動連接賓客名單，請喺下方輸入你嘅專屬邀請碼再試。',
      codeNotFoundError:
        '搵唔到符合呢個邀請碼嘅記錄，請核對你嘅邀請卡後再試一次。',
      codeNetworkError: '暫時未能核實邀請碼，請稍後再試。',
    },
    hero: {
      welcomePrefix: '歡迎蒞臨，',
      welcomeSubtitle:
        '誠意邀請你蒞臨 Cantley House，同我哋一齊慶祝呢個特別嘅日子。',
      confirmCta: '回覆出席（RSVP）',
      scheduleCta: '當日行程',
      estateCaption: 'Cantley House 莊園 · 伯克郡 Wokingham',
      theDateLabel: '婚禮日期',
      theVenueLabel: '婚禮場地',
      arrivalLabel: '蒞臨時間',
      arrivalPrefix: '由',
    },
    countdown: {
      kicker: '婚禮倒數',
      days: '日',
      day: '日',
      hours: '小時',
      hour: '小時',
      minutes: '分鐘',
      minute: '分鐘',
      seconds: '秒',
      second: '秒',
      arrived: '大喜日子已經到臨！',
      ariaLabel: '距離 2027年8月14日正午十二時婚禮倒數',
    },
    gallery: {
      heading: '我哋嘅旅程',
      scrollPrevAria: '向左捲動相簿',
      scrollNextAria: '向右捲動相簿',
      viewPhotoAria: '放大相片',
      closeLightboxAria: '關閉相片檢視',
      prevPhotoAria: '上一張相片',
      nextPhotoAria: '下一張相片',
    },
    dressCode: {
      divider: '服裝建議',
      heading: '當日衣著',
      comfortParagraph:
        '大部分賓客當日都會穿著正式禮服，不過我哋最希望你著得自在舒服，按自己最舒適嘅打扮出席就已經好好。',
      footwearHeading: '鞋履提示',
      footwearParagraph:
        '部分慶祝活動會喺戶外花園同草地進行，揀鞋嘅時候可以留意返方便行草地嘅款式。',
      paletteHeading: '婚禮主題色調',
      paletteDescription:
        '我哋嘅婚禮以米白色、金色同紅色作為主題色調。',
    },
    timetable: {
      divider: '當日行程',
      heading: '婚禮時間表',
      subtitle: '當日喺 Cantley House 嘅慶典安排。',
    },
    travel: {
      divider: '交通及住宿',
      heading: '前往 Cantley House',
      intro:
        'Cantley House 座落於 Wokingham 市郊 50 英畝寧靜嘅伯克郡園林之中，無論由倫敦 Waterloo、Reading 乘火車，定係經 M4 公路自駕前往都非常方便。',
      openMaps: '喺 Google 地圖開啟',
      mapTitle: 'Cantley House Hotel（Wokingham, RG40 1JY）地圖',
      byTrain: '乘搭火車',
      walkingHeading: '由火車站步行前往',
      byCar: '自駕及泊車',
      satNavLabel: '導航郵編：',
      stayingAtVenue: '莊園留宿',
      overnightAvailable: '場地內設有婚禮賓客客房',
    },
    rsvp: {
      divider: '敬請賜覆',
      deadlinePrefix: '敬請於以下日期前回覆：',
      welcomeHeading: '歡迎，',
      instructions:
        '請為你名單中每一位賓客填寫出席資料。你亦可以隨時重開專屬連結更新回覆。',
      attendingYes: '準時出席',
      attendingNo: '未能出席',
      dietaryHeading: '飲食特別要求：',
      dietaryPlaceholder: '其他食物敏感或特別飲食備註（選填）',
      dietaryCustomSrLabel: '其他食物敏感或飲食備註：',
      overnightQuestion: '當晚會唔會留宿 Cantley House？',
      overnightSub: '場地設有客房供賓客留宿，請話我哋知你會唔會過夜。',
      overnightYes: '會留宿場地',
      overnightNo: '唔留宿／自行返程',
      emailUpdatesHeading: '電郵接收婚禮最新資訊',
      emailKnownMessage: '我哋會將婚禮最新消息同提醒發送到你已登記嘅電郵地址：',
      emailKnownAddPrompt:
        '如果想同時發送到其他電郵地址，可以喺下方新增（選填）。',
      emailKnownAddToggle: '+ 新增其他電郵地址',
      emailUnknownMessage:
        '我哋暫時未有你嘅電郵地址。如果你想接收婚禮最新安排同提醒，可以喺下方新增一個或多個電郵地址（選填）。',
      emailInputLabel: '接收婚禮資訊嘅電郵地址',
      emailInputPlaceholder: 'name@example.com',
      emailAddButton: '新增',
      emailAdditionalHeading: '額外接收更新嘅電郵地址：',
      emailAddedHeading: '將會接收更新嘅電郵地址：',
      emailRemoveAria: '移除電郵地址',
      emailInvalidError: '請輸入有效嘅電郵地址。',
      emailDuplicateError: '呢個電郵地址已經喺名單入面。',
      notesLabel: '其他備註',
      notesHelp: '如有任何其他事項想通知我哋，歡迎喺度留言（選填）。',
      notesPlaceholder: '例如：預計到達時間、無障礙需要，或任何想同我哋講嘅說話…',
      previewFooterNote: '預覽模式：提交只會喺本地顯示確認畫面，唔會寫入試算表。',
      liveFooterNote: '你嘅回覆會直接儲存到 Thomas & Tiffany 嘅賓客名單。',
      submitButton: '提交回覆',
      updateButton: '更新回覆',
      submittingButton: '正在傳送回覆…',
      submitFallbackError: '暫時未能儲存你嘅回覆，請再試一次。',
      confirmThankYou: '多謝你，',
      confirmAttendingBody:
        '我哋已經收到你嘅回覆！好期待 2027年8月14日（星期六）喺 Cantley House 同你舉杯慶祝。',
      confirmDeclineBody:
        '我哋已經收到你嘅回覆。好可惜你當日未能出席，我哋會將你嘅祝福記喺心入面。',
      confirmSimulatedNote:
        '現正處於預覽模式——是次提交僅作本地示範，並無更改正式試算表。',
      summaryHeading: '你嘅回覆摘要',
      summaryDietaryLabel: '飲食要求：',
      summaryOvernightLabel: '場地留宿：',
      summaryYes: '是',
      summaryNo: '否',
      summaryAttendingBadge: '欣然出席',
      summaryDeclineBadge: '未能出席',
      summaryEmailsLabel: '婚禮更新將發送到：',
      summaryNotesLabel: '其他備註：',
      addToCalendar: '加入日曆 (.ics)',
      editRsvp: '更改回覆',
      attendanceGroupAria: '出席意願：',
      overnightGroupAria: '場地留宿選擇：',
    },
    footer: {
      backToTop: '返回頂部',
      openPreviewTools: '開啟預覽工具',
    },
  },
} as const;

export function getCopy(lang: LanguageCode) {
  return UI_COPY[lang];
}
