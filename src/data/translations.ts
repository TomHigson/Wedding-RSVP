import type { LanguageCode } from './weddingData';

export const UI_COPY = {
  en: {
    languageControlLabel: 'Switch language',
    nav: {
      ariaLabel: 'Primary navigation',
      menuButton: 'Menu',
      closeMenu: 'Close menu',
      brandAria: 'Go to Welcome',
      switchToOtherLang: '廣東話',
      languageLabel: 'Language',
      previousView: 'Previous',
      nextView: 'Next',
      views: {
        welcome: 'Welcome',
        schedule: 'The Day',
        travel: 'Travel',
        story: 'Our Story',
        faq: 'FAQ',
        rsvp: 'RSVP',
      },
    },
    welcomeCta: {
      rsvpButton: 'Kindly Reply (RSVP)',
    },
    gate: {
      invitationLine: 'request the pleasure of your company',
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
      estateCaption: 'Cantley House Estate · Wokingham, Berkshire',
      personalNote:
        'Nothing would make us happier than to declare the rest of our lives together surrounded by the people we love, raising a glass, and dancing the night away.',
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
      divider: 'Our Story in Photographs',
      heading: 'Our Journey So Far',
      introParagraph:
        'Whether we see you every week or haven’t caught up in years, we wanted to share a little window into our lives together before we all gather at Cantley House. Here’s a flavour of our favourite adventures, quiet everyday moments, and a few of the wonderful people you’ll meet on the day.',
      photoSingular: 'photo',
      photoPlural: 'photos',
      galleryNavAria: 'Jump to a photo gallery',
      jumpToGalleryLabel: 'Jump to gallery',
      closeGalleryNavAria: 'Close gallery list',
      tapHint: 'Tap any photograph to open full screen',
      viewPhotoAria: 'View photo',
      closeLightboxAria: 'Close photo lightbox',
      prevPhotoAria: 'Previous photo',
      nextPhotoAria: 'Next photo',
      emptyGallery: 'Photographs for this gallery are coming soon.',
    },
    dressCode: {
      divider: 'Dress Code',
      heading: 'What to Wear',
      comfortParagraph:
        'Most guests will be in formal wear, though we are happy for you to come in whatever makes you feel comfortable.',
      footwearHeading: 'A Note on Footwear',
      footwearParagraph:
        'Some of the celebration will take place in the gardens and on the lawn, so please bear this in mind when choosing your shoes.',
      paletteHeading: 'Our Wedding Colours',
      paletteDescription:
        'Please wear whatever colours you feel most comfortable in — though if you would like to match our wedding colours, our celebration is styled around cream, red, and gold.',
    },
    gifts: {
      divider: 'Gifts',
      heading: 'Wedding Gifts',
      body: 'The pleasure of your company is all that we request. However, for those who insist, a contribution towards our honeymoon fund would be deeply appreciated.',
      ctaLabel: 'Contribute to Our Honeymoon Fund',
      comingSoonNote: 'Honeymoon fund link coming soon.',
    },
    timetable: {
      divider: 'Order of the Day',
      heading: 'The Day’s Schedule',
      subtitle:
        'Timings for our celebration at Cantley House.',
    },
    travel: {
      divider: 'Getting There',
      heading: 'Cantley House',
      intro:
        'Set in 50 acres of quiet Berkshire parkland just outside Wokingham, Cantley House is easily reached by train from London Waterloo and Reading, or by car via the M4.',
      openMaps: 'Open in Google Maps',
      mapTitle: 'Map showing Cantley House Hotel, Wokingham, RG40 1JY',
      byTrain: 'By Train',
      walkingHeading: 'Walking from the station',
      byCar: 'By Car & Parking',
      satNavLabel: 'Sat-Nav Postcode:',
      taxisHeading: 'Local Taxis & Carriages',
    },
    rsvp: {
      divider: 'Kindly Reply',
      deadlinePrefix: 'RSVP by',
      welcomeHeading: 'Dear',
      instructions:
        'Please respond for each guest in your party below. You can revisit your personal invitation link at any time to update your details.',
      attendingYes: 'Yes, Attending',
      attendingNo: 'No, Unable',
      dietaryHeading: 'Dietary Requirements for',
      dietaryCustomLabel: 'Other allergies or dietary notes (optional)',
      dietaryPlaceholder: 'Type any other allergies or dietary notes...',
      dietaryCustomSrLabel: 'Other dietary requirements or allergies for',
      overnightHeading: 'Staying Overnight at Cantley House',
      overnightRateHighlight:
        'We have arranged a special wedding guest rate of £120 per room for the night of Saturday 14th August 2027 — breakfast the next morning is included with all rooms.',
      overnightPaymentNote:
        'Please do not book directly through the hotel — let us know below and pay us directly so we can arrange your room(s) for you.',
      overnightQuestion: 'Would you like room(s) at Cantley House?',
      overnightYes: 'Yes, Staying',
      overnightNo: 'No, Not Staying',
      overnightGroupAria: 'Staying overnight at Cantley House',
      roomsNeededLabel: 'How many rooms will you need?',
      roomsDecreaseAria: 'Decrease number of rooms',
      roomsIncreaseAria: 'Increase number of rooms',
      extraBedsLabel: 'Extra beds needed (optional)',
      extraBedsHelp: 'Up to 2 extra beds per room · £25 per extra bed',
      extraBedsDecreaseAria: 'Decrease number of extra beds',
      extraBedsIncreaseAria: 'Increase number of extra beds',
      roomRequestsLabel: 'Room requests (optional)',
      roomRequestsHelp:
        'Select any preferences below or add your own notes — we will do our best to accommodate your requests.',
      roomRequestsCustomLabel: 'Other room requests (optional)',
      roomRequestsPlaceholder:
        'e.g. Ground floor room, adjoining rooms, or any other preferences...',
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
      summaryOvernightLabel: 'Cantley House stay:',
      summaryRoomsSingular: 'room',
      summaryRoomsPlural: 'rooms',
      summaryRoomRequestsLabel: 'Room requests:',
      summaryNotStaying: 'Not staying overnight',
      summaryYes: 'Yes',
      summaryNo: 'No',
      summaryAttendingBadge: 'Joyfully Attending',
      summaryDeclineBadge: 'Unable to Attend',
      summaryEmailsLabel: 'Wedding updates sent to:',
      summaryNotesLabel: 'Additional notes:',
      addToCalendar: 'Add to Calendar (.ics)',
      editRsvp: 'Update RSVP',
      attendanceGroupAria: 'Attendance for',
      reactionAttending: "We can't wait to celebrate with you!",
      reactionNotAttending:
        "So sorry you can't make it! You'll be missed on the day. Let's celebrate together another time.",
    },
    faq: {
      divider: 'Questions & Details',
      heading: 'Frequently Asked Questions',
      intro:
        'Everything you need to plan your weekend at Cantley House — from what to wear and wedding gifts to staying overnight.',
      jumpNavAria: 'Jump to FAQ section',
      jumpDressCode: 'Dress Code',
      jumpGifts: 'Gifts',
      jumpCantleyStay: 'Cantley House Stay',
      jumpOtherHotels: 'Other Hotels',
      jumpMoreQuestions: 'More Questions',
      stayDivider: 'Accommodation',
      stayHeading: 'Staying at Cantley House',
      stayIntro:
        'We would love for you to wake up at the estate with us the morning after the celebration.',
      stayRateLabel: 'Wedding Guest Rate',
      stayRateValue: '£120 per room',
      stayRateDetail:
        'For the night of Saturday 14th August 2027 — breakfast on Sunday morning at 10:00 is included with all rooms.',
      stayBedsLabel: 'Rooms & Additional Beds',
      stayBedsDetail:
        'Rooms come with double beds, and additional beds can be added for £25 per bed.',
      stayCheckInLabel: 'Baggage & Check-In',
      stayCheckInDetail:
        'Leave your bags at reception upon arrival; rooms are available from 15:00 before the wedding breakfast.',
      stayCheckInLabelEvening: 'Check-In',
      stayCheckInDetailEvening:
        'Rooms are available from 15:00, so overnight guests can check straight in upon arrival.',
      stayBookingNoteHeading: 'How to Reserve Your Room',
      stayBookingNote:
        'Please do not book directly through the hotel — let us know on your RSVP and pay us directly so we can arrange your room(s) for you.',
      stayRsvpCta: 'Request Rooms on Your RSVP',
      otherHotelsDivider: 'Nearby Stays',
      otherHotelsHeading: 'Other Hotel Options',
      otherHotelsIntro:
        'We’d love you to stay with us at Cantley House if possible, though if you prefer to arrange your own stay nearby — or if rooms at Cantley House fill up — there are alternative hotels within a taxi ride of the venue.',
      otherHotelsDirectNote:
        'Please book any of these nearby hotels directly with the property.',
      viewOnMaps: 'View on Google Maps',
      moreQuestionsDivider: 'Good to Know',
      moreQuestionsHeading: 'More Questions',
      moreQuestionsIntro:
        'A few quick answers to common questions — we will continue adding more helpful details here as the day approaches.',
    },
    footer: {
      backToTop: 'Back to top',
      openPreviewTools: 'Open preview tools',
    },
  },
  yue: {
    languageControlLabel: '切換語言',
    nav: {
      ariaLabel: '主導覽選單',
      menuButton: '選單',
      closeMenu: '關閉選單',
      brandAria: '返回歡迎頁',
      switchToOtherLang: 'English',
      languageLabel: '語言',
      previousView: '上一頁',
      nextView: '下一頁',
      views: {
        welcome: '歡迎',
        schedule: '當日行程',
        travel: '交通指南',
        story: '我哋嘅故事',
        faq: '常見問題',
        rsvp: '回覆出席',
      },
    },
    welcomeCta: {
      rsvpButton: '敬請賜覆（回覆出席）',
    },
    gate: {
      invitationLine: '敬請撥冗光臨，同證良緣',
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
      estateCaption: 'Cantley House 莊園 · 伯克郡 Wokingham',
      personalNote:
        '能夠喺各位摯愛親友嘅見證同陪伴下，共同許下相伴一生嘅承諾，一齊舉杯暢飲、盡情起舞，就係我哋最幸福嘅事。',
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
      divider: '光影故事',
      heading: '我哋嘅旅程',
      introParagraph:
        '無論我哋經常見面，定係好耐冇聚過，喺大家齊集 Cantley House 慶祝之前，我哋都好想同大家分享一下我哋一齊生活嘅點滴。以下收錄咗我哋最珍貴嘅旅程、平凡又溫暖嘅日常，仲有幾位婚禮當日會同大家一齊慶祝嘅親友。',
      photoSingular: '張相片',
      photoPlural: '張相片',
      galleryNavAria: '跳至相簿分類',
      jumpToGalleryLabel: '跳至相簿',
      closeGalleryNavAria: '關閉相簿選單',
      tapHint: '點擊任何相片即可全螢幕放大瀏覽',
      viewPhotoAria: '放大相片',
      closeLightboxAria: '關閉相片檢視',
      prevPhotoAria: '上一張相片',
      nextPhotoAria: '下一張相片',
      emptyGallery: '此相簿嘅相片即將上載。',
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
        '歡迎你穿著任何令你覺得自在舒服嘅顏色——如果你希望配合婚禮主題色調，我哋嘅婚禮係以米白色、紅色同金色為主。',
    },
    gifts: {
      divider: '賀禮心意',
      heading: '婚禮賀禮',
      body: '各位親友能夠撥冗蒞臨，已經係我哋最珍貴嘅禮物。如果你仍然希望送上一份心意，我哋會非常感激你對我哋蜜月基金嘅支持。',
      ctaLabel: '支持我哋嘅蜜月基金',
      comingSoonNote: '蜜月基金連結即將公佈。',
    },
    timetable: {
      divider: '當日行程',
      heading: '婚禮時間表',
      subtitle: '當日喺 Cantley House 嘅慶典安排。',
    },
    travel: {
      divider: '交通指南',
      heading: '前往 Cantley House',
      intro:
        'Cantley House 座落於 Wokingham 市郊 50 英畝寧靜嘅伯克郡園林之中，無論由倫敦 Waterloo、Reading 乘火車，定係經 M4 公路自駕前往都非常方便。',
      openMaps: '喺 Google 地圖開啟',
      mapTitle: 'Cantley House Hotel（Wokingham, RG40 1JY）地圖',
      byTrain: '乘搭火車',
      walkingHeading: '由火車站步行前往',
      byCar: '自駕及泊車',
      satNavLabel: '導航郵編：',
      taxisHeading: '本地的士及回程安排',
    },
    rsvp: {
      divider: '敬請賜覆',
      deadlinePrefix: '敬請於以下日期前回覆：',
      welcomeHeading: '親愛嘅',
      instructions:
        '請為你名單中每一位賓客填寫出席資料。你亦可以隨時重開專屬連結更新回覆。',
      attendingYes: '準時出席',
      attendingNo: '未能出席',
      dietaryHeading: '飲食特別要求：',
      dietaryCustomLabel: '其他食物敏感或飲食備註（選填）',
      dietaryPlaceholder: '請輸入其他食物敏感或特別飲食要求…',
      dietaryCustomSrLabel: '其他食物敏感或飲食備註：',
      overnightHeading: '留宿 Cantley House',
      overnightRateHighlight:
        '我哋已經為婚禮賓客爭取到婚禮當晚（2027年8月14日星期六）特別優惠房價，每間房 £120，房價已包括翌日早餐。',
      overnightPaymentNote:
        '請唔好直接經酒店預訂——請喺下方話我哋知並直接付款俾我哋，方便我哋為你統一安排房間。',
      overnightQuestion: '你哋需要預訂 Cantley House 客房嗎？',
      overnightYes: '會留宿場地',
      overnightNo: '唔需要留宿',
      overnightGroupAria: '留宿 Cantley House 選擇',
      roomsNeededLabel: '需要幾多間房？',
      roomsDecreaseAria: '減少房間數目',
      roomsIncreaseAria: '增加房間數目',
      extraBedsLabel: '需要加床嗎？（選填）',
      extraBedsHelp: '每間房最多可加 2 張床 · 每張加床 £25',
      extraBedsDecreaseAria: '減少加床數目',
      extraBedsIncreaseAria: '增加加床數目',
      roomRequestsLabel: '房間特別要求（選填）',
      roomRequestsHelp:
        '請揀選以下任何房間偏好或補充其他需要——我哋會盡力為你安排。',
      roomRequestsCustomLabel: '其他房間要求（選填）',
      roomRequestsPlaceholder:
        '例如：希望地下樓層、相鄰房間，或其他特別需要…',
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
      summaryOvernightLabel: 'Cantley House 留宿：',
      summaryRoomsSingular: '間房',
      summaryRoomsPlural: '間房',
      summaryRoomRequestsLabel: '房間要求：',
      summaryNotStaying: '唔留宿',
      summaryYes: '是',
      summaryNo: '否',
      summaryAttendingBadge: '欣然出席',
      summaryDeclineBadge: '未能出席',
      summaryEmailsLabel: '婚禮更新將發送到：',
      summaryNotesLabel: '其他備註：',
      addToCalendar: '加入日曆 (.ics)',
      editRsvp: '更改回覆',
      attendanceGroupAria: '出席意願：',
      reactionAttending: '我哋急不及待想同你一齊慶祝！',
      reactionNotAttending:
        '好可惜你當日未能出席，我哋當日一定會掛住你！遲啲再約時間一齊慶祝啦。',
    },
    faq: {
      divider: '常見問題與詳情',
      heading: '常見問題',
      intro:
        '喺呢度可以搵到參加 Cantley House 婚禮週末嘅所有實用資訊——由當日衣著、賀禮心意，以至住宿同附近酒店選擇。',
      jumpNavAria: '跳至常見問題分類',
      jumpDressCode: '服裝建議',
      jumpGifts: '賀禮心意',
      jumpCantleyStay: '留宿 Cantley House',
      jumpOtherHotels: '其他酒店',
      jumpMoreQuestions: '更多問題',
      stayDivider: '住宿安排',
      stayHeading: '留宿 Cantley House',
      stayIntro:
        '我哋好期待婚禮翌日早上同大家喺莊園一齊享用早餐。',
      stayRateLabel: '婚禮賓客優惠房價',
      stayRateValue: '每間房 £120',
      stayRateDetail:
        '適用於 2027年8月14日（星期六）晚——房價已包括星期日早上 10:00 早餐。',
      stayBedsLabel: '房型及加床',
      stayBedsDetail:
        '所有客房均設雙人床，如有需要可加床，每張加床 £25。',
      stayCheckInLabel: '行李寄存及入住時間',
      stayCheckInDetail:
        '到達時可先將行李寄存於前台；客房會於 15:00 開放入住，方便大家喺婚禮午宴前安頓。',
      stayCheckInLabelEvening: '入住時間',
      stayCheckInDetailEvening:
        '客房由 15:00 起開放入住，留宿賓客到達時可以直接辦理入住手續。',
      stayBookingNoteHeading: '預訂方法',
      stayBookingNote:
        '請唔好直接經酒店預訂——請喺回覆出席（RSVP）表格話我哋知並直接付款俾我哋，方便我哋為你統一安排房間。',
      stayRsvpCta: '前往回覆出席預訂房間',
      otherHotelsDivider: '附近其他酒店',
      otherHotelsHeading: '其他酒店選擇',
      otherHotelsIntro:
        '如果可以嘅話，我哋非常希望你哋同我哋一齊留宿 Cantley House；不過如果你想自行安排附近住宿，又或者 Cantley House 客房額滿，場地附近亦有其他酒店選擇，乘搭的士即可到達。',
      otherHotelsDirectNote:
        '以上附近酒店請直接向各酒店預訂。',
      viewOnMaps: '喺 Google 地圖查看',
      moreQuestionsDivider: '實用資訊',
      moreQuestionsHeading: '更多問題',
      moreQuestionsIntro:
        '以下係幾條常見問題嘅簡短解答——隨住婚禮日子臨近，我哋會繼續喺度補充更多實用資料。',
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
