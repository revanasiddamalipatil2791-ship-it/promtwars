/**
 * Clearly fictional, safe sample scenarios for learning and 60-second demos.
 */

export const SAMPLES = [
  {
    id: 'demo-digital-arrest',
    mode: 'call',
    badge: '60-sec Demo Spotlight',
    badge_hi: '60-सेकंड डेमो उदाहरण',
    title: 'Fake "Digital Arrest" & Customs Parcel Call',
    title_hi: 'नकली "डिजिटल अरेस्ट" और कस्टम्स पार्सल कॉल',
    approach: 'Unexpected phone call claiming to be courier support, transferred to a "police officer" on video call.',
    approach_hi: 'कूरियर सपोर्ट होने का दावा करने वाली अचानक आई कॉल, जिसे वीडियो कॉल पर "पुलिस अधिकारी" से जोड़ा गया।',
    hook: 'Creates intense fear of arrest and orders the person not to hang up or tell family members.',
    hook_hi: 'गिरफ्तारी का गहरा डर दिखाकर फ़ोन न काटने और परिवार को न बताने का आदेश देता है।',
    whyRisky:
      'Real police, courts, and government officers do not conduct arrests over video calls, demand money to "clear" a case, or forbid you from talking to family.',
    whyRisky_hi:
      'असली पुलिस, अदालत या सरकारी अधिकारी वीडियो कॉल पर गिरफ्तारी नहीं करते, केस खत्म करने के पैसे नहीं मांगते और परिवार से बात करने से मना नहीं करते।',
    text:
      'Someone called saying a courier parcel in my name with illegal items was stopped at customs. They transferred me to a man in a police uniform on video call who said I am under "digital arrest" by CBI. He told me not to disconnect the call, not to tell anyone in my house, and to transfer Rs 45,000 for verification right now or officers will come arrest me.',
  },
  {
    id: 'sms-bank-kyc',
    mode: 'message',
    badge: 'Banking & KYC',
    badge_hi: 'बैंक और KYC',
    title: 'Urgent Bank KYC Account-Block SMS',
    title_hi: 'बैंक KYC खाता बंद होने का ज़रूरी SMS',
    approach: 'Text message pretending to be from a bank.',
    approach_hi: 'बैंक की ओर से होने का दावा करने वाला SMS संदेश।',
    hook: 'Threatens immediate account suspension within 2 hours unless you click a link and enter OTP.',
    hook_hi: 'लिंक खोलकर OTP न डालने पर 2 घंटे में खाता बंद करने की धमकी देता है।',
    whyRisky:
      'Combines artificial deadline pressure with a non-official website link and a request for sensitive details.',
    whyRisky_hi:
      'इसमें कम समय की घबराहट, एक गैर-आधिकारिक वेबसाइट लिंक और गोपनीय जानकारी की मांग एक साथ है।',
    text:
      'DEAR CUSTOMER: Your SBI bank account will be BLOCKED today in 2 hours because your KYC is expired. Update PAN and OTP immediately at http://sbi-kyc-verify-now.example/login to avoid freeze.',
  },
  {
    id: 'whatsapp-job-fee',
    mode: 'message',
    badge: 'Job Seeker',
    badge_hi: 'नौकरी ऑफ़र',
    title: 'Work-From-Home Task Job Asking for Deposit',
    title_hi: 'घर से काम और रजिस्ट्रेशन फीस की मांग',
    approach: 'Unsolicited WhatsApp message offering easy daily income.',
    approach_hi: 'आसान रोज़ाना कमाई का लालच देने वाला अनचाहा WhatsApp संदेश।',
    hook: 'Promises high pay for simple tasks, then asks for a refundable "registration deposit".',
    hook_hi: 'छोटे कामों के बदले मोटी कमाई का वादा करके वापस मिलने वाली "रजिस्ट्रेशन फीस" मांगता है।',
    whyRisky:
      'Legitimate employers do not ask job seekers to pay upfront fees or deposits to unlock salary or tasks.',
    whyRisky_hi:
      'असली कंपनियाँ नौकरी देने या कमाई निकालने के लिए पहले से कोई फीस या डिपॉजिट नहीं मांगतीं।',
    text:
      'Hello! Part-time work from home job: earn Rs 3,500 to 6,000 daily just by liking YouTube videos on your phone. No experience needed. Join our Telegram HR group and pay a Rs 950 refundable registration fee to activate your account today.',
  },
  {
    id: 'link-lookalike',
    mode: 'link',
    badge: 'Suspicious Link',
    badge_hi: 'संदिग्ध लिंक',
    title: 'Lookalike Bank Login Address',
    title_hi: 'मिलता-जुलता नकली बैंक लॉगिन पता',
    approach: 'Link sent inside a payment or account warning message.',
    approach_hi: 'भुगतान या खाता चेतावनी संदेश के अंदर भेजा गया लिंक।',
    hook: 'Puts a familiar brand name at the start of the web address so it looks official at a quick glance.',
    hook_hi: 'वेब पते की शुरुआत में जाना-पहचाना बैंक नाम रखता है ताकि पहली नज़र में असली दिखे।',
    whyRisky:
      'The real website domain is the part right before the first "/" (after removing extra dots). Putting a brand name before a hyphen or in a subdomain is a classic trick.',
    whyRisky_hi:
      'असली वेबसाइट डोमेन पहले "/" से ठीक पहले का आखिरी हिस्सा होता है। शुरुआत में बैंक का नाम जोड़ना एक आम चाल है।',
    text: 'https://hdfcbank.secure-kyc-update.example/verify?user=9876500001',
  },
  {
    id: 'investment-guaranteed',
    mode: 'message',
    badge: 'Investment',
    badge_hi: 'निवेश लालच',
    title: 'Guaranteed Double-Return Trading Group',
    title_hi: 'गारंटीड दोगुने मुनाफे वाला ट्रेडिंग ग्रुप',
    approach: 'Social media or messaging group invite from a "VIP mentor".',
    approach_hi: '"VIP मेंटर" की ओर से सोशल मीडिया या मैसेजिंग ग्रुप का न्योता।',
    hook: 'Promises guaranteed 40% weekly profits with zero risk if you invest before tonight.',
    hook_hi: 'आज रात से पहले पैसे लगाने पर बिना किसी जोखिम के हर हफ्ते 40% पक्के मुनाफे का वादा करता है।',
    whyRisky:
      'No genuine investment can guarantee high returns with zero risk. Time pressure pushes people to send money before checking.',
    whyRisky_hi:
      'कोई भी असली निवेश बिना जोखिम के पक्के बड़े मुनाफे की गारंटी नहीं दे सकता। समय की कमी जाँच करने से रोकती है।',
    text:
      'VIP Trading Alert: Our AI stock & crypto group guarantees 40% profit in 7 days with 100% safety. Only 3 seats left tonight! Send minimum Rs 10,000 via UPI to start earning immediately.',
  },
  {
    id: 'benign-otp-notice',
    mode: 'message',
    badge: 'Compare: Normal Alert',
    badge_hi: 'तुलना: सामान्य अलर्ट',
    title: 'Standard Bank Login Alert (For Comparison)',
    title_hi: 'सामान्य बैंक लॉगिन अलर्ट (तुलना के लिए)',
    approach: 'Automated security SMS triggered when someone signs in.',
    approach_hi: 'साइन-इन के समय आने वाला स्वचालित सुरक्षा SMS।',
    hook: 'Does not ask you to click a link, call an unknown number, or share your code.',
    hook_hi: 'इसमें न लिंक खोलने को कहा जाता है, न किसी अनजान नंबर पर कॉल करने या कोड बताने को कहा जाता है।',
    whyRisky:
      'Even a normal-looking alert deserves a quick check: if YOU did not just try to log in, secure your account through your official bank app.',
    whyRisky_hi:
      'सामान्य दिखने वाले अलर्ट पर भी यह ध्यान दें: यदि आपने खुद लॉगिन नहीं किया है, तो आधिकारिक बैंक ऐप से खाता सुरक्षित करें।',
    text:
      '482910 is your OTP to sign in to ExampleBank netbanking. Never share this OTP with anyone, including bank staff. If you did not request this, contact ExampleBank through our official app.',
  },
];
