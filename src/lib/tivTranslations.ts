import { Language } from '../types';

export const fullTivTranslations = {
  // News Ticker
  updatesBadge: 'Loho u He',
  readNoticeShort: 'Ôr',

  // Category labels
  categories: {
    All: 'Cii',
    Advert: 'Loho u Mkohol',
    Conference: 'Mkohol',
    'Urgent Prayer': 'Msen u Fiaa',
    Outreach: 'Tom u Field',
    General: 'Kwagh u Cii',
    Tract: 'Tract (Ngeren)',
    Book: 'Takerada',
    Article: 'Ngeren u Taver',
    Journal: 'Jonal',
    'Audio Sermon': 'Itesen sha Audio',
    'Video Message': 'Itesen sha Video',
    'Photo Archive': 'Ufoto',
    Membership: 'M-lu Or u GGMI',
    'Outreach & Giving': 'Tom u Field & Iyua',
    'Medical Mission': 'Tom u Twer',
  } as Record<string, string>,

  // Hero Section
  heroEyebrow: 'Global Gospel Missions Initiative (GGMI)',
  heroTitleStart: 'Pasen Kristu,',
  heroTitleHighlight: 'Gemin Uma u Ior,',
  heroTitleEnd: 'Zaan He Ityar i I Lu A Ungwa Ga Yô.',
  heroSubtitle:
    'Ka nongo u pasen Loho u Dedoo u mba Kristu cii u i ver sha u pasen Loho u Dedoo sha tar cii sha mkohol u he agar a ken toho, twer u gbilin, ngeren takeda sha Zwa Tiv man Zwa Buter, man m-tese mbahenen sha ci u sunda u tartor u Aôndo.',
  metricSoulsLabel: 'Ior Mba I Ar A Ve',
  metricVillagesLabel: 'Agar a Ken Toho',
  metricFreeLabel: 'Ngeren & Twer Gbilin',
  metricFreeValue: '100% Gbilin',
  ctaConference: 'Nger Iti Sha Mkohol',
  ctaMember: 'Va Lu Or u GGMI',
  ctaDonate: 'Sugh Tom u Mission',
  hotlineLabel: 'Waye u Msen & Tom u Mission Ayange Cii',
  callDeskTitle: 'Yila Office u GGMI',
  primaryMissionsLine: 'Waye u Tom u Mission u Hiii',
  prayerCounselingLine: 'Waye u Msen & M-washan',
  chatWhatsapp: 'Lam sha WhatsApp',
  heroDailyDevotional: 'M-ôr u Aôndo u Ayange Cii',
  audioTag: 'Audio',
  byAuthorPrefix: 'Sha Ikyegh ki:',
  readWordBtn: 'Ôr Kwaghôron',
  quickRepoTitle: 'Ijiir i Ngeren & Media u Loho u Dedoo',
  quickRepoSub: 'Ngeren, Itakeda, man Itesen sha Zwa Tiv & Zwa Buter Gbilin',
  browseHubBtn: 'Bugh Ijiir',
  featuredNoticeBadge: 'Loho u Hemban',
  officialInvitation: 'Loho u Lôhôn Ior',
  themeLabel: 'Itinekwagh:',
  dateLabel: 'Ayange',
  venueLabel: 'Ijiir',
  readFullNoticeBtn: 'Ôr Loho Ne Cii',
  infoUpdatesTitle: 'Loho & M-pase u He',
  infoUpdatesSub: 'Akaaôron a he man loho u msen sha field',
  updatesCountSuffix: 'Loho',
  noUpdatesFallback: 'Keghen loho u he u GGMI, msen u fiaa, man ripoto u tom u field.',
  secretariatUpdates: 'Loho u Secretariat u GGMI',
  allEventsBtn: 'Mkohol Cii',

  // About Section
  aboutEyebrow: 'Sha Ci u GGMI',
  aboutHeading: 'Tom Wase, M-nenge Wase, man M-lu Wase',
  aboutSubtitle:
    'Global Gospel Missions Initiative (GGMI) ka nongo u Jijingi u Aôndo a hemen sha ci u pasen Loho u Dedoo u Yesu Kristu cii he ityar sha tar cii.',
  visionTitle: 'M-nenge Wase',
  visionBody:
    'Sha u nengen hanma ijiir, ikurior, man zwa u i lu a ungwa Loho u Dedoo ga yô, i iv a mfe u myom u Yesu Kristu, i ver ve sha m-shungur u Bibilo, man i na ve tahav mbu geman mbahenen zan zan Kristu una hide.',
  visionBadge: 'Pasen Loho u Dedoo Cii A M-cighir Ga',
  missionTitle: 'Tom Wase',
  missionBody:
    'Sha u pasen Loho u Dedoo sha taver sha mkohol u ken igyar, ngeren man karen ngeren mbu Loho u Dedoo gbilin, eren tom u twer man m-washan, man tesen mba-er-tom sha ci u tom u mission u he ikumbur.',
  missionBadge: 'Pasen Loho • Tesen Mbahenen • Mhôônom',
  pillarsHeading: 'Atine a Tom a Hemen',
  pillarsSub: 'Er GGMI a eren Tom u Hemban u Ter ayange ayange yô',
  activitiesEyebrow: 'Tom u Pasen Loho & M-taver Ior',
  activitiesHeading: 'Tom u Field & Akaa a Washan Ior',
  activitiesSub: 'Tom u kohol uma cii: ken jijingi, hen m-hen, sha gbang-iyol, man sha kwaghaôndo he agar a ken toho',

  pillars: [
    {
      title: 'Ngeren & M-pase u Loho u Dedoo',
      description:
        'Eren, gberen, man karen ngeren mbu Loho u Dedoo (er "Msen Sha Ci u Myom" sha Zwa Tiv), jonal, itakeda, itesen sha audio, man video sha Naigeria man ityar igenegh.',
    },
    {
      title: 'Tom u Twer & Mhôônom Ken Toho',
      description:
        'Kohol tom u pavin ior gbilin, nengen angev, man m-washan u gbang-iyol a mkohol u pasen Loho u Dedoo sha u sôron or cii.',
    },
    {
      title: 'M-tese Mbahenen & Mkohol u Inyom',
      description:
        'Eren mkohol u tar cii hanma inyom a iyou-henen sha Zwa Tiv man Zwa Buter, taver mba-nan-jighjigh, agumaior, man mbatômôv sha uma u tartor u Aôndo.',
    },
    {
      title: 'Veren Mba-nongo mba He Sha Tar',
      description:
        'Tindin mba pasen loho he ajiir a i lu a ungwa Kristu ga yô, veren adabiyô a vesen iyol ve, man shilen mbahemban mba he ijiir la.',
    },
  ],

  activities: [
    {
      title: 'Pasen Loho Or a Or',
      description: 'Keren uma u or môm môm, zaan sha uya man pasen Loho u Dedoo jighilii.',
    },
    {
      title: 'Tesen Ufoto mba Loho u Dedoo Tuugh',
      description: 'Tesen ufoto mba Yesu ken igyar he agar a ken toho sha u kohol ikpelaior man pasen Kristu.',
    },
    {
      title: 'Iyou-henen i Mbahenen & M-kura',
      description: 'Yesen mba ve gema imaagh he m-hen u Bibilo, msen, man m-zan hemen ken Kristu.',
    },
    {
      title: 'Tesen Tom u Ave & Kpenga',
      description: 'Tesen tom u ave, kasua, man igbinda i keren kwagh sha tseeneke.',
    },
    {
      title: 'Pasen Loho Hen Mbayev',
      description: 'Mkombo u Bibilo u mbayev, iyou-henen i ahumbe, man m-washan agumaior.',
    },
    {
      title: 'Tom u Twer Gbilin',
      description: 'Nengen angev gbilin, pavin ior, karen angev, man nan icigh gbilin.',
    },
    {
      title: 'Tom u Sule & M-taver Inyaregh',
      description: 'Washan mba sule a ishange i dedoo, igbinda i he, man kohol tom u sule.',
    },
    {
      title: 'Iyou-henen i Mbaganden (Ôron & Ngeren)',
      description: 'Tesen mbaganden u ôron man ngeren sha Zwa Tiv man Zwa Buter sha u vea ôr Ruamabera.',
    },
    {
      title: 'Tom u Mhôônom & M-washan',
      description: 'Nan kwaghyan, ikyondo, itakeda i makeranta, man m-washan u fiaa hen icombor i ken toho.',
    },
  ],

  // Devotionals
  copyBtn: 'Copy',
  copiedBtn: 'I Copy',
  archiveHeading: 'M-nger u Aond Oron Mbagenev',

  // Repository Section
  repoEyebrow: 'Ijiir i Ngeren & Media u Loho u Dedoo',
  repoHeading: 'Tôô Ngeren Mbu Loho u Dedoo Gbilin',
  repoSub:
    'Nenge, ôr, ungwa, man tôô ngeren (sha Zwa Tiv & Zwa Buter), itakeda, jonal, itesen sha audio, man video u tom u mission gbilin.',
  repoSearchPlaceholder: 'Ker ngeren, loho u myom sha Zwa Tiv, itakeda, itesen...',
  repoLangLabel: 'Zwa:',
  repoAllLanguages: 'Ijwa Cii',
  repoCountSuffix: 'Ngeren',
  repoAuthorLabel: 'Or-ngeren / Ijiir',
  repoDownloadBtn: 'Tôô',
  repoSavedBtn: 'I Kôr',
  repoEmptyTitle: 'I zua a ngeren môm ga',
  repoEmptySub: 'Keren sha iti igenegh shin gema ijiir i tsuan la.',

  // Outreach Reports
  reportsEyebrow: 'Tom u Mission & Ripoto u Field',
  reportsHeading: 'M-pase u Tom u Field u GGMI',
  reportsSub:
    'Ripoto u ior mba ve ngohol Kristu, twer u pavin ior, Bibilo i i kare, man agar a ken toho a a gem yô.',
  statSouls: 'Ior Mba I Ar A Ve',
  statConversions: 'Mba Ve Gema Imaagh',
  statMedical: 'Mba I Er Ve Twer',
  statBibles: 'Bibilo & Ngeren',
  coverageAreaLabel: 'Ajiir a I Er Tom:',
  crusadeTabSuffix: 'Mkohol',
  outreachSummaryTitle: 'M-pase u Ripoto u Outreach',
  statMedicalPatients: 'Mbaangev mba Twer',
  statBaptisms: 'Batisema u Mngerem',
  fieldTestimonialsTitle: 'Shiada u Ken Field',
  fieldGalleryTitle: 'Ufoto mba Ken Field',
  fieldHighlightFallback: 'Foto u Tom u Field',

  // Leadership Section
  leadershipEyebrow: 'Mbahemban & Utor mba GGMI',
  leadershipHeading: 'Mbahemban & Mba-nengen sha Tom (Trustees)',
  leadershipSub:
    'Mbatômôv mba cian Aôndo, mbaapostoli, man mbahemban mba ve lu hemen Global Gospel Missions Initiative sha mimi man m-shungur.',
  trusteeBadge: 'Trustee u GGMI',

  // Virtual Events Section
  eventsEyebrow: 'Mkohol sha Intanet & M-nôngu Live',
  eventsHeading: 'Kohol a GGMI Live',
  eventsSub:
    'Lu ker mkohol u msen u tuugh man mkohol u tar cii sha Zoom, Microsoft Teams, YouTube, man Facebook.',
  upcomingEventLabel: 'Mkohol u Van',
  countdownBadge: 'Ayange a Shien',
  daysLabel: 'Ayange',
  hoursLabel: 'Ahwa',
  minsLabel: 'Miniti',
  secsLabel: 'Sekendi',
  registerEventBtn: 'Nger Iti Sha Mkohol Ne Hegen',
  virtualLinksTitle: 'Ulink mba Mkohol sha Intanet',
  virtualLinksSub: 'Za nyôr mkohol wase u msen man m-hen u Bibilo sha intanet jighilii:',
  joinZoomBtn: 'Nyôr Mkohol u Zoom',
  joinTeamsBtn: 'Nyôr Microsoft Teams',
  livePlayerTitle: 'Ijiir i Nengen Live',
  youtubeLiveBtn: 'YouTube Live',
  facebookLiveBtn: 'Facebook Live',
  officialBroadcastLabel: 'M-nôngu u Live u GGMI',
  watchOnPrefix: 'Nenge sha',

  // Testimonials Section
  testimonialsEyebrow: 'Shiada u M-gem u Uma',
  testimonialsHeading: 'Uuma Mba Loho u Dedoo U Gem Yô',
  testimonialsSub:
    'Ôr man nenge akaaôron a mimi sha myom, m-bee u angev sha tom u twer, man m-vesen ken jijingi sha field u GGMI.',
  filterAllTestimonies: 'Shiada Cii',
  filterTextTestimonies: 'Shiada u Ngeren',
  filterPhotoStories: 'Shiada u Ufoto',
  filterVideoTestimonies: 'Shiada u Video',
  watchVideoTestimony: 'Nenge Shiada u Video',
  videoTestimonySuffix: 'Shiada u Video',

  // FAQ Section
  faqEyebrow: 'Mpin Mba Ior Ve Pin Kpishi',
  faqHeading: 'U Ngu a Mpin? Se Mba a Mlumun.',
  faqSub:
    'Zua a mlumun fese sha kwagh u m-lu or u GGMI, ngeren iti sha mkohol, iyou-henen, man nan iyua.',
  faqSearchPlaceholder: 'Ker mpin (er: iyou-henen i Tiv, ijiir i m-yamen, ngeren)...',

  // Contact Section
  contactEyebrow: 'Lam a Wase',
  contactHeading: 'Kohol a Office u Hemen u GGMI',
  contactSub:
    'U ngu a mpin sha m-kohol u tom, za mkohol, shin keren ngeren mbu Loho u Dedoo? Tindi se loho nyian.',
  officialPhoneLines: 'Uwaye mba Office',
  phoneHelpText: 'Yila shin tindi SMS sha ci u msen u fiaa, mpin u mkohol, man m-washan.',
  officialEmailLabel: 'Email u Office',
  emailHelpText: 'Sha ci u uwashika, tom u sughun, man akaa a he ityar igenegh.',
  whatsappLine1: 'WhatsApp Waye 1',
  whatsappLine2: 'WhatsApp Waye 2',
  hqLocationLabel: 'Ijiir i Office u Hemen',
  hqLocationLine1: 'GGMI International Camp Ground & Missions Secretariat,',
  hqLocationLine2: 'Makurdi, Benue State, Naigeria.',
  sendDirectMsgTitle: 'Tindi Se Loho Jighilii',
  msgSuccessTitle: 'Loho Za Dedoo!',
  msgSuccessSub: 'Msugh kpishi sha u lamen a GGMI. Office wase una hide a mlumun fese.',
  msgErrorFallback: 'Loho fatyô u zan ga. Kighir shi nôngo.',
  fullNameLabel: 'Iti You Cii *',
  fullNamePlaceholder: 'er: Moses Ter',
  emailLabel: 'Adereshi u Email *',
  phoneLabel: 'Namba u Waye',
  subjectLabel: 'Itinekwagh',
  subjectOptions: [
    { value: 'General Inquiry', label: 'Mpin u Cii' },
    { value: 'Conference Registration', label: 'Ngeren Iti Sha Mkohol' },
    { value: 'Gospel Tracts Request', label: 'Keren Ngeren Mbu Loho (Zwa Tiv/English)' },
    { value: 'Missions Partnership', label: 'M-sugh Tom u Mission / Iyua' },
    { value: 'Prayer Request', label: 'Msen u Sônon' },
  ],
  yourMessageLabel: 'Loho Wou *',
  yourMessagePlaceholder: 'Nger loho wou heen...',
  sendingBtn: 'Ngu Tindin...',
  sendMsgBtn: 'Tindi Loho',

  // Footer
  footerDescription:
    'Global Gospel Missions Initiative (GGMI) ka nongo u pasen Loho u Dedoo sha tar cii, gberen ngeren mbu Loho u Dedoo sha Zwa Tiv & Zwa Buter, eren twer ken toho gbilin, man tesen mba-er-tom sha ci u sunda u mkur.',
  footerVerse: '"Za nen sha tar cii, za pase nen igbenda cii Loho u Dedoo." — Marku 16:15',
  footerQuickLinks: 'Ulink Mba Fese',
  footerAboutLink: 'Sha Ci u GGMI',
  footerDevotionalsLink: 'Aond Oron u Ayange Cii',
  footerRepoLink: 'Ijiir i Ngeren Mbu Loho',
  footerReportsLink: 'Ripoto u Tom u Field',
  footerTrusteesLink: 'Mbahemban (Trustees)',
  footerEventsLink: 'Mkohol sha Intanet',
  footerPortalsTitle: 'Ijiir i Tom u Nongo',
  footerMemberPortal: 'Ngeren Iti Sha u Lun Or u GGMI',
  footerConferencePortal: 'Ngeren Iti Sha Mkohol u Inyom',
  footerDonatePortal: 'Sugh Tom & Na Iyua Hen GGMI',
  footerFaqPortal: 'Mpin Mba Ior Ve Pin Kpishi',
  footerConnectTitle: 'Kohol a Wase & Social Media',
  footerRights: 'Global Gospel Missions Initiative (GGMI). Akaa Cii Nga Sha Ikyegh Yase.',
  footerPlace: 'Makurdi, Benue State • Naigeria',

  // Common Form & Modal Strings
  cancelBtn: 'Bunde',
  closeBtn: 'Cir',
  doneBtn: 'I Bee',
  backBtn: 'Hide Ijime',
  maleOpt: 'Nomsoor',
  femaleOpt: 'Kwase',
  singleOpt: 'Wankwase / Gumor (Single)',
  marriedOpt: 'Er Kwase / Er Nom (Married)',
  widowedOpt: 'Kwase-côghol / Nom-côghol',
  divorcedOpt: 'Pav Iva',

  // Membership Modal
  mbrModalTitle: 'Ngeren Iti Sha u Lun Or u GGMI',
  mbrModalSub: 'Va kohol a Global Gospel Missions Initiative sha u lun or u nongo ne',
  mbrSuccessTitle: 'Msugh! U Va Ken Tsombor u GGMI!',
  mbrSuccessSub: 'I nger iti you ken takerada u mba-nongo mba GGMI vough.',
  mbrOfficialBadge: 'Or u GGMI',
  mbrCardNameLabel: 'Iti i Or u Nongo Cii',
  mbrCardZoneLabel: 'Ijiir / Zone',
  mbrCardMaritalLabel: 'M-er Kwase/Nom',
  mbrCardSexAgeLabel: 'M-lu / Anyom',
  mbrYearsSuffix: 'anyom',
  mbrIdLabel: 'Namba u M-lu Or',
  mbrCopyId: 'Copy ID',
  mbrPrintCard: 'Print / Kôr Kadi',
  mbrRegisterAnother: 'Nger Iti i Orgen',
  mbrFirstNameLabel: 'Iti i Hiii *',
  mbrLastNameLabel: 'Iti i Tsombor *',
  mbrSexLabel: 'Nomsoor/Kwase *',
  mbrAgeLabel: 'Anyom *',
  mbrMaritalLabel: 'M-er Kwase/Nom *',
  mbrZoneLabel: 'Zone / Ijiir i GGMI *',
  mbrPhoneLabel: 'Namba u Waye *',
  mbrOccupationLabel: 'Tom Wou',
  mbrOccupationPlaceholder: 'er: Tica, Or-twer, Kpenga',
  mbrBornAgainLabel: 'M-mar u He ken Kristu',
  mbrBornAgainYes: 'Een, M ngu a Mar u He',
  mbrBornAgainSeeking: 'M ngu Keren Myom',
  mbrBornAgainInquirer: 'Orhenen u He',
  mbrBaptizedLabel: 'I Er U Batisema u Mngerem',
  mbrSkillsLabel: 'Mfe shin Tom u U Fetyô (Skills)',
  mbrSkillsPlaceholder: 'er: Twer, Geman Zwa Tiv, Icam, Media, M-washan',
  mbrSubmitBtn: 'Kure Ngeren Iti',
  mbrSavingBtn: 'Ngu Kôron...',
  mbrErrRequired: 'Tila Iti i Hiii, Iti i Tsombor, man Namba u Waye.',

  // Conference Modal
  confModalTitle: 'Ngeren Iti Sha Mkohol u GGMI',
  confModalSub: 'Mkohol u Loho u Dedoo u Tar Cii 2026 • Harvest Frontiers',
  confSuccessTitle: 'I Ver Ijiir You Sha Mkohol!',
  confSuccessSub: 'I due a kadi wou u mkohol. Kura namba you ne sha dooshima.',
  confBadgeLabel: 'KADI U MKOHOL',
  confDelegateNameLabel: 'Iti i Or u Mkohol',
  confStudyClassLabel: 'Iyou-henen i Bibilo',
  confClassSuffix: 'Iyou-henen',
  confAccomLabel: 'Ijiir i M-yamen',
  confAccomReq: 'I Sôn Ijiir',
  confAccomSelf: 'Or Yamen Sha Iyol Na',
  confPassCodeLabel: 'Namba u Kadi',
  confCopyCode: 'Copy Namba',
  confPrintBadge: 'Print Kadi u Mkohol',
  confRegisterAnother: 'Nger Iti i Orgen',
  confFullNameLabel: 'Iti You Cii *',
  confStudyClassPrompt: 'Tsua Iyou-henen i Bibilo i U Soo * (Tsua Zwa)',
  confEnglishClassOpt: 'Iyou-henen i Zwa Buter (English)',
  confTivClassOpt: 'Iyou-henen i Zwa Tiv',
  confAddressLabel: 'Ijiir i U Lu Her / Gar',
  confAccomPrompt: 'U Soo Ijiir i M-yamen He Mkohol?',
  confAccomYesOpt: 'Een (Na Ijiir i Yaven Gbilin)',
  confAccomNoOpt: 'Ei (Me Ker Ijiir Iyol Yam)',
  confAccomSpecialPlaceholder: 'Sôn m-washan u hegh (er: mbaganden, ngô u yan wan)',
  confEmergencyLabel: 'Or u Yilan Shighe u Fiaa (Iti & Waye)',
  confSubmitBtn: 'Ver Ijiir Yam Sha Mkohol',
  confProcessingBtn: 'Ngu Eren Tom...',
  confErrRequired: 'Tila Iti You Cii man Namba u Waye.',

  // Donation Modal
  donModalTitle: 'Sugh Tom & Na Iyua Hen GGMI',
  donModalSub: 'Washan mkohol u ken toho, tom u twer, man karen Bibilo gbilin',
  donSuccessTitle: 'Msugh Kpishi Sha U Sughun GGMI!',
  donSuccessSub: 'Ter Aôndo a seer iyua you man a ver m-kohol wou u ken tartor na.',
  donVerifiedReceipt: 'RISHITI U MIMI',
  donPartnerNameLabel: 'Iti i Or-nan-iyua',
  donAmountGivenLabel: 'Inyaregh Ki I Ne',
  donDesignationLabel: 'Tom u I Ne Sha Ci Na',
  donGatewayLabel: 'Ijiir i Nan Inyaregh:',
  donRefLabel: 'Namba:',
  donDateLabel: 'Ayange:',
  donPrintReceipt: 'Print Rishiti u Office',
  donMakeAnother: 'Na Iyua Igenegh',
  donStep1: 'Inyaregh & Tom',
  donStep2: 'Ijiir i Pamen',
  donStep3: 'Pamen Inyaregh',
  donSelectAmountLabel: 'Tsua shin Nger Inyaregh Ki U Soo u Nan',
  donCustomAmountPlaceholder: 'Shin nger inyaregh genegh...',
  donDonorNameLabel: 'Iti i Or-nan-iyua Cii *',
  donPurposeLabel: 'Tom u U Soo u Sughun',
  donPurposeOptions: {
    'General Missions': 'Tom u Mission Cii & M-washan u Field',
    'Medical Outreach': 'Tom u Twer & Pavin Ior Ken Toho',
    'Tract & Bibles Printing': 'Gberen Ngeren Mbu Zwa Tiv & Bibilo',
    'Conference Support': 'Washan Ior Sha Mkohol u Inyom',
    'Rural Evangelism': 'Veren Mba-nongo Ken Agar a Ken Toho',
  } as Record<string, string>,
  donProceedBtn: 'Za Hemen He Ijiir i Pamen',
  donSelectGatewayTitle: 'Tsua Ijiir i Pamen Inyaregh Sha Intanet',
  donPaystackTitle: 'Paystack (Ijiir i Mimi)',
  donPaystackSub: 'Pamen sha Kadi u Banki, Transfer, USSD & Mobile Money (NGN)',
  donFlutterwaveTitle: 'Flutterwave',
  donFlutterwaveSub: 'Pamen fese sha Kadi u Afrika & Tar Cii shin Banki',
  donStripeTitle: 'Stripe Tar Cii',
  donStripeSub: 'Visa, Mastercard, Apple Pay, Google Pay sha USD, GBP & EUR',
  donBankTitle: 'Akaunt u Banki & USSD u Office',
  donBankSub: 'Tindi hen Zenith Bank, GTB shin First Bank a rishiti fese',
  donChangeMethod: 'Gema Ijiir',
  donOfficialAccountsTitle: 'Akaunt mba Banki mba GGMI:',
  donBankAfterHint: 'Zum u u tindi inyaregh yô, kighir shin inya sha u ngohol rishiti wou u GGMI fese.',
  donSslLabel: 'Ijiir i Pamen i Kuran (256-Bit SSL)',
  donInstantSettlement: 'Zaan Fese',
  donCardNumberLabel: 'Namba u Kadi u Banki',
  donExpiryLabel: 'Ayange a Been',
  donCvvLabel: 'CVV / PIN',
  donProcessingBtn: 'Ngu Pamen Inyaregh...',
  donCompletePrefix: 'Kure Pamen u',
  donErrRequired: 'Iti i Or-nan-iyua man Inyaregh mba a inja.',
};

export interface DataTivTranslation {
  materials: Record<string, { title: string; description: string }>;
  outreachReports: Record<
    string,
    {
      title: string;
      location: string;
      period: string;
      coverageArea: string;
      summary: string;
      fieldTestimonials: { author: string; testimony: string }[];
    }
  >;
  leaders: Record<string, { role: string; bio: string }>;
  events: Record<string, { title: string; theme: string; location: string; description: string }>;
  testimonials: Record<string, { roleLocation: string; content: string }>;
  faqs: Record<string, { question: string; answer: string }>;
}

export const seedTivTranslations: DataTivTranslation = {
  materials: {
    'mat-1': {
      title: 'Msen Sha Ci u Myom u Uma Wou (Ngeren u Zwa Tiv)',
      description:
        'Loho u dedoo u i nger sha Zwa Tiv wang, pasen igbenda i Aôndo a gba tar, m-bunde u or, myom sha awambe a Kristu, man msen u ngohol myom.',
    },
    'mat-2': {
      title: 'M-yila Sha Ci u Tom u Mission He Ajiir a I Lu A Ungwa Ga',
      description:
        'Takerada u hiii sha ci u pasen loho ken toho, igbinda i tom u field, veren mba-nongo mba hev, man m-kohol mba-nan-jighjigh.',
    },
    'mat-3': {
      title: 'Jonal u Tom u Mission Sha Tar Cii 2025',
      description:
        'Ripoto man jonal u henen kwagh u a tese tom u ken field, m-pase u tom u twer, shiada u ior, man inyaregh ki tom.',
    },
    'mat-4': {
      title: 'Itesen sha Audio: Hemban Tahav Mbu Il Ken Tom u Mission',
      description:
        'Itesen i taver i miniti 58 sha taver u jijingi, msen u zenden ken agar, man tahav mbu ken Kristu hen ajiir a civir akombo.',
    },
    'mat-5': {
      title: 'Video u Tom: Tom u Twer u Ken Toho He Vandeikya',
      description:
        'Video u miniti 15 u tesen ior mba hembam 800 mba i pav ve angev gbilin, i na ve icigh, Bibilo, man ve gema imaagh ve na Yesu.',
    },
  },

  outreachReports: {
    'rep-1': {
      title: 'Tom u Twer & Mkohol u Loho u Dedoo He Vandeikya',
      location: 'Vandeikya LGA, Benue State',
      period: 'Mei 14 – Mei 21, 2026',
      coverageArea: 'Agar a Ken Toho 12 He Mbaduku & Mbagbera',
      summary:
        'GGMI yange tindi kwar u ior 45 mba ve lu mbatwer, mbakuran angev, mba pasen loho, man mbageman Zwa Tiv. I pav ior angev gbilin man i nenge ashe a ior a mkohol u loho u dedoo aikighe. Ior 890 yange ve gema imaagh ve na Yesu Kristu.',
      fieldTestimonials: [
        {
          author: 'Mama Rachel Terseer (Anyom 68)',
          testimony:
            'M lu a angev mbu ashe anyom 4. Zum u mbatwer mba GGMI ve erem twer gbilin man ve erem msen yô, ashe am bugh man m ngohol Yesu er Ter wam!',
        },
        {
          author: 'Or-vesen Iorwuese K.',
          testimony:
            'Mbahemban akombo a gar wase ve na akombo a ve cii i nande sha ci u ve nenge tahav mbu Aôndo he m-bee u angev.',
        },
      ],
    },
    'rep-2': {
      title: 'Tom u Pasen Loho Hen Agumaior & Imakeranta i Gboko',
      location: 'Gar u Gboko & Imakeranta i Ikpaigh',
      period: 'Maaci 10 – Maaci 15, 2026',
      coverageArea: 'Imakeranta i Sekondri & Koleji 18',
      summary:
        'Tom u pasen loho ayange 5 sha makeranta zan makeranta, karen ngeren "Msen Sha Ci u Myom", Bibilo, man tesen agumaior u palegh mcimbim ma bo man nongo u bo.',
      fieldTestimonials: [
        {
          author: 'Barnabas T. (Or-hemen u Mbayevmakeranta)',
          testimony:
            'Mbayevmakeranta mba hembam 40 yange ve undu nongo u bo he igyar man ve nyôr mkohol u Scripture Union shighe u GGMI va la.',
        },
      ],
    },
  },

  leaders: {
    'ldr-1': {
      role: 'Or-hemen & Chairman, Mba-nengen sha Tom (Board of Trustees)',
      bio: 'Or pasen loho u tse, professa u tseer, man or-hemen u tom u mission u a ne uma na sha u zan hemen a Tom u Hemban ken Benue, Naigeria, man ityar igenegh sha pasen loho, gberen ngeren, man veren mba-nongo.',
    },
    'ldr-2': {
      role: 'Or-tôô-ikyegh u Or-hemen & Trustee u Hemen',
      bio: 'Or-eren msen sha gbashima, or-ngeren itakeda, man or-hemen u kwar u Kasev mba GGMI ken Mission & M-washan u Twer sha u taver kasev mba ken toho man ancôghol.',
    },
    'ldr-3': {
      role: 'Or-hemen u Tom u Mission Sha Tar Cii & Igbenda i Field',
      bio: 'Nengen sha ajiir a tom u mission a hev, imakeranta i tesen mba pasen loho, man ngeren ripoto sha ajiir a i lu a ungwa loho ga yô.',
    },
    'ldr-4': {
      role: 'Or-hemen u Tom u Twer & M-washan u Ior',
      bio: 'Or-twer u pavin ior u a hemen kwar u mbatwer mba GGMI, nan twer man pavin ior gbilin he imbusutar i ken toho zum u i lu pasen Loho u Dedoo.',
    },
  },

  events: {
    'evt-1': {
      title: 'Mkohol u Loho u Dedoo u Tar Cii u GGMI 2026',
      theme: 'Tartor u Kuran Ga & Ajiir a Sunda',
      location: 'Ijiir i Hemen i GGMI & Camp Ground, Makurdi, Benue State',
      description:
        'Mkohol u ayange 4 u a lu a iyou-henen i Bibilo (sha Zwa Buter man Zwa Tiv), mkombo u aikighe u jijingi, ripoto u tom u twer, man shilen mba pasen loho.',
    },
    'evt-2': {
      title: 'Msen u Tuugh u Tom u Mission Sha Intanet Hanma Uwer',
      theme: 'Mba-er-tom ken Ikyule i Sunda (Luka 10:2)',
      location: 'Sha Intanet: Zoom, Microsoft Teams & YouTube Live',
      description:
        'Va kohol a mba sughun GGMI sha tar cii er se eren msen sha ci u ikurior i i lu a ungwa Loho u Dedoo ga yô, m-kura u mba-er-tom, man ngeren mbu loho.',
    },
  },

  testimonials: {
    'test-1': {
      roleLocation: 'Or-kohol Tom Sha Tar Cii, GGMI',
      content:
        'Er m lu eren tom vea GGMI yô, ashe am bugh sha tom u sunda u ken agar a ken toho. Nengen icombor cii i nan Kristu uma ve zum u i er ve twer man ve ungwa kwaghôron sha Zwa Tiv ka msaanyol wam u hemban.',
    },
    'test-2': {
      roleLocation: 'Akawe u GGMI (Secretary)',
      content:
        'M lu a inyaregh ki pavin angev av ga. Mbatwer mba GGMI ve erem twer gbilin man ve nam Bibilo i Zwa Tiv. Nyian ne m ngu gbang-gbang, m zua a myom, man m ngu eren tom ken côôci yam!',
    },
  },

  faqs: {
    'faq-1': {
      question: 'Global Gospel Missions Initiative (GGMI) ka nyi?',
      answer:
        'GGMI ka nongo u mba Kristu cii u i ver sha u pasen Loho u Dedoo u Yesu Kristu u a lu a m-mnya ga yô, tesen mbahenen, karen ngeren (sha Zwa Tiv man Zwa Buter), eren tom u twer gbilin, man kohol mba-nan-jighjigh sha ci u tom u tar cii.',
    },
    'faq-2': {
      question: 'M er nena ve me lu or u GGMI shin or-sughun tom?',
      answer:
        'Kighir sha link u "Va Lu Or u GGMI" sha website yase ne sha u tilan iti you. Zum u u bee yô, u ngohol Namba you u M-lu Or u GGMI man a kohol u a zone wou u ikpela.',
    },
    'faq-3': {
      question: 'Ka iyou-henen i nyi i lu shighe u Mkohol u GGMI u Inyom?',
      answer:
        'Sha u hanma or nana kav kwaghôron u Aôndo dedoo yô, iyou-henen i Bibilo i mkohol ngi sha Zwa Buter man Zwa Tiv cii. U fetyô u tsuan iyou-henen i u soo shighe u u nger iti sha mkohol yô.',
    },
    'faq-4': {
      question: 'A na ijiir i m-yamen man kwaghyan shighe u mkohol kpa?',
      answer:
        'Een! I sôr ijiir i yaven gbilin man kwaghyan sha ci u mba ve nger iti sha mkohol cii. Aluer u ngu a mgbe u hegh yô, pase ken fôm u ngeren iti la.',
    },
    'faq-5': {
      question: 'M tôô ngeren mbu Loho u Dedoo, itakeda, man itesen i GGMI nena?',
      answer:
        'Za hen ijiir i "Ijiir i Ngeren" sha website yase. Ngeren cii (er "Msen Sha Ci u Myom u Uma Wou"), jonal, audio, man itakeda mba gbilin sha u ôron, tôôn, gberen, man karen ior.',
    },
    'faq-6': {
      question: 'M na iyua shin sugh tom u mission nena?',
      answer:
        'Kighir sha butum u "Sugh Tom / Na Iyua" sha u nengen akaunt mba banki mba GGMI shin pamen sha intanet sha kadi. U fetyô u sughun Tom u Mission Cii, Twer Ken Toho, Gberen Ngeren & Bibilo, shin Mkohol.',
    },
  },
};

export function getTranslatedCategory(category: string, language: Language | string): string {
  if (language !== 'Tiv') return category;
  return fullTivTranslations.categories[category] || category;
}
