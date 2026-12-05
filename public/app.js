/**
 * ScamSathi browser client.
 * Accessible, multilingual (English / Hindi), stateless, never opens submitted links,
 * supports Read Aloud & opt-in Voice Dictation, and masks obvious PII in exported reports.
 */

const state = {
  mode: 'message', // 'message' | 'link' | 'call'
  lang: 'en', // 'en' | 'hi'
  largeText: false,
  pausePath: 'before', // 'before' | 'after'
  demoTourActive: false,
  activeSampleId: null,
  samples: [],
  lastResult: null,
  lastRawInput: '',
  lastInputMasked: '',
  engineInfo: { mode: 'demo', provider: 'demo-rules' },
  isSpeaking: false,
  isListening: false,
  recognition: null,
};

const I18N = {
  en: {
    skip: 'Skip to main content',
    navCheck: 'Check',
    navPatterns: 'Scam types',
    navLearn: 'Approach & Hook',
    navPrivacy: 'Privacy',
    heroTitle: 'Spot scam signs calmly before you reply, click, or pay.',
    tagline:
      'Check a suspicious message, website link, or phone call in plain English—with clear clues, honest limits, and safe next steps.',
    trustNoLogin: 'No account or sign-in',
    trustNoOpen: 'Links checked as text only (never opened)',
    trustNoStore: 'Nothing saved or logged by default',
    triagePrompt: 'On a stressful call or feeling rushed right now?',
    triageBtn: 'Pause now (calm guide)',
    demoBadge: '60-Second Guided Demo',
    demoStep1: '1. Sample loaded',
    demoStep2: '2. Clues & honest limits',
    demoStep3: '3. Pause & safe summary',
    closeBtn: 'Close',
    checkerHeading: 'What do you want to check?',
    modeMessageTitle: 'Check a message',
    modeMessageDesc: 'SMS, WhatsApp, email, job or payment text',
    modeLinkTitle: 'Check a link',
    modeLinkDesc: 'Inspect a web address without opening it',
    modeCallTitle: 'Describe a call or offer',
    modeCallDesc: 'Write what someone told you on the phone',
    runDemoBtn: 'Run 1-min demo',
    pasteBtn: 'Paste from clipboard',
    trySampleBtn: 'Try a sample',
    samplesIntro:
      'Fictional examples to test how ScamSathi works (includes a 60-second demo spotlight):',
    sampleWhyTitle: 'Why this sample may be risky:',
    inputHelp:
      'No account or sign-in needed. You can remove your name or phone number before checking if you prefer.',
    clearBtn: 'Clear my input',
    scaleUnknown: 'Unable to assess',
    scaleCaution: 'Needs caution',
    scaleHigh: 'High risk signs',
    highlightedHeading: 'Where the clues appear in your text',
    urlBreakdownHeading: 'Who actually owns this link? (Text only—never opened)',
    partDomainLabel: 'Actual website owner',
    partSubdomainLabel: 'Extra front part (subdomain)',
    partProtocolLabel: 'Connection type',
    partPathLabel: 'Page path',
    approachHookHeading: 'How this contact works',
    approachMini: 'Approach (how they reached you)',
    hookMini: 'Hook (how they build trust or pressure)',
    cluesHeading: 'Clues observed',
    noCluesMsg:
      'No specific high-risk phrases stood out, though unexpected requests still deserve a quick check.',
    uncertaintyHeading: 'What ScamSathi could not verify',
    nextStepsHeading: 'Safest next steps (easiest first)',
    openPauseBtn: 'Open "Pause before you act" checklist',
    openReportBtn: 'Copy or save safe summary',
    backToResult: '← Back to my result',
    takeYourTime: 'Take your time',
    pauseHeading: 'Pause before you act',
    pauseIntro:
      'Scammers rely on rush and fear. You do not need to decide right this second. Choose the situation that fits you best:',
    pauseTabBefore: 'I haven’t replied or paid yet',
    pauseTabAfter: 'I already shared info or paid',
    pauseCalloutHeading: 'Remember: It is always okay to hang up and verify',
    pauseCalloutBody:
      'Real banks, delivery companies, and government offices will never punish you for hanging up and calling them back on an official number you look up yourself.',
    piiMaskedBadge: 'Personal details masked',
    reportHeading: 'Safe summary to share or save',
    reportIntro:
      'Obvious phone numbers, email addresses, card/account numbers, and OTP codes are masked below before you copy or share this with someone you trust.',
    copyBtn: 'Copy safe summary',
    downloadBtn: 'Save as text file',
    printBtn: 'Print / Save PDF',
    shareBtn: 'Share summary',
    patternsHeading: 'Common scam patterns ScamSathi checks for',
    patternsIntro:
      'Knowing these everyday tricks makes them easier to spot when you are busy or worried. Select any card to try a fictional example.',
    pat1Title: 'Fake police & "digital arrest"',
    pat1Desc: 'Video calls claiming a parcel or Aadhaar case, ordering you not to hang up.',
    pat2Title: 'Bank & KYC freeze threats',
    pat2Desc: 'Urgent SMS warnings that your account or SIM will stop today unless you tap a link.',
    pat3Title: 'Upfront-fee job offers',
    pat3Desc: 'Easy work-from-home offers asking for a refundable registration deposit.',
    pat4Title: 'Lookalike website links',
    pat4Desc: 'Addresses hiding a fake domain behind a trusted bank or courier name.',
    pat5Title: 'Guaranteed profit groups',
    pat5Desc: 'Trading tips promising risk-free double returns if you pay before tonight.',
    pat6Title: 'Compare with a normal alert',
    pat6Desc: 'See how ScamSathi avoids shouting "SCAM" at routine bank OTP reminders.',
    learnHeading: 'Learn the two parts of most scams',
    learnIntro:
      'Spotting how a scam works makes it much easier to stop and check before acting.',
    learnApproachTitle: '1. The Approach',
    learnApproachBody:
      'How they first reach you: an unexpected SMS, WhatsApp message, email, job invite, or phone call pretending to be a bank, courier, police officer, or relative.',
    learnHookTitle: '2. The Hook',
    learnHookBody:
      'How they build trust or panic: threatening arrest or an account block in 2 hours, telling you not to tell family, or promising guaranteed easy money.',
    privacySectionHeading: 'How ScamSathi protects your privacy & stays honest',
    priv1Title: 'Nothing stored',
    priv1Body:
      'No account needed. Messages, call notes, and URLs are checked for the current request and are not saved or logged.',
    priv2Title: 'Links never visited',
    priv2Body:
      'ScamSathi inspects only the characters in a web address. It never opens a link or fetches remote pages.',
    priv3Title: 'Guidance, not proof',
    priv3Body:
      'No automated check can prove a message or website is safe or fake. Always verify through an official channel you find yourself.',
    footerText:
      'ScamSathi offers cautious guidance only—it cannot prove a message or website is safe or fake, and never contacts anyone or opens links for you.',
    readAloud: 'Read aloud',
    stopReading: 'Stop reading',
    speakBtn: 'Speak instead of typing',
    stopSpeakBtn: 'Stop listening',
  },
  hi: {
    skip: 'मुख्य सामग्री पर जाएं',
    navCheck: 'जाँचें',
    navPatterns: 'धोखाधड़ी के प्रकार',
    navLearn: 'तरीका और जाल',
    navPrivacy: 'गोपनीयता',
    heroTitle: 'जवाब देने, लिंक खोलने या पैसे भेजने से पहले शांत मन से संकेत पहचानें।',
    tagline:
      'किसी भी संदिग्ध संदेश, वेबसाइट लिंक या फ़ोन कॉल की सरल भाषा में जाँच करें—स्पष्ट कारणों, ईमानदार सीमाओं और सुरक्षित अगले कदमों के साथ।',
    trustNoLogin: 'किसी खाते या साइन-इन की ज़रूरत नहीं',
    trustNoOpen: 'लिंक केवल टेक्स्ट के रूप में जाँचे जाते हैं (कभी खोले नहीं जाते)',
    trustNoStore: 'कुछ भी सेव या लॉग नहीं होता',
    triagePrompt: 'क्या आप अभी किसी तनावपूर्ण फ़ोन कॉल पर हैं या दबाव महसूस कर रहे हैं?',
    triageBtn: 'अभी रुकें (शांत गाइड)',
    demoBadge: '60-सेकंड गाइडेड डेमो',
    demoStep1: '1. उदाहरण लोड हुआ',
    demoStep2: '2. संकेत और सीमाएँ',
    demoStep3: '3. रुकें और सुरक्षित सारांश',
    closeBtn: 'बंद करें',
    checkerHeading: 'आप क्या जाँचना चाहते हैं?',
    modeMessageTitle: 'संदेश जाँचें',
    modeMessageDesc: 'SMS, WhatsApp, ईमेल, नौकरी या पेमेंट संदेश',
    modeLinkTitle: 'लिंक जाँचें',
    modeLinkDesc: 'लिंक को खोले बिना उसका पता जाँचें',
    modeCallTitle: 'कॉल या ऑफ़र बताएं',
    modeCallDesc: 'फ़ोन पर किसी ने क्या कहा, वह लिखें',
    runDemoBtn: '1-मिनट डेमो चलाएं',
    pasteBtn: 'क्लिपबोर्ड से पेस्ट करें',
    trySampleBtn: 'उदाहरण आज़माएं',
    samplesIntro:
      'ScamSathi कैसे काम करता है यह देखने के लिए काल्पनिक उदाहरण:',
    sampleWhyTitle: 'यह उदाहरण जोखिम भरा क्यों हो सकता है:',
    inputHelp:
      'किसी खाते या लॉगिन की ज़रूरत नहीं। चाहें तो जाँच से पहले अपना नाम या फ़ोन नंबर हटा दें।',
    clearBtn: 'इनपुट साफ़ करें',
    scaleUnknown: 'मूल्यांकन संभव नहीं',
    scaleCaution: 'सावधानी ज़रूरी',
    scaleHigh: 'उच्च जोखिम के संकेत',
    highlightedHeading: 'आपके टेक्स्ट में चेतावनी के हिस्से',
    urlBreakdownHeading: 'इस लिंक का असली मालिक कौन है? (केवल टेक्स्ट—लिंक खोला नहीं गया)',
    partDomainLabel: 'असली वेबसाइट डोमेन',
    partSubdomainLabel: 'आगे जुड़ा हिस्सा (सबडोमेन)',
    partProtocolLabel: 'कनेक्शन प्रकार',
    partPathLabel: 'पेज पथ',
    approachHookHeading: 'यह संपर्क कैसे काम करता है',
    approachMini: 'तरीका / Approach (आप तक कैसे पहुंचे)',
    hookMini: 'जाल / Hook (भरोसा या डर कैसे बनाते हैं)',
    cluesHeading: 'मिले हुए संकेत',
    noCluesMsg:
      'कोई खास तेज़ चेतावनी वाला शब्द नहीं दिखा, फिर भी अनजान अनुरोध पर सावधानी रखें।',
    uncertaintyHeading: 'ScamSathi क्या सत्यापित नहीं कर सका',
    nextStepsHeading: 'सबसे सुरक्षित अगले कदम (सबसे आसान पहले)',
    openPauseBtn: '"कदम उठाने से पहले रुकें" चेकलिस्ट खोलें',
    openReportBtn: 'सुरक्षित सारांश कॉपी या सेव करें',
    backToResult: '← परिणाम पर वापस जाएं',
    takeYourTime: 'जल्दबाज़ी न करें',
    pauseHeading: 'कदम उठाने से पहले रुकें',
    pauseIntro:
      'ठग जल्दबाज़ी और डर का सहारा लेते हैं। आपको अभी फैसला करने की ज़रूरत नहीं है। अपनी स्थिति चुनें:',
    pauseTabBefore: 'मैंने अभी जवाब या पैसे नहीं दिए हैं',
    pauseTabAfter: 'मैंने जानकारी या पैसे दे दिए हैं',
    pauseCalloutHeading: 'याद रखें: फ़ोन काटकर अलग से जाँच करना बिल्कुल ठीक है',
    pauseCalloutBody:
      'असली बैंक, डिलीवरी कंपनी या सरकारी दफ़्तर खुद खोजे गए आधिकारिक नंबर पर दोबारा कॉल करने से कभी मना नहीं करते।',
    piiMaskedBadge: 'निजी जानकारी छिपाई गई',
    reportHeading: 'साझा करने या सहेजने के लिए सुरक्षित सारांश',
    reportIntro:
      'भरोसेमंद व्यक्ति को भेजने से पहले फ़ोन नंबर, ईमेल, कार्ड/खाता संख्या और OTP नीचे स्वतः छिपा दिए गए हैं।',
    copyBtn: 'सुरक्षित सारांश कॉपी करें',
    downloadBtn: 'टेक्स्ट फ़ाइल सेव करें',
    printBtn: 'प्रिंट / PDF सेव करें',
    shareBtn: 'सारांश शेयर करें',
    patternsHeading: 'आम धोखाधड़ी के पैटर्न जिन्हें ScamSathi पहचानता है',
    patternsIntro:
      'इन आम चालों को जानने से व्यस्त या घबराए होने पर भी इन्हें पकड़ना आसान हो जाता है। किसी भी कार्ड पर टैप करके उदाहरण आज़माएं।',
    pat1Title: 'नकली पुलिस और "डिजिटल अरेस्ट"',
    pat1Desc: 'पार्सल या आधार केस का दावा करने वाली वीडियो कॉल, जिसमें फ़ोन न काटने को कहा जाता है।',
    pat2Title: 'बैंक खाता या KYC बंद होने की धमकी',
    pat2Desc: 'खाता या सिम आज बंद होने के डर वाले SMS और नकली लिंक।',
    pat3Title: 'फीस मांगने वाले नौकरी ऑफ़र',
    pat3Desc: 'घर बैठे आसान कमाई का झांसा देकर रजिस्ट्रेशन फीस या डिपॉजिट मांगना।',
    pat4Title: 'मिलते-जुलते नकली वेबसाइट लिंक',
    pat4Desc: 'भरोसेमंद बैंक के नाम के पीछे छिपा कोई और नकली डोमेन।',
    pat5Title: 'गारंटीड मुनाफे वाले ग्रुप',
    pat5Desc: 'आज रात से पहले पैसे लगाने पर बिना जोखिम के दोगुने रिटर्न का लालच।',
    pat6Title: 'सामान्य बैंक अलर्ट से तुलना करें',
    pat6Desc: 'देखें कि ScamSathi सामान्य OTP सुरक्षा अलर्ट को तुरंत धोखाधड़ी नहीं बताता।',
    learnHeading: 'अधिकांश धोखाधड़ी के दो हिस्से समझें',
    learnIntro:
      'धोखाधड़ी का तरीका समझ लेने से समय रहते रुकना आसान हो जाता है।',
    learnApproachTitle: '1. तरीका (Approach)',
    learnApproachBody:
      'वे आप तक कैसे पहुंचते हैं: बैंक, कूरियर, पुलिस या रिश्तेदार बनकर अनचाहा SMS, WhatsApp, ईमेल या फ़ोन कॉल।',
    learnHookTitle: '2. जाल (Hook)',
    learnHookBody:
      'वे दबाव या लालच कैसे बनाते हैं: 2 घंटे में खाता बंद या गिरफ्तारी की धमकी, घरवालों को न बताने की बात, या गारंटीड कमाई का वादा।',
    privacySectionHeading: 'ScamSathi आपकी गोपनीयता और ईमानदारी कैसे रखता है',
    priv1Title: 'कुछ भी सेव नहीं होता',
    priv1Body:
      'खाता बनाने की ज़रूरत नहीं। संदेश, कॉल विवरण और लिंक केवल अभी की जाँच के लिए उपयोग होते हैं—सेव या लॉग नहीं होते।',
    priv2Title: 'लिंक कभी खोले नहीं जाते',
    priv2Body:
      'ScamSathi केवल वेब पते के अक्षरों को देखता है। यह कभी लिंक खोलता या बाहरी पेज लोड नहीं करता।',
    priv3Title: 'मार्गदर्शन, प्रमाण नहीं',
    priv3Body:
      'कोई भी स्वचालित जाँच किसी संदेश के असली या नकली होने का प्रमाण नहीं दे सकती। हमेशा खुद खोजे आधिकारिक माध्यम से पुष्टि करें।',
    footerText:
      'ScamSathi केवल सावधानीपूर्ण मार्गदर्शन देता है—यह किसी संदेश या साइट के असली या नकली होने का प्रमाण नहीं दे सकता, और न ही आपकी ओर से कोई लिंक खोलता या कॉल करता है।',
    readAloud: 'सुनें (Read aloud)',
    stopReading: 'पढ़ना बंद करें',
    speakBtn: 'लिखने के बजाय बोलें',
    stopSpeakBtn: 'सुनना बंद करें',
  },
};

const MODE_CONFIG = {
  en: {
    message: {
      label: 'Paste the suspicious message here',
      placeholder:
        'Example: Someone sent an SMS saying your bank account will be blocked today unless you update KYC at a link...',
      buttonText: 'Check this safely',
    },
    link: {
      label: 'Paste the website address (URL) without opening it',
      placeholder: 'Example: https://hdfcbank.secure-kyc-update.example/verify',
      buttonText: 'Inspect link text',
    },
    call: {
      label: 'Describe what happened on the call or offer',
      placeholder:
        'Example: Someone called claiming to be from customs or police and told me to stay on video call and transfer money...',
      buttonText: 'Check this safely',
    },
  },
  hi: {
    message: {
      label: 'संदिग्ध संदेश यहाँ पेस्ट करें',
      placeholder:
        'उदाहरण: किसी SMS में लिखा है कि KYC अपडेट न करने पर आज आपका बैंक खाता बंद हो जाएगा...',
      buttonText: 'सुरक्षित रूप से जाँचें',
    },
    link: {
      label: 'लिंक खोले बिना वेबसाइट का पता (URL) यहाँ पेस्ट करें',
      placeholder: 'उदाहरण: https://hdfcbank.secure-kyc-update.example/verify',
      buttonText: 'लिंक टेक्स्ट जाँचें',
    },
    call: {
      label: 'फ़ोन कॉल या ऑफ़र के बारे में लिखें',
      placeholder:
        'उदाहरण: किसी ने पुलिस या कस्टम्स बनकर वीडियो कॉल पर रहने और पैसे भेजने को कहा...',
      buttonText: 'सुरक्षित रूप से जाँचें',
    },
  },
};

const RISK_LABEL_HI = {
  'High risk signs': 'उच्च जोखिम के संकेत (High risk signs)',
  'Needs caution': 'सावधानी ज़रूरी (Needs caution)',
  'Unable to assess': 'मूल्यांकन संभव नहीं (Unable to assess)',
};

const RISK_ICONS = {
  'High risk signs': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 3L21 19H3L12 3Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 9V13.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.2" fill="currentColor"/></svg>`,
  'Needs caution': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.2" fill="currentColor"/></svg>`,
  'Unable to assess': `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.2"/><path d="M9.5 9.5C9.5 8.1 10.6 7.2 12 7.2C13.4 7.2 14.5 8.1 14.5 9.3C14.5 10.6 12.8 11 12.3 12C12.1 12.4 12 12.8 12 13.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.2" fill="currentColor"/></svg>`,
};

const els = {
  langToggleBtn: document.getElementById('lang-toggle-btn'),
  textSizeBtn: document.getElementById('text-size-btn'),
  statusPill: document.getElementById('engine-status-pill'),
  quickCalmBtn: document.getElementById('quick-calm-btn'),

  demoTourBanner: document.getElementById('demo-tour-banner'),
  closeDemoTourBtn: document.getElementById('close-demo-tour-btn'),
  demoStep1: document.getElementById('demo-step-1'),
  demoStep2: document.getElementById('demo-step-2'),
  demoStep3: document.getElementById('demo-step-3'),

  modeButtons: Array.from(document.querySelectorAll('.mode-btn')),
  form: document.getElementById('check-form'),
  inputLabel: document.getElementById('input-label'),
  textarea: document.getElementById('check-input'),
  urlInput: document.getElementById('link-input'),
  charCount: document.getElementById('char-count'),
  formError: document.getElementById('form-error'),
  submitBtn: document.getElementById('submit-btn'),
  clearBtn: document.getElementById('clear-btn'),
  privacyNote: document.getElementById('privacy-note'),
  pasteBtn: document.getElementById('paste-btn'),
  voiceInputBtn: document.getElementById('voice-input-btn'),
  voiceStatus: document.getElementById('voice-status'),

  runDemoBtn: document.getElementById('run-demo-btn'),
  toggleSamplesBtn: document.getElementById('toggle-samples-btn'),
  closeSamplesBtn: document.getElementById('close-samples-btn'),
  quickSampleBar: document.getElementById('quick-sample-bar'),
  samplesPanel: document.getElementById('samples-panel'),
  samplesList: document.getElementById('samples-list'),
  sampleWhyBox: document.getElementById('sample-why-box'),
  sampleWhyText: document.getElementById('sample-why-text'),

  resultsSection: document.getElementById('results-section'),
  analysisModeBadge: document.getElementById('analysis-mode-badge'),
  contentTypeBadge: document.getElementById('content-type-badge'),
  listenResultBtn: document.getElementById('listen-result-btn'),
  fallbackBanner: document.getElementById('fallback-banner'),
  scaleUnknown: document.getElementById('scale-unknown'),
  scaleCaution: document.getElementById('scale-caution'),
  scaleHigh: document.getElementById('scale-high'),
  riskBanner: document.getElementById('risk-banner'),
  riskIcon: document.getElementById('risk-icon'),
  riskHeading: document.getElementById('results-heading'),
  riskSummary: document.getElementById('risk-summary'),

  highlightBox: document.getElementById('highlight-box'),
  highlightedText: document.getElementById('highlighted-text'),

  urlBreakdownBox: document.getElementById('url-breakdown-box'),
  urlOwnershipVisual: document.getElementById('url-ownership-visual'),
  partDomain: document.getElementById('part-domain'),
  partSubdomain: document.getElementById('part-subdomain'),
  partProtocol: document.getElementById('part-protocol'),
  partPath: document.getElementById('part-path'),

  approachHookBox: document.getElementById('approach-hook-box'),
  resultApproach: document.getElementById('result-approach'),
  resultHook: document.getElementById('result-hook'),

  warningSignsList: document.getElementById('warning-signs-list'),
  noCluesMsg: document.getElementById('no-clues-msg'),
  uncertaintiesList: document.getElementById('uncertainties-list'),
  actionsList: document.getElementById('actions-list'),

  openPauseBtn: document.getElementById('open-pause-btn'),
  openReportBtn: document.getElementById('open-report-btn'),

  pauseSection: document.getElementById('pause-section'),
  pauseChecklist: document.getElementById('pause-checklist'),
  pauseTabBefore: document.getElementById('pause-tab-before'),
  pauseTabAfter: document.getElementById('pause-tab-after'),
  pauseChecklistPanel: document.getElementById('pause-checklist-panel'),
  listenPauseBtn: document.getElementById('listen-pause-btn'),
  backToResultsBtn: document.getElementById('back-to-results-btn'),

  reportSection: document.getElementById('report-section'),
  closeReportBtn: document.getElementById('close-report-btn'),
  reportPreview: document.getElementById('report-preview'),
  copyReportBtn: document.getElementById('copy-report-btn'),
  downloadReportBtn: document.getElementById('download-report-btn'),
  printReportBtn: document.getElementById('print-report-btn'),
  shareReportBtn: document.getElementById('share-report-btn'),
  reportFeedback: document.getElementById('report-feedback'),

  patternTiles: Array.from(document.querySelectorAll('.pattern-tile')),
};

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.en[key] ?? key;
}

function maskPersonalDetailsClient(text) {
  if (!text) return '';
  let masked = text;
  masked = masked.replace(
    /\b([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g,
    (_, first, domain) => `${first}***@${domain}`
  );
  masked = masked.replace(
    /\b([A-Za-z0-9._-]{2})[A-Za-z0-9._-]*@([A-Za-z0-9.-]{2,})\b/g,
    (_, prefix, handle) => `${prefix}***@${handle}`
  );
  masked = masked.replace(/(?:\+?\d[\d\s\-().]{7,18}\d)/g, (match) => {
    const digits = match.replace(/\D/g, '');
    if (digits.length < 8) return match;
    return `[REDACTED-NUMBER-${digits.slice(-2)}]`;
  });
  masked = masked.replace(
    /\b(otp|pin|cvv|code)\b(\s*(?:is|:|-)?\s*)(\d{3,8})\b/gi,
    (_, label, sep) => `${label}${sep}[REDACTED]`
  );
  masked = masked.replace(
    /\b(\d{4,8})(\s+(?:is\s+(?:your\s+)?|for\s+)?(?:otp|pin|cvv|verification code|code)\b)/gi,
    (_, _digits, tail) => `[REDACTED]${tail}`
  );
  return masked;
}

function getActiveInputEl() {
  return state.mode === 'link' ? els.urlInput : els.textarea;
}

function updateCharCount() {
  const el = getActiveInputEl();
  const max = state.mode === 'link' ? 2048 : 5000;
  els.charCount.textContent = `${el.value.length} / ${max}`;
}

function showInlineError(msg) {
  els.formError.textContent = msg;
  els.formError.hidden = false;
}

function clearInlineError() {
  els.formError.textContent = '';
  els.formError.hidden = true;
}

function stopSpeech() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  state.isSpeaking = false;
  updateSpeechButtons();
}

function updateSpeechButtons() {
  const supported = 'speechSynthesis' in window;
  [els.listenResultBtn, els.listenPauseBtn].forEach((btn) => {
    if (!btn) return;
    btn.hidden = !supported;
    btn.textContent = state.isSpeaking ? t('stopReading') : t('readAloud');
    btn.setAttribute('aria-pressed', state.isSpeaking ? 'true' : 'false');
  });
}

function speakTextCalmly(text) {
  if (!('speechSynthesis' in window)) return;
  if (state.isSpeaking) {
    stopSpeech();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = state.lang === 'hi' ? 'hi-IN' : 'en-US';
  utterance.rate = 0.92;
  utterance.onend = () => {
    state.isSpeaking = false;
    updateSpeechButtons();
  };
  utterance.onerror = () => {
    state.isSpeaking = false;
    updateSpeechButtons();
  };
  state.isSpeaking = true;
  updateSpeechButtons();
  window.speechSynthesis.speak(utterance);
}

function focusSection(sectionEl) {
  if (!sectionEl) return;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  sectionEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  sectionEl.focus({ preventScroll: true });
}

function updateStatusPill() {
  if (state.engineInfo.mode === 'ai') {
    els.statusPill.textContent =
      state.lang === 'hi'
        ? `AI-सहायता (${state.engineInfo.provider})`
        : `AI-assisted (${state.engineInfo.provider})`;
  } else {
    els.statusPill.textContent =
      state.lang === 'hi' ? 'डेमो विश्लेषण • साइन-इन नहीं' : 'Demo analysis • No sign-in';
  }
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  els.langToggleBtn.textContent = state.lang === 'hi' ? 'English' : 'हिन्दी';
  els.langToggleBtn.setAttribute('aria-pressed', state.lang === 'hi' ? 'true' : 'false');

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key) {
      node.textContent = t(key);
    }
  });

  setMode(state.mode, { preserveValue: true });
  updateStatusPill();
  updatePrivacyNote();
  updateSpeechButtons();
  renderSamples();
  if (state.activeSampleId) {
    const activeSample = state.samples.find((s) => s.id === state.activeSampleId);
    if (activeSample) {
      els.sampleWhyText.textContent =
        state.lang === 'hi' ? activeSample.whyRisky_hi || activeSample.whyRisky : activeSample.whyRisky;
    }
  }
  if (els.voiceInputBtn && !els.voiceInputBtn.hidden) {
    els.voiceInputBtn.textContent = state.isListening ? t('stopSpeakBtn') : t('speakBtn');
  }
  if (!els.pauseSection.hidden) {
    buildPauseChecklist(state.lastResult);
  }
  if (!els.reportSection.hidden && state.lastResult) {
    els.reportPreview.value = buildSafeReportText(state.lastResult);
  }
}

function setMode(nextMode, { preserveValue = false } = {}) {
  const modeChanged = state.mode !== nextMode;
  state.mode = nextMode;
  const cfg = MODE_CONFIG[state.lang][nextMode];

  els.modeButtons.forEach((btn) => {
    const active = btn.dataset.mode === nextMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.setAttribute('tabindex', active ? '0' : '-1');
    if (active) {
      els.form.setAttribute('aria-labelledby', btn.id);
    }
  });

  if (modeChanged && !preserveValue) {
    els.sampleWhyBox.hidden = true;
    state.activeSampleId = null;
    els.resultsSection.hidden = true;
    els.pauseSection.hidden = true;
    els.reportSection.hidden = true;
    els.demoTourBanner.hidden = true;
    state.demoTourActive = false;
  }

  els.inputLabel.textContent = cfg.label;
  els.submitBtn.textContent = cfg.buttonText;
  clearInlineError();

  if (nextMode === 'link') {
    els.inputLabel.setAttribute('for', 'link-input');
    els.textarea.hidden = true;
    els.urlInput.hidden = false;
    els.urlInput.placeholder = cfg.placeholder;
    if (!preserveValue) els.urlInput.value = '';
    if (els.voiceInputBtn) els.voiceInputBtn.hidden = true;
  } else {
    els.inputLabel.setAttribute('for', 'check-input');
    els.urlInput.hidden = true;
    els.textarea.hidden = false;
    els.textarea.placeholder = cfg.placeholder;
    if (!preserveValue) els.textarea.value = '';
    setupVoiceButtonVisibility();
  }
  updateCharCount();
}

function updatePrivacyNote() {
  if (state.lang === 'hi') {
    els.privacyNote.textContent =
      state.engineInfo.mode === 'ai'
        ? 'गोपनीयता: साइन-इन की ज़रूरत नहीं। ScamSathi आपका टेक्स्ट सेव या लॉग नहीं करता, और केवल जाँच के लिए सर्वर-साइड AI को भेजता है। लिंक कभी खोले नहीं जाते।'
        : 'गोपनीयता: स्थानीय डेमो विश्लेषण मोड में चल रहा है। साइन-इन नहीं चाहिए—टेक्स्ट केवल अभी की जाँच के लिए इस्तेमाल होता है, सेव नहीं होता। लिंक कभी नहीं खोले जाते।';
    return;
  }

  els.privacyNote.textContent =
    state.engineInfo.mode === 'ai'
      ? 'Privacy: No sign-in required. ScamSathi does not save or log your text, and sends it only to the configured server-side AI service to check for clues. Links are inspected as text only and never opened.'
      : 'Privacy: Running in local Demo analysis mode. No sign-in required—your text is checked in memory, not saved or sent to external services. Links are never opened.';
}

function loadSampleIntoChecker(sample, { autoSubmit = false } = {}) {
  if (!sample) return;
  state.activeSampleId = sample.id;
  setMode(sample.mode, { preserveValue: true });
  const activeEl = getActiveInputEl();
  activeEl.value = sample.text;
  updateCharCount();
  els.sampleWhyText.textContent =
    state.lang === 'hi' ? sample.whyRisky_hi || sample.whyRisky : sample.whyRisky;
  els.sampleWhyBox.hidden = false;
  els.samplesPanel.hidden = true;
  els.toggleSamplesBtn.setAttribute('aria-expanded', 'false');
  activeEl.focus();
  if (autoSubmit) {
    submitAnalysis(sample.text);
  }
}

async function loadHealthAndSamples() {
  try {
    const [healthRes, samplesRes] = await Promise.all([
      fetch('/api/health'),
      fetch('/api/samples'),
    ]);
    if (healthRes.ok) {
      const health = await healthRes.json();
      state.engineInfo = health;
      updateStatusPill();
      updatePrivacyNote();
    }
    if (samplesRes.ok) {
      const data = await samplesRes.json();
      state.samples = Array.isArray(data.samples) ? data.samples : [];
      renderSamples();
    }
  } catch {
    updateStatusPill();
  }
}

function renderSamples() {
  els.samplesList.innerHTML = '';
  els.quickSampleBar.innerHTML = '';

  const hi = state.lang === 'hi';
  state.samples.forEach((sample, idx) => {
    const badgeText = hi ? sample.badge_hi || sample.badge : sample.badge;
    const titleText = hi ? sample.title_hi || sample.title : sample.title;

    // Full drawer card
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sample-item-btn';

    const badge = document.createElement('span');
    badge.className = 'sample-badge';
    badge.textContent = badgeText;

    const title = document.createElement('span');
    title.className = 'sample-title';
    title.textContent = titleText;

    btn.append(badge, title);
    btn.addEventListener('click', () => loadSampleIntoChecker(sample));
    els.samplesList.appendChild(btn);

    // Quick sample pills (first 4 key types)
    if (idx < 4) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'quick-sample-pill';
      pill.textContent = hi ? `उदाहरण: ${badgeText}` : `Sample: ${badgeText}`;
      pill.addEventListener('click', () => loadSampleIntoChecker(sample));
      els.quickSampleBar.appendChild(pill);
    }
  });
}

function renderHighlightedMessage(rawText, warningSigns) {
  els.highlightedText.innerHTML = '';
  if (!rawText || !Array.isArray(warningSigns) || warningSigns.length === 0) {
    els.highlightBox.hidden = true;
    return;
  }

  const lowerText = rawText.toLowerCase();
  const spans = [];

  warningSigns.forEach((sign, idx) => {
    const needle = sign.match_text;
    if (!needle || needle.length < 2) return;
    const pos = lowerText.indexOf(needle.toLowerCase());
    if (pos === -1) return;
    const end = pos + needle.length;
    const overlaps = spans.some((s) => !(end <= s.start || pos >= s.end));
    if (!overlaps) {
      spans.push({ start: pos, end, num: idx + 1 });
    }
  });

  if (spans.length === 0) {
    els.highlightBox.hidden = true;
    return;
  }

  spans.sort((a, b) => a.start - b.start);
  let cursor = 0;

  spans.forEach((span) => {
    if (span.start > cursor) {
      els.highlightedText.appendChild(
        document.createTextNode(rawText.slice(cursor, span.start))
      );
    }
    const mark = document.createElement('mark');
    mark.className = 'clue-highlight';
    mark.textContent = rawText.slice(span.start, span.end);

    const badge = document.createElement('span');
    badge.className = 'clue-badge-num';
    badge.textContent = `[${span.num}]`;
    mark.appendChild(badge);

    els.highlightedText.appendChild(mark);
    cursor = span.end;
  });

  if (cursor < rawText.length) {
    els.highlightedText.appendChild(document.createTextNode(rawText.slice(cursor)));
  }

  els.highlightBox.hidden = false;
}

function renderUrlOwnership(parts) {
  els.urlOwnershipVisual.innerHTML = '';
  if (!parts) {
    els.urlBreakdownBox.hidden = true;
    return;
  }

  if (parts.extra_subdomain && parts.extra_subdomain !== 'none') {
    const subPill = document.createElement('div');
    subPill.className = 'url-owner-pill url-owner-sub';
    const subLabel = document.createElement('small');
    subLabel.textContent = state.lang === 'hi' ? 'सामने जुड़ा हिस्सा (असली मालिक नहीं)' : 'Front decoy / subdomain';
    subPill.append(subLabel, document.createTextNode(`${parts.extra_subdomain}.`));
    els.urlOwnershipVisual.appendChild(subPill);
  }

  const mainPill = document.createElement('div');
  mainPill.className = 'url-owner-pill url-owner-main';
  const mainLabel = document.createElement('small');
  mainLabel.textContent = state.lang === 'hi' ? 'असली वेबसाइट मालिक' : 'Actual website owner';
  mainPill.append(mainLabel, document.createTextNode(parts.actual_domain || '—'));
  els.urlOwnershipVisual.appendChild(mainPill);

  els.partDomain.textContent = parts.actual_domain || '—';
  els.partSubdomain.textContent = parts.extra_subdomain || 'none';
  els.partProtocol.textContent = parts.protocol || '—';
  els.partPath.textContent = parts.path_preview || '/';
  els.urlBreakdownBox.hidden = false;
}

function updateDemoTourStep(stepNumber) {
  if (!state.demoTourActive) {
    els.demoTourBanner.hidden = true;
    return;
  }
  els.demoTourBanner.hidden = false;
  [els.demoStep1, els.demoStep2, els.demoStep3].forEach((el, idx) => {
    const n = idx + 1;
    el.classList.toggle('is-done', n < stepNumber);
    el.classList.toggle('is-active', n === stepNumber);
  });
}

function renderResults(result, originalRawInput) {
  stopSpeech();
  state.lastResult = result;
  state.lastRawInput = originalRawInput;
  state.lastInputMasked = maskPersonalDetailsClient(originalRawInput);

  if (result.analysis_source === 'local-text-inspection') {
    els.analysisModeBadge.textContent = state.lang === 'hi' ? 'केवल टेक्स्ट लिंक जाँच' : 'Text-only link check';
  } else if (result.analysis_source && result.analysis_source.startsWith('ai-')) {
    els.analysisModeBadge.textContent = state.lang === 'hi' ? 'AI विश्लेषण' : 'AI analysis';
  } else {
    els.analysisModeBadge.textContent = state.lang === 'hi' ? 'डेमो विश्लेषण' : 'Demo analysis';
  }

  els.contentTypeBadge.textContent = result.content_type || 'Message';

  if (result.fallback_used && result.fallback_notice) {
    els.fallbackBanner.textContent = result.fallback_notice;
    els.fallbackBanner.hidden = false;
  } else {
    els.fallbackBanner.hidden = true;
  }

  els.scaleUnknown.className = 'scale-step';
  els.scaleCaution.className = 'scale-step';
  els.scaleHigh.className = 'scale-step';

  els.riskBanner.classList.remove('risk-high', 'risk-caution', 'risk-unknown');
  if (result.risk_level === 'High risk signs') {
    els.riskBanner.classList.add('risk-high');
    els.scaleHigh.classList.add('is-active-high');
  } else if (result.risk_level === 'Unable to assess') {
    els.riskBanner.classList.add('risk-unknown');
    els.scaleUnknown.classList.add('is-active-unknown');
  } else {
    els.riskBanner.classList.add('risk-caution');
    els.scaleCaution.classList.add('is-active-caution');
  }

  els.riskIcon.innerHTML = RISK_ICONS[result.risk_level] || RISK_ICONS['Needs caution'];
  els.riskHeading.textContent =
    state.lang === 'hi' ? RISK_LABEL_HI[result.risk_level] || result.risk_level : result.risk_level;
  els.riskSummary.textContent = result.summary;

  if (result.content_type !== 'link') {
    renderHighlightedMessage(originalRawInput, result.warning_signs);
  } else {
    els.highlightBox.hidden = true;
  }

  renderUrlOwnership(result.parsed_parts || null);

  if (result.approach_and_hook && (result.approach_and_hook.approach || result.approach_and_hook.hook)) {
    els.resultApproach.textContent = result.approach_and_hook.approach || '—';
    els.resultHook.textContent = result.approach_and_hook.hook || '—';
    els.approachHookBox.hidden = false;
  } else {
    els.approachHookBox.hidden = true;
  }

  els.warningSignsList.innerHTML = '';
  if (Array.isArray(result.warning_signs) && result.warning_signs.length > 0) {
    els.noCluesMsg.hidden = true;
    result.warning_signs.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'clue-item';

      const quote = document.createElement('p');
      quote.className = 'clue-quote';
      quote.textContent = `[${idx + 1}] ${item.clue}`;

      const explain = document.createElement('p');
      explain.className = 'clue-explain';
      explain.textContent = item.explanation;

      li.append(quote, explain);
      els.warningSignsList.appendChild(li);
    });
  } else {
    els.noCluesMsg.hidden = false;
  }

  els.uncertaintiesList.innerHTML = '';
  (result.uncertainties || []).forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    els.uncertaintiesList.appendChild(li);
  });

  els.actionsList.innerHTML = '';
  (result.recommended_actions || []).forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    els.actionsList.appendChild(li);
  });

  els.pauseSection.hidden = true;
  els.reportSection.hidden = true;
  els.resultsSection.hidden = false;
  updateSpeechButtons();
  updateDemoTourStep(2);
  focusSection(els.resultsSection);
}

function buildPauseChecklist(result) {
  const hi = state.lang === 'hi';
  els.pauseTabBefore.classList.toggle('is-active', state.pausePath === 'before');
  els.pauseTabBefore.setAttribute('aria-selected', state.pausePath === 'before' ? 'true' : 'false');
  els.pauseTabBefore.setAttribute('tabindex', state.pausePath === 'before' ? '0' : '-1');
  els.pauseTabAfter.classList.toggle('is-active', state.pausePath === 'after');
  els.pauseTabAfter.setAttribute('aria-selected', state.pausePath === 'after' ? 'true' : 'false');
  els.pauseTabAfter.setAttribute('tabindex', state.pausePath === 'after' ? '0' : '-1');
  if (els.pauseChecklistPanel) {
    els.pauseChecklistPanel.setAttribute(
      'aria-labelledby',
      state.pausePath === 'after' ? 'pause-tab-after' : 'pause-tab-before'
    );
  }

  let items = [];
  if (state.pausePath === 'after') {
    items = hi
      ? [
          'यदि कोई स्क्रीन-शेयरिंग ऐप (जैसे AnyDesk या TeamViewer) चालू है, तो उसे तुरंत बंद करें और हटा दें।',
          'अपने बैंक कार्ड के पीछे लिखे नंबर या आधिकारिक बैंकिंग ऐप से तुरंत बैंक से संपर्क करें और खाता/कार्ड लॉक करने को कहें।',
          'किसी सुरक्षित दूसरे फ़ोन या कंप्यूटर से अपने मुख्य ईमेल, बैंक और UPI पासवर्ड बदलें।',
          'संदेश, लिंक या ट्रांज़ैक्शन का स्क्रीनशॉट सुरक्षित रखें और अपने देश के आधिकारिक साइबरक्राइम पोर्टल को खुद खोजकर रिपोर्ट करें।',
        ]
      : [
          'If any screen-sharing app (such as AnyDesk or TeamViewer) is open, end the session immediately and uninstall it.',
          'Contact your bank or payment service right away using the official app or the number printed on the back of your card to freeze your card or account.',
          'From a clean device, change passwords for your bank, primary email, and payment apps.',
          'Keep screenshots or transaction details, and search independently for your country’s official cybercrime reporting portal to file a report.',
        ];
  } else {
    items = hi
      ? [
          'बातचीत या संदेश को अभी रोकें और एक गहरी सांस लें।',
          'कोई भी OTP, पासवर्ड, PIN, कार्ड CVV या स्क्रीन-शेयरिंग की अनुमति न दें।',
          'किसी के दबाव या धमकी के कारण पैसे या "वेरिफिकेशन फीस" न भेजें।',
          'यदि वे बैंक, कूरियर या अधिकारी होने का दावा करते हैं, तो खुद खोजी गई आधिकारिक वेबसाइट या नंबर से सीधे पुष्टि करें।',
          'कोई भी कदम उठाने से पहले किसी भरोसेमंद परिवारजन या मित्र को यह दिखाएं।',
        ]
      : [
          'Stop the conversation or close the message for a moment and take a slow breath.',
          'Do not share any OTP, password, PIN, card CVV, or screen-sharing permission.',
          'Do not send money, pay a "verification fee", or move funds because someone is rushing or threatening you.',
          'If they claim to be a bank, delivery company, or official, contact that organization yourself using an official website or phone number you find independently.',
          'Show this message or tell a trusted family member, friend, or colleague before you take action.',
        ];

    if (result?.content_type === 'link') {
      items.splice(
        1,
        0,
        hi
          ? 'लिंक पर टैप न करें—संस्था का असली पता खुद टाइप करें या उसका आधिकारिक ऐप खोलें।'
          : 'Do not tap the link—type the organization’s real website address yourself or open its official app.'
      );
    }

    if (result?.risk_level === 'High risk signs') {
      items.unshift(
        hi
          ? 'यदि आप अभी किसी ऐसे फ़ोन या वीडियो कॉल पर हैं जो गिरफ्तारी की धमकी दे रहा है या किसी को न बताने को कह रहा है, तो अभी फ़ोन काट दें।'
          : 'If you are currently on a phone or video call with someone threatening arrest or telling you not to tell anyone, hang up now.'
      );
    }
  }

  els.pauseChecklist.innerHTML = '';
  items.forEach((labelText, index) => {
    const li = document.createElement('li');
    const label = document.createElement('label');
    label.className = 'pause-item-label';
    label.setAttribute('for', `pause-step-${index}`);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `pause-step-${index}`;
    checkbox.className = 'pause-checkbox';

    const span = document.createElement('span');
    span.className = 'pause-item-text';
    span.textContent = labelText;

    label.append(checkbox, span);
    li.appendChild(label);
    els.pauseChecklist.appendChild(li);
  });
}

function buildSafeReportText(result) {
  const hi = state.lang === 'hi';
  const sourceLabel =
    result.analysis_source === 'local-text-inspection'
      ? hi
        ? 'केवल टेक्स्ट लिंक जाँच'
        : 'Text-only URL inspection'
      : result.analysis_source?.startsWith('ai-')
        ? hi
          ? 'AI-सहायता प्राप्त जाँच'
          : 'AI-assisted check'
        : hi
          ? 'डेमो विश्लेषण (नियम-आधारित)'
          : 'Demo analysis (rule-based)';

  const riskDisplay = hi ? RISK_LABEL_HI[result.risk_level] || result.risk_level : result.risk_level;

  const lines = hi
    ? [
        'SCAMSATHI सुरक्षित सारांश',
        `मूल्यांकन: ${riskDisplay}`,
        `जाँच प्रकार: ${sourceLabel} (${result.content_type})`,
        '',
        `सारांश: ${result.summary}`,
      ]
    : [
        'SCAMSATHI SAFE SUMMARY',
        `Assessment: ${riskDisplay}`,
        `Check type: ${sourceLabel} (${result.content_type})`,
        '',
        `Summary: ${result.summary}`,
      ];

  if (state.lastInputMasked) {
    lines.push(
      '',
      hi ? 'जाँचा गया टेक्स्ट (निजी जानकारी छिपाई गई):' : 'Checked text (personal details masked):',
      state.lastInputMasked
    );
  }

  if (result.warning_signs?.length) {
    lines.push('', hi ? 'मिले हुए संकेत:' : 'Clues observed:');
    result.warning_signs.forEach((w, i) => {
      lines.push(`${i + 1}. ${w.clue} — ${w.explanation}`);
    });
  }

  if (result.recommended_actions?.length) {
    lines.push('', hi ? 'सबसे सुरक्षित अगले कदम:' : 'Safest next steps:');
    result.recommended_actions.forEach((a, i) => {
      lines.push(`${i + 1}. ${a}`);
    });
  }

  lines.push(
    '',
    hi
      ? 'नोट: ScamSathi केवल सावधानीपूर्ण मार्गदर्शन देता है और यह साबित नहीं कर सकता कि कोई संदेश या वेबसाइट असली है या नकली।'
      : 'Note: ScamSathi gives cautious guidance only and cannot prove whether something is genuine or fraudulent.'
  );

  return lines.join('\n');
}

async function submitAnalysis(value) {
  const originalLabel = MODE_CONFIG[state.lang][state.mode].buttonText;
  els.submitBtn.disabled = true;
  els.submitBtn.setAttribute('aria-busy', 'true');
  els.submitBtn.textContent = state.lang === 'hi' ? 'जाँच हो रही है...' : 'Checking safely...';

  try {
    const endpoint = state.mode === 'link' ? '/api/inspect-link' : '/api/analyze';
    const payload =
      state.mode === 'link'
        ? { url: value, lang: state.lang }
        : { mode: state.mode, text: value, lang: state.lang };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Could not check that input right now.');
    }

    renderResults(data, value);
  } catch (err) {
    showInlineError(err.message || 'Unable to complete the check right now. Please try again.');
  } finally {
    els.submitBtn.disabled = false;
    els.submitBtn.removeAttribute('aria-busy');
    els.submitBtn.textContent = originalLabel;
  }
}

function setupVoiceButtonVisibility() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec || state.mode === 'link') {
    els.voiceInputBtn.hidden = true;
    return;
  }
  els.voiceInputBtn.hidden = false;
  els.voiceInputBtn.textContent = state.isListening ? t('stopSpeakBtn') : t('speakBtn');
}

function setupPasteButtonVisibility() {
  if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
    els.pasteBtn.hidden = false;
  }
}

// Event listeners
els.textarea.addEventListener('input', updateCharCount);
els.urlInput.addEventListener('input', updateCharCount);

els.pasteBtn.addEventListener('click', async () => {
  clearInlineError();
  try {
    const clipText = await navigator.clipboard.readText();
    if (!clipText || !clipText.trim()) {
      showInlineError(
        state.lang === 'hi'
          ? 'क्लिपबोर्ड खाली है। कृपया संदेश या लिंक यहाँ पेस्ट करें।'
          : 'Your clipboard looks empty. Paste or type text directly below.'
      );
      return;
    }
    const activeEl = getActiveInputEl();
    activeEl.value = clipText.trim();
    updateCharCount();
    activeEl.focus();
  } catch {
    showInlineError(
      state.lang === 'hi'
        ? 'ब्राउज़र ने क्लिपबोर्ड पढ़ने की अनुमति नहीं दी—कृपया बॉक्स में दबाकर पेस्ट करें।'
        : 'Browser blocked clipboard access—click inside the box and press Ctrl+V or Cmd+V to paste.'
    );
  }
});

els.langToggleBtn.addEventListener('click', () => {
  stopSpeech();
  state.lang = state.lang === 'en' ? 'hi' : 'en';
  applyTranslations();
  if (state.lastResult && state.lastRawInput) {
    submitAnalysis(state.lastRawInput);
  }
});

els.textSizeBtn.addEventListener('click', () => {
  state.largeText = !state.largeText;
  document.documentElement.classList.toggle('large-text', state.largeText);
  els.textSizeBtn.setAttribute('aria-pressed', state.largeText ? 'true' : 'false');
});

els.quickCalmBtn.addEventListener('click', () => {
  state.pausePath = 'before';
  buildPauseChecklist(state.lastResult);
  els.backToResultsBtn.hidden = !state.lastResult;
  els.resultsSection.hidden = true;
  els.reportSection.hidden = true;
  els.pauseSection.hidden = false;
  updateSpeechButtons();
  focusSection(els.pauseSection);
});

els.runDemoBtn.addEventListener('click', async () => {
  const spotlight = state.samples.find((s) => s.id === 'demo-digital-arrest') || state.samples[0];
  if (!spotlight) return;
  state.demoTourActive = true;
  updateDemoTourStep(1);
  loadSampleIntoChecker(spotlight, { autoSubmit: true });
});

els.closeDemoTourBtn.addEventListener('click', () => {
  state.demoTourActive = false;
  els.demoTourBanner.hidden = true;
});

els.patternTiles.forEach((tile) => {
  tile.addEventListener('click', () => {
    const id = tile.dataset.sampleId;
    const sample = state.samples.find((s) => s.id === id);
    if (!sample) return;
    loadSampleIntoChecker(sample, { autoSubmit: true });
  });
});

els.modeButtons.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    setMode(btn.dataset.mode, { preserveValue: true });
    getActiveInputEl().focus();
  });

  btn.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const dir = event.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + dir + els.modeButtons.length) % els.modeButtons.length;
    const nextBtn = els.modeButtons[nextIdx];
    setMode(nextBtn.dataset.mode, { preserveValue: true });
    nextBtn.focus();
  });
});

els.toggleSamplesBtn.addEventListener('click', () => {
  const willOpen = els.samplesPanel.hidden;
  els.samplesPanel.hidden = !willOpen;
  els.toggleSamplesBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
});

els.closeSamplesBtn.addEventListener('click', () => {
  els.samplesPanel.hidden = true;
  els.toggleSamplesBtn.setAttribute('aria-expanded', 'false');
  els.toggleSamplesBtn.focus();
});

els.voiceInputBtn.addEventListener('click', () => {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) return;

  if (state.isListening && state.recognition) {
    state.recognition.stop();
    return;
  }

  const rec = new SpeechRec();
  rec.lang = state.lang === 'hi' ? 'hi-IN' : 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    state.isListening = true;
    els.voiceInputBtn.textContent = t('stopSpeakBtn');
    els.voiceStatus.textContent =
      state.lang === 'hi' ? 'सुन रहा है... कृपया बोलें।' : 'Listening... speak calmly whenever ready.';
    els.voiceStatus.hidden = false;
  };

  rec.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    if (transcript) {
      els.textarea.value = els.textarea.value
        ? `${els.textarea.value.trim()} ${transcript}`
        : transcript;
      updateCharCount();
    }
  };

  rec.onerror = () => {
    els.voiceStatus.textContent =
      state.lang === 'hi'
        ? 'माइक्रोफ़ोन उपलब्ध नहीं हो सका। आप यहाँ टाइप या पेस्ट कर सकते हैं।'
        : 'Microphone was not available. You can type or paste here instead.';
  };

  rec.onend = () => {
    state.isListening = false;
    els.voiceInputBtn.textContent = t('speakBtn');
  };

  state.recognition = rec;
  rec.start();
});

els.clearBtn.addEventListener('click', () => {
  stopSpeech();
  els.textarea.value = '';
  els.urlInput.value = '';
  updateCharCount();
  els.sampleWhyBox.hidden = true;
  els.resultsSection.hidden = true;
  els.pauseSection.hidden = true;
  els.reportSection.hidden = true;
  els.demoTourBanner.hidden = true;
  state.demoTourActive = false;
  state.activeSampleId = null;
  state.lastResult = null;
  state.lastRawInput = '';
  state.lastInputMasked = '';
  clearInlineError();
  getActiveInputEl().focus();
});

els.form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearInlineError();

  const activeEl = getActiveInputEl();
  const value = activeEl.value.trim();

  if (!value) {
    showInlineError(
      state.lang === 'hi'
        ? 'कृपया पहले कोई संदेश, लिंक या विवरण डालें—या "उदाहरण आज़माएं" चुनें।'
        : state.mode === 'link'
          ? 'Please paste a website link (URL) first, or choose "Try a sample".'
          : state.mode === 'call'
            ? 'Please write a short description of the call or offer first, or choose "Try a sample".'
            : 'Please paste a message first, or choose "Try a sample".'
    );
    activeEl.focus();
    return;
  }

  await submitAnalysis(value);
});

els.listenResultBtn.addEventListener('click', () => {
  if (!state.lastResult) return;
  const r = state.lastResult;
  const steps = (r.recommended_actions || []).slice(0, 3).join('. ');
  speakTextCalmly(`${r.risk_level}. ${r.summary}. ${steps}`);
});

els.listenPauseBtn.addEventListener('click', () => {
  const items = Array.from(els.pauseChecklist.querySelectorAll('.pause-item-text')).map(
    (el, i) => `${i + 1}. ${el.textContent}`
  );
  speakTextCalmly(`${t('pauseHeading')}. ${items.join('. ')}`);
});

els.openPauseBtn.addEventListener('click', () => {
  stopSpeech();
  state.pausePath = 'before';
  els.backToResultsBtn.hidden = false;
  buildPauseChecklist(state.lastResult);
  els.resultsSection.hidden = true;
  els.reportSection.hidden = true;
  els.pauseSection.hidden = false;
  updateSpeechButtons();
  updateDemoTourStep(3);
  focusSection(els.pauseSection);
});

const pauseTabs = [els.pauseTabBefore, els.pauseTabAfter];
pauseTabs.forEach((tab, idx) => {
  tab.addEventListener('click', () => {
    state.pausePath = tab === els.pauseTabAfter ? 'after' : 'before';
    buildPauseChecklist(state.lastResult);
  });

  tab.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const dir = event.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + dir + pauseTabs.length) % pauseTabs.length;
    const nextTab = pauseTabs[nextIdx];
    state.pausePath = nextTab === els.pauseTabAfter ? 'after' : 'before';
    buildPauseChecklist(state.lastResult);
    nextTab.focus();
  });
});

els.backToResultsBtn.addEventListener('click', () => {
  stopSpeech();
  els.pauseSection.hidden = true;
  els.resultsSection.hidden = false;
  updateDemoTourStep(2);
  focusSection(els.resultsSection);
});

els.openReportBtn.addEventListener('click', () => {
  stopSpeech();
  if (!state.lastResult) return;
  els.reportPreview.value = buildSafeReportText(state.lastResult);
  els.reportFeedback.textContent = '';
  els.shareReportBtn.hidden = typeof navigator.share !== 'function';
  els.resultsSection.hidden = true;
  els.pauseSection.hidden = true;
  els.reportSection.hidden = false;
  updateDemoTourStep(3);
  focusSection(els.reportSection);
});

els.closeReportBtn.addEventListener('click', () => {
  els.reportSection.hidden = true;
  els.resultsSection.hidden = false;
  updateDemoTourStep(2);
  focusSection(els.resultsSection);
});

els.copyReportBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(els.reportPreview.value);
    els.reportFeedback.textContent =
      state.lang === 'hi'
        ? 'सुरक्षित सारांश क्लिपबोर्ड पर कॉपी हो गया।'
        : 'Safe summary copied to your clipboard.';
  } catch {
    els.reportPreview.select();
    els.reportFeedback.textContent =
      state.lang === 'hi'
        ? 'सारांश चुन लिया गया है—कॉपी करने के लिए Ctrl+C या Cmd+C दबाएं।'
        : 'Selected the summary text—press Ctrl+C or Cmd+C to copy.';
  }
});

els.downloadReportBtn.addEventListener('click', () => {
  const blob = new Blob([els.reportPreview.value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'scamsathi-safe-summary.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  els.reportFeedback.textContent =
    state.lang === 'hi'
      ? 'scamsathi-safe-summary.txt के रूप में सेव किया गया।'
      : 'Saved as scamsathi-safe-summary.txt.';
});

els.printReportBtn.addEventListener('click', () => {
  window.print();
});

els.shareReportBtn.addEventListener('click', async () => {
  if (typeof navigator.share !== 'function') return;
  try {
    await navigator.share({
      title: 'ScamSathi Safe Summary',
      text: els.reportPreview.value,
    });
    els.reportFeedback.textContent =
      state.lang === 'hi' ? 'सुरक्षित सारांश साझा किया गया।' : 'Shared safe summary.';
  } catch {
    // User cancelled share sheet
  }
});

setupPasteButtonVisibility();
setupVoiceButtonVisibility();
updateSpeechButtons();
updateCharCount();
loadHealthAndSamples();
