/**
 * Transparent rule-based Demo analysis engine for messages and call descriptions.
 * Supports English and Hindi/Hinglish patterns, returns exact match snippets for inline highlighting,
 * and evaluates combined context rather than treating a single keyword as proof.
 */

import { inspectLinkLocally } from './linkInspector.mjs';

function findMatchInfo(text, regex) {
  const match = text.match(regex);
  if (!match) return { snippet: null, exact: null };
  const exact = match[0];
  const idx = match.index ?? 0;
  const start = Math.max(0, idx - 16);
  const end = Math.min(text.length, idx + exact.length + 22);
  const raw = text.slice(start, end).replace(/\s+/g, ' ').trim();
  return {
    snippet: `${start > 0 ? '...' : ''}${raw}${end < text.length ? '...' : ''}`,
    exact,
  };
}

export function analyzeWithDemoRules(text, inputMode = 'message', lang = 'en') {
  const hi = lang === 'hi';
  const cleaned = text.trim();
  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

  if (
    cleaned.length < 18 ||
    (wordCount < 4 && !/https?:\/\/|www\.|otp|pin|cbi|kyc|ओटीपी|केवाईसी/i.test(cleaned))
  ) {
    return {
      risk_level: 'Unable to assess',
      summary: hi
        ? 'चेतावनी के संकेतों को समझने के लिए यहाँ पर्याप्त जानकारी नहीं है।'
        : 'There is not enough detail here to spot clear warning signs or explain what is happening.',
      warning_signs: [],
      recommended_actions: hi
        ? [
            'पूरा संदेश पेस्ट करें या दो-तीन वाक्य और लिखें कि किसने संपर्क किया, क्या कहा और क्या करने को बोला।',
            'अगर कोई अभी पैसे, OTP/PIN या निजी जानकारी मांग रहा है, तो जवाब देने से पहले रुकें।',
            'खुद खोजे गए आधिकारिक नंबर या वेबसाइट से सीधे संस्था से पुष्टि करें।',
          ]
        : [
            'Paste the full message or add a couple more sentences about who contacted you, what they claimed, and what they asked you to do.',
            'If someone is asking for money, a code (OTP/PIN), or personal details right now, pause before replying.',
            'Check directly with the person or organization using an official website or number you find yourself.',
          ],
      uncertainties: hi
        ? [
            'डेमो विश्लेषण सरल टेक्स्ट नियमों का उपयोग करता है और संकेत पकड़ने के लिए पर्याप्त संदर्भ चाहता है।',
            'छोटा संदेश भी जोखिम भरा या असली हो सकता है—यह जाँच दोनों साबित नहीं कर सकती।',
          ]
        : [
            'Demo analysis uses transparent text rules and needs enough context to spot patterns.',
            'Even a short message can still be risky or genuine—this check cannot prove either.',
          ],
      content_type: inputMode === 'call' ? (hi ? 'फ़ोन कॉल का विवरण' : 'phone call description') : (hi ? 'छोटा टेक्स्ट' : 'short text'),
      analysis_source: 'demo-rules',
    };
  }

  const warningSigns = [];
  const categoriesHit = new Set();
  let weight = 0;

  const hasProtectiveNotice =
    /\b(never share|do not share|don't share|if you did not request|ignore if not requested)\b|कभी साझा न करें|किसी को न बताएं/i.test(
      cleaned
    );

  // 1. Fake police / CBI / customs / "digital arrest" threats (English + Hindi/Hinglish)
  const digitalArrestRx =
    /\b(digital arrest|cbi|cyber\s*crime|narcotics|customs|arrest warrant|police officer|money laundering|aadhaar misused|parcel.*illegal|drugs.*parcel|trai.*disconnect|giraftar|police case)\b|डिजिटल अरेस्ट|गिरफ्तार|सीबीआई|पुलिस केस|कस्टम्स/i;
  if (digitalArrestRx.test(cleaned)) {
    categoriesHit.add('authority_threat');
    weight += 3;
    const { snippet, exact } = findMatchInfo(cleaned, digitalArrestRx);
    warningSigns.push({
      clue: snippet || (hi ? 'पुलिस, सीबीआई, कस्टम्स या "डिजिटल अरेस्ट" का दावा' : 'Claims of police, CBI, customs, or "digital arrest"'),
      match_text: exact,
      explanation: hi
        ? 'ठग डराने के लिए पुलिस, कस्टम्स या सरकारी अधिकारी बनने का नाटक करते हैं। असली अधिकारी वीडियो कॉल पर किसी को गिरफ्तार नहीं करते और केस बंद करने के लिए पैसे नहीं मांगते।'
        : 'Scammers pretend to be police, customs, or government officers to scare people. Real officials do not arrest anyone over a video call or demand money to close a case.',
    });
  }

  // 2. Secrecy, isolation, or pressure to stay on the call
  const isolationRx =
    /\b(do not disconnect|don't disconnect|stay on the (call|line|video)|don't tell anyone|do not tell|tell no one|keep.*confidential|lock the door|do not hang up|video call.*police|kisi ko mat batana|call mat katna)\b|किसी को मत बताना|कॉल मत काटना/i;
  if (isolationRx.test(cleaned)) {
    categoriesHit.add('isolation');
    weight += 3;
    const { snippet, exact } = findMatchInfo(cleaned, isolationRx);
    warningSigns.push({
      clue: snippet || (hi ? 'फ़ोन पर बने रहने या किसी को न बताने का दबाव' : 'Pressure to stay on the line or keep secrets'),
      match_text: exact,
      explanation: hi
        ? 'फ़ोन न काटने या परिवार को न बताने के लिए कहना बहुत बड़ा चेतावनी संकेत है। ठग आपको अलग-थलग करते हैं ताकि कोई मदद न कर सके।'
        : 'Being told not to hang up or not to talk to family is a strong warning sign. Scammers isolate you so nobody nearby can help you spot the trick.',
    });
  }

  // 3. Requests for OTP, PIN, password, card details, or remote screen-sharing apps
  const credentialRx =
    /\b(share.*otp|send.*otp|enter.*otp|give.*otp|tell.*otp|otp batao|otp bhejo|upi\s*pin|atm\s*pin|cvv|card number|netbanking password|anydesk|teamviewer|quicksupport|rustdesk|screen\s*shar(e|ing)|remote access)\b|ओटीपी बताएं|ओटीपी भेजें|स्क्रीन शेयर/i;
  const genericOtpRx = /\b(otp|pin|password|cvv)\b|ओटीपी|पिन/i;
  if (credentialRx.test(cleaned)) {
    categoriesHit.add('credentials');
    weight += 3;
    const { snippet, exact } = findMatchInfo(cleaned, credentialRx);
    warningSigns.push({
      clue: snippet || (hi ? 'गोपनीय कोड या रिमोट एक्सेस की मांग' : 'Request for secret codes or remote access'),
      match_text: exact,
      explanation: hi
        ? 'OTP, PIN, पासवर्ड या स्क्रीन-शेयरिंग ऐप से किसी को आपके बैंक खाते या फोन का सीधा नियंत्रण मिल जाता है। असली सपोर्ट स्टाफ़ इन्हें कभी नहीं मांगता।'
        : 'OTPs, PINs, passwords, and screen-sharing apps give someone direct control over your bank account or phone. Genuine support staff never need them.',
    });
  } else if (genericOtpRx.test(cleaned) && !hasProtectiveNotice) {
    categoriesHit.add('credentials_mention');
    weight += 1;
    const { snippet, exact } = findMatchInfo(cleaned, genericOtpRx);
    warningSigns.push({
      clue: snippet || 'Mentions OTP, PIN, or password',
      match_text: exact,
      explanation: hi
        ? 'जाँचें कि कोड या पासवर्ड क्यों मांगा जा रहा है। जब तक आपने खुद लॉगिन या भुगतान शुरू न किया हो, कभी कोड न डालें।'
        : 'Check why a code or password is being mentioned. Never enter or read out a code unless you started the login or payment yourself.',
    });
  }

  // 4. Bank / KYC / account blocking / UPI payment lure
  const bankKycRx =
    /\b(kyc\s*(expired|pending|update|suspend)|account\s*(will be\s*)?(blocked|suspended|frozen|closed)|khata\s*band|pan\s*update|electricity\s*(disconnected|cut)|sim\s*(blocked|deactivated)|approve.*collect|enter pin to receive)\b|खाता बंद|केवाईसी अपडेट|बिजली कट/i;
  if (bankKycRx.test(cleaned)) {
    categoriesHit.add('bank_kyc');
    weight += 2;
    const { snippet, exact } = findMatchInfo(cleaned, bankKycRx);
    warningSigns.push({
      clue: snippet || 'Threat of account, SIM, or utility disconnection',
      match_text: exact,
      explanation: hi
        ? 'बैंक खाता, सिम कार्ड या बिजली आज बंद होने की धमकी घबराहट पैदा करने की आम चाल है। याद रखें: पैसे पाने के लिए कभी UPI PIN नहीं डालना पड़ता।'
        : 'Warning that your bank account, SIM card, or power will be shut off today is a common panic hook. Also remember: you never enter a UPI PIN to receive money.',
    });
  }

  // 5. Courier / parcel-fee scams
  const courierRx =
    /\b(parcel|courier|package|redelivery|delivery failed|customs duty|customs fee|shipment held|incomplete address.*pay)\b|पार्सल|कूरियर/i;
  if (courierRx.test(cleaned) && /\b(fee|pay|click|link|Rs|₹|\$|update|seized|शुल्क|पैसे)\b/i.test(cleaned)) {
    categoriesHit.add('courier');
    weight += 2;
    const { snippet, exact } = findMatchInfo(cleaned, courierRx);
    warningSigns.push({
      clue: snippet || 'Unexpected parcel or customs fee claim',
      match_text: exact,
      explanation: hi
        ? 'फर्जी डिलीवरी संदेश छोटे शुल्क का बहाना बनाकर नकली वेबसाइट पर कार्ड विवरण लेने की कोशिश करते हैं।'
        : 'Fake delivery messages try to get you to pay a small fee or enter card details on a lookalike tracking page.',
    });
  }

  // 6. Job offers requesting upfront fees, deposits, or suspicious tasks
  const jobFeeDemandRx =
    /\b(registration fee|security deposit|processing fee|activation fee|prepaid task|deposit to (start|unlock|activate)|registration shulk)\b|रजिस्ट्रेशन फीस|सिक्योरिटी डिपॉजिट/i;
  if (jobFeeDemandRx.test(cleaned)) {
    categoriesHit.add('job_scam');
    weight += 3;
    const { snippet, exact } = findMatchInfo(cleaned, jobFeeDemandRx);
    warningSigns.push({
      clue: snippet || 'Job offer asking for an upfront fee or deposit',
      match_text: exact,
      explanation: hi
        ? 'असली कंपनियाँ नौकरी देने या कमाई निकालने के लिए उम्मीदवारों से कोई फीस या डिपॉजिट नहीं मांगतीं।'
        : 'Real employers do not ask job seekers to pay a deposit or "registration fee" to get hired or unlock earnings.',
    });
  }

  const jobEasyMoneyRx =
    /\b(like.*videos.*earn|work from home.*\d+|earn.*\d+.*daily|telegram.*hr|part-time.*daily|ghar baithe kamaye)\b|घर बैठे कमाएं/i;
  if (jobEasyMoneyRx.test(cleaned)) {
    categoriesHit.add('job_scam');
    weight += 2;
    const { snippet, exact } = findMatchInfo(cleaned, jobEasyMoneyRx);
    warningSigns.push({
      clue: snippet || 'Promises high daily pay for simple online tasks',
      match_text: exact,
      explanation: hi
        ? 'वीडियो लाइक करने या आसान ऑनलाइन काम से रोज़ बड़ी कमाई का वादा टास्क-स्कैम का आम लालच है।'
        : 'Offers of large daily income for liking videos or quick tasks on Telegram/WhatsApp are a common lure for task scams.',
    });
  }

  // 7. Guaranteed or unusually high investment returns
  const investRx =
    /\b(guaranteed\s*(profit|return)|double your money|paise double|100%\s*(safe|profit|guaranteed)|vip trading|crypto.*guaranteed|\d+%\s*(daily|weekly)\s*(return|profit))\b|गारंटीड मुनाफा|पैसे डबल/i;
  if (investRx.test(cleaned)) {
    categoriesHit.add('investment');
    weight += 3;
    const { snippet, exact } = findMatchInfo(cleaned, investRx);
    warningSigns.push({
      clue: snippet || 'Promise of guaranteed or unusually high profits',
      match_text: exact,
      explanation: hi
        ? 'कोई भी असली निवेश बिना जोखिम के तेज़ और गारंटीड मुनाफे का वादा नहीं कर सकता।'
        : 'No legitimate investment can promise guaranteed fast profits with zero risk.',
    });
  }

  // 8. Urgency and time pressure
  const urgencyRx =
    /\b(immediately|right now|within\s*\d+\s*(hour|hr|minute|min)|today only|urgent|last warning|final notice|expires today|only \d+ seats? left|turant|abhi ke abhi)\b|तुरंत|अभी के अभी|आखिरी चेतावनी/i;
  if (urgencyRx.test(cleaned)) {
    categoriesHit.add('urgency');
    weight += 2;
    const { snippet, exact } = findMatchInfo(cleaned, urgencyRx);
    warningSigns.push({
      clue: snippet || 'Strong urgency or strict countdown deadline',
      match_text: exact,
      explanation: hi
        ? 'जल्दबाज़ी ("2 घंटे में" या "अभी") इसलिए बनाई जाती है ताकि आप रुककर जाँच न कर सकें।'
        : 'Rushing you ("act in 2 hours" or "right now") is meant to stop you from pausing to double-check.',
    });
  }

  // 9. Money transfer / gift card / payment pressure
  const moneyRequestRx =
    /\b(transfer\s*(?:a\s+|the\s+)?(rs|₹|\$|money|amount|funds)|send\s*(?:a\s+|the\s+)?(rs|₹|\$|money)|pay\s*(?:a\s+|the\s+)?(rs|₹|\$|fee|deposit)|upi|gift card|bitcoin|crypto wallet|verification fee|paise bhejo)\b|पैसे भेजें|रुपये भेजें/i;
  if (moneyRequestRx.test(cleaned)) {
    categoriesHit.add('money_request');
    weight += 2;
    const { snippet, exact } = findMatchInfo(cleaned, moneyRequestRx);
    warningSigns.push({
      clue: snippet || 'Request to send money or pay a fee',
      match_text: exact,
      explanation: hi
        ? '"वेरिफिकेशन फीस" या मुसीबत से बचने के नाम पर पैसे भेजने की मांग एक बड़ा खतरा है।'
        : 'Requests to transfer money to "verify" an account, avoid trouble, or claim a prize are major warning signs.',
    });
  }

  // 10. Impersonation (family emergency + officials/companies)
  const familyImpersonationRx =
    /\b((hi|hey|hello)\s+(mom|mum|dad|grandma|grandpa|nani|dada|dadi|aunt|uncle|ma|papa|beta)|this is my new number|lost my phone|broke my phone|friend'?s number)\b|मेरा नया नंबर|मेरा फोन टूट|मेरा फोन खो/i;
  const orgImpersonationRx =
    /\b(from\s+(sbi|hdfc|icici|axis|paytm|fedex|dhl|amazon|police|cbi|rbi|income tax|bank manager)|dear customer)\b/i;

  if (familyImpersonationRx.test(cleaned)) {
    categoriesHit.add('impersonation');
    categoriesHit.add('family_impersonation');
    weight += 2;
    const { snippet, exact } = findMatchInfo(cleaned, familyImpersonationRx);
    warningSigns.push({
      clue: snippet || (hi ? 'नए नंबर से परिवारजन या मित्र होने का दावा' : 'Claims to be a family member or friend from a new number'),
      match_text: exact,
      explanation: hi
        ? 'ठग अक्सर रिश्तेदार बनकर नए नंबर से तुरंत मदद या पैसे मांगते हैं। हमेशा उनके पुराने नंबर पर कॉल करके पुष्टि करें।'
        : 'Scammers often pretend to be a relative texting from a new or borrowed number and ask for urgent help or money. Always call them on their old saved number first.',
    });
  } else if (orgImpersonationRx.test(cleaned) && (weight > 0 || /http|www\.|pay|send|help/i.test(cleaned))) {
    categoriesHit.add('impersonation');
    weight += 1;
    const { snippet, exact } = findMatchInfo(cleaned, orgImpersonationRx);
    warningSigns.push({
      clue: snippet || (hi ? 'बैंक, कंपनी या सरकारी अधिकारी होने का दावा' : 'Claims to be a bank, company, or official'),
      match_text: exact,
      explanation: hi
        ? 'कॉलर आईडी, प्रोफ़ाइल फ़ोटो और नाम आसानी से नकली बनाए जा सकते हैं। हमेशा पहले से भरोसेमंद नंबर या ऐप से पुष्टि करें।'
        : 'Caller IDs, profile photos, and display names are easy to fake. Always confirm identity through a number or app you already trust.',
    });
  }

  // 11. Check any URLs embedded inside the message (text-only inspection)
  const schemeOrWwwUrls = cleaned.match(/(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+)/gi) || [];
  const bareShortOrRiskyUrls =
    cleaned.match(
      /(?<![@\w.-])\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|rb\.gy|cutt\.ly|shorturl\.at|rebrand\.ly|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:xyz|top|click|link|tk|ml|ga|cf|gq|vip|online|buzz|example))\/[^\s<>"]*/gi
    ) || [];
  const embeddedUrls = schemeOrWwwUrls.length > 0 ? schemeOrWwwUrls : bareShortOrRiskyUrls;
  let embeddedLinkParts = null;
  if (embeddedUrls.length > 0) {
    const firstUrlCheck = inspectLinkLocally(embeddedUrls[0], lang);
    embeddedLinkParts = firstUrlCheck.parsed_parts || null;
    if (firstUrlCheck.risk_level === 'High risk signs') {
      weight += 3;
      categoriesHit.add('suspicious_link');
      warningSigns.push({
        clue: hi
          ? `संदेश में मौजूद लिंक (${embeddedUrls[0].slice(0, 60)})`
          : `Link in message (${embeddedUrls[0].slice(0, 60)})`,
        match_text: embeddedUrls[0],
        explanation:
          firstUrlCheck.warning_signs[0]?.explanation ||
          (hi
            ? 'इस संदेश के अंदर दिए गए वेब पते में नकली या भ्रमित करने वाले डोमेन संकेत हैं।'
            : 'The web address inside this message shows lookalike or misleading domain patterns.'),
      });
    } else if (firstUrlCheck.warning_signs.length > 0) {
      weight += 1;
      categoriesHit.add('link_present');
      warningSigns.push({
        clue: hi
          ? `संदेश में लिंक शामिल है (${embeddedUrls[0].slice(0, 60)})`
          : `Link included (${embeddedUrls[0].slice(0, 60)})`,
        match_text: embeddedUrls[0],
        explanation: hi
          ? 'अनचाहे संदेशों में दिए गए लिंक अक्सर नकली लॉगिन या भुगतान पेज पर ले जाते हैं।'
          : 'Unexpected messages with links often try to send you to a fake login or payment page.',
      });
    }
  }

  // Approach & Hook summary
  let approach = hi
    ? inputMode === 'call'
      ? 'फ़ोन या वीडियो कॉल, जिसमें किसी ज़रूरी स्थिति या ऑफ़र का दावा किया गया।'
      : 'अनचाहा SMS, ईमेल या चैट संदेश।'
    : inputMode === 'call'
      ? 'Phone or video call claiming an urgent situation or special offer.'
      : 'Unsolicited text, email, or chat message reaching out directly.';

  if (categoriesHit.has('job_scam')) {
    approach = hi
      ? 'अनचाहा नौकरी या पार्ट-टाइम काम का संदेश (अक्सर WhatsApp या Telegram पर)।'
      : 'Unsolicited job or part-time task message (often via WhatsApp or Telegram).';
  } else if (categoriesHit.has('investment')) {
    approach = hi
      ? 'निवेश टिप या "VIP" ट्रेडिंग ग्रुप का आमंत्रण।'
      : 'Promotional investment tip or "VIP" group invite.';
  } else if (categoriesHit.has('courier')) {
    approach = hi
      ? 'किसी अनजान पार्सल या कस्टम्स शुल्क का संदेश।'
      : 'Delivery or customs alert about an unexpected package.';
  } else if (categoriesHit.has('family_impersonation')) {
    approach = hi
      ? 'अनजान या "नए" नंबर से परिवारजन या मित्र बनकर भेजा गया संदेश।'
      : 'Message from an unfamiliar or "new" number claiming to be a family member or friend.';
  } else if (categoriesHit.has('authority_threat')) {
    approach = hi
      ? 'पुलिस, कस्टम्स या सरकारी अधिकारी होने का दावा करने वाली कॉल या संदेश।'
      : 'Call or message claiming to be law enforcement, customs, or a government body.';
  }

  let hook = hi
    ? 'बिना अलग से जाँच किए तुरंत जवाब देने के लिए कहता है।'
    : 'Asks you to respond before you have time to verify independently.';
  if (categoriesHit.has('authority_threat') || categoriesHit.has('isolation')) {
    hook = hi
      ? 'गिरफ्तारी या कानूनी कार्रवाई का डर दिखाता है और फ़ोन न काटने या किसी को न बताने को कहता है।'
      : 'Creates panic with threats of arrest or legal trouble while telling you not to hang up or talk to anyone.';
  } else if (categoriesHit.has('bank_kyc') || categoriesHit.has('urgency')) {
    hook = hi
      ? 'बैंक खाता या नंबर बंद होने का डर दिखाकर तुरंत कार्रवाई का दबाव डालता है।'
      : 'Uses fear of losing access to your bank, phone, or money unless you act immediately.';
  } else if (categoriesHit.has('job_scam') || categoriesHit.has('investment')) {
    hook = hi
      ? 'आसान और गारंटीड कमाई का लालच देकर पहले पैसे या रजिस्ट्रेशन फीस मांगता है।'
      : 'Builds excitement with easy, guaranteed income, then asks for an upfront payment or deposit.';
  } else if (hasProtectiveNotice && weight === 0) {
    hook = hi
      ? 'कोई दबाव या गोपनीयता की चाल नहीं दिखी—सामान्य सुरक्षा अलर्ट जैसा लगता है।'
      : 'No pressure or secrecy hook detected—looks like a standard alert, though you should still check if you triggered it.';
  }

  let riskLevel = 'Needs caution';
  let summary = '';

  if (weight >= 4 || (weight >= 3 && warningSigns.length >= 2)) {
    riskLevel = 'High risk signs';
    summary = hi
      ? 'इसमें धोखाधड़ी के कई मज़बूत संकेत दिखे हैं—जैसे दबाव, धमकी, गोपनीय कोड की मांग या पैसे भेजने का आग्रह। जवाब देने, क्लिक करने या पैसे भेजने से पहले रुकें।'
      : 'This shows multiple strong warning signs commonly used in scams, such as pressure, threats, secret-code requests, or upfront payment demands. Pause before replying, clicking, or sending money.';
  } else if (warningSigns.length > 0) {
    riskLevel = 'Needs caution';
    summary = hi
      ? 'इसमें कुछ ध्यान देने लायक संकेत हैं, हालांकि केवल शब्दों से इरादा साबित नहीं होता। कोई कदम उठाने से पहले अलग से पुष्टि करें।'
      : 'There are warning signs worth checking carefully, though text clues alone cannot prove intent. Verify independently before taking any action.';
  } else if (hasProtectiveNotice) {
    riskLevel = 'Needs caution';
    summary = hi
      ? 'यह एक सामान्य सुरक्षा अलर्ट जैसा दिखता है जिसमें कोड साझा न करने की चेतावनी है—लेकिन यदि आपने खुद लॉगिन नहीं किया, तो आधिकारिक ऐप से अपना खाता सुरक्षित करें।'
      : 'This reads like a routine security alert and includes a reminder not to share your code—but if you did not request this action yourself, secure your account through the official app.';
    warningSigns.push({
      clue: hi ? 'सुरक्षा कोड या लॉगिन सूचना' : 'Security code or login notice',
      explanation: hi
        ? 'असली अलर्ट भी महत्वपूर्ण होते हैं: अगर किसी और ने लॉगिन कोड मंगाया है, तो इसे साझा न करें और आधिकारिक ऐप में पासवर्ड बदलें।'
        : 'Even genuine alerts matter: if someone else triggered a login code, do not share it and change your password in the official app.',
    });
  } else {
    riskLevel = 'Needs caution';
    summary = hi
      ? 'हमारे डेमो नियमों में कोई आम दबाव वाला संकेत नहीं दिखा, लेकिन नियम-आधारित जाँच चालाक या विनम्र धोखाधड़ी को पकड़ने से चूक सकती है। अनचाहे अनुरोधों पर सावधान रहें।'
      : 'No classic high-pressure scam phrases stood out in our demo check, but rule-based checks can miss clever or polite scams. Treat unexpected requests carefully.';
  }

  const recommendedActions = hi
    ? [
        'रुकें और गहरी सांस लें—यदि कोई फ़ोन पर दबाव डाल रहा है, तो कॉल काट देना बिल्कुल ठीक है।',
        'किसी को OTP, PIN, पासवर्ड, कार्ड विवरण या स्क्रीन-शेयरिंग की अनुमति न दें।',
        'दबाव में पैसे न भेजें, "वेरिफिकेशन फीस" न दें और संदेश में दिए लिंक पर टैप न करें।',
        'अलग से पुष्टि करें: खुद आधिकारिक बैंक/सेवा ऐप खोलें या आधिकारिक वेबसाइट/हेल्पलाइन खोजें (संदेश में दिए नंबर पर कॉल न करें)।',
        'कदम उठाने से पहले किसी भरोसेमंद परिवारजन या मित्र को यह संदेश दिखाएं।',
      ]
    : [
        'Stop and take a breath—if someone is on the phone pressuring you, it is always okay to hang up.',
        'Do not share any OTP, PIN, password, card details, or install screen-sharing apps.',
        'Do not send money, pay a "verification fee", or tap links in the message.',
        'Verify independently: open your official bank/service app or look up the official website or helpline yourself (never use a number from the suspicious message).',
        'Show the message or tell a trusted family member or friend before you act.',
      ];

  if (categoriesHit.has('money_request') || categoriesHit.has('credentials')) {
    recommendedActions.push(
      hi
        ? 'यदि आपने पहले ही पासवर्ड, OTP, स्क्रीन एक्सेस या पैसे दे दिए हैं, तो तुरंत आधिकारिक ऐप या कार्ड के पीछे दिए नंबर से बैंक से संपर्क करें और अपने देश के आधिकारिक साइबरक्राइम पोर्टल पर रिपोर्ट करें।'
        : 'If you already shared a password, OTP, screen access, or sent money, contact your bank or service immediately through its official app or back-of-card number and report it via your country’s official cybercrime portal.'
    );
  }

  const contentType =
    inputMode === 'call'
      ? hi
        ? 'फ़ोन कॉल का विवरण'
        : 'phone call description'
      : categoriesHit.has('job_scam')
        ? hi
          ? 'नौकरी का संदेश'
          : 'job offer message'
        : categoriesHit.has('investment')
          ? hi
            ? 'निवेश संदेश'
            : 'investment message'
          : categoriesHit.has('bank_kyc')
            ? hi
              ? 'बैंक या खाते का संदेश'
              : 'bank or account message'
            : categoriesHit.has('courier')
              ? hi
                ? 'डिलीवरी संदेश'
                : 'delivery message'
              : hi
                ? 'संदेश'
                : 'message';

  const result = {
    risk_level: riskLevel,
    summary,
    warning_signs: warningSigns,
    recommended_actions: recommendedActions,
    uncertainties: hi
      ? [
          'यह पारदर्शी टेक्स्ट नियमों पर आधारित डेमो विश्लेषण है—यह किसी संदेश के असली या नकली होने का प्रमाण नहीं है।',
          'ScamSathi यह नहीं जाँच सकता कि संदेश वास्तव में किसने भेजा है, न ही आपके खाते की स्थिति या बाहरी नंबरों की विश्वसनीयता देख सकता है।',
        ]
      : [
          'This is a Demo analysis using transparent text patterns—not a live verification or proof that a message is fake or genuine.',
          'ScamSathi cannot verify who truly sent the message, check your account status, or inspect the reputation of external phone numbers or sites.',
        ],
    content_type: contentType,
    approach_and_hook: { approach, hook },
    analysis_source: 'demo-rules',
  };

  if (embeddedLinkParts) {
    result.parsed_parts = embeddedLinkParts;
  }

  return result;
}
