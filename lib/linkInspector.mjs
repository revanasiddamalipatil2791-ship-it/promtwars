/**
 * Text-only URL safety inspector.
 * IMPORTANT: Never fetches, resolves DNS, opens, or visits any submitted URL.
 */

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
  'rebrand.ly',
  'lnkd.in',
  's.id',
  'clck.ru',
]);

const KNOWN_BRANDS = [
  'sbi',
  'hdfc',
  'hdfcbank',
  'icici',
  'icicibank',
  'axisbank',
  'kotak',
  'paytm',
  'phonepe',
  'gpay',
  'googlepay',
  'paypal',
  'amazon',
  'flipkart',
  'whatsapp',
  'google',
  'microsoft',
  'apple',
  'netflix',
  'fedex',
  'dhl',
  'indiapost',
  'aadhaar',
  'uidai',
  'incometax',
  'epfo',
];

const OFFICIAL_DOMAINS = new Set([
  'onlinesbi.sbi',
  'sbi.co.in',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'kotak.com',
  'paytm.com',
  'phonepe.com',
  'pay.google.com',
  'paypal.com',
  'amazon.com',
  'amazon.in',
  'flipkart.com',
  'whatsapp.com',
  'google.com',
  'microsoft.com',
  'apple.com',
  'netflix.com',
  'fedex.com',
  'dhl.com',
  'indiapost.gov.in',
  'uidai.gov.in',
  'incometax.gov.in',
  'epfindia.gov.in',
]);

const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'link',
  'club',
  'online',
  'site',
  'buzz',
  'work',
  'support',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'loan',
  'win',
  'vip',
]);

const LURE_TOKENS = [
  'kyc',
  'verify',
  'verification',
  'update',
  'secure',
  'security',
  'login',
  'signin',
  'unlock',
  'suspended',
  'blocked',
  'refund',
  'reward',
  'claim',
  'parcel',
  'customs',
  'support',
  'helpdesk',
];

function extractInputParts(rawInput) {
  const trimmed = rawInput.trim();
  const mdMatch = trimmed.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (mdMatch) {
    return { displayLabel: mdMatch[1].trim(), candidateUrl: mdMatch[2].trim() };
  }
  const urlMatch = trimmed.match(/(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+)/i);
  if (urlMatch && urlMatch[0].length < trimmed.length) {
    return {
      displayLabel: trimmed.replace(urlMatch[0], '').trim(),
      candidateUrl: urlMatch[0],
    };
  }
  return { displayLabel: '', candidateUrl: trimmed };
}

function getLikelyRegistrableDomain(hostname) {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return parts.join('.');
  const lastTwo = parts.slice(-2).join('.');
  const twoPartSuffixes = new Set(['co.in', 'co.uk', 'org.in', 'gov.in', 'ac.in', 'com.au', 'co.jp']);
  if (twoPartSuffixes.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

function normalizeLookalike(token) {
  return token
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

function isIpAddress(host) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || (host.startsWith('[') && host.endsWith(']'));
}

export function inspectLinkLocally(rawInput, lang = 'en') {
  const hi = lang === 'hi';
  const { displayLabel, candidateUrl } = extractInputParts(rawInput);

  if (!candidateUrl || candidateUrl.length < 4 || !candidateUrl.includes('.')) {
    return {
      risk_level: 'Unable to assess',
      summary: hi
        ? 'यह पूरा वेबसाइट लिंक (URL) जैसा नहीं दिखता, इसलिए ScamSathi इसके हिस्से नहीं पढ़ सका।'
        : 'This does not look like a complete website link (URL), so ScamSathi could not inspect its parts.',
      warning_signs: [],
      recommended_actions: hi
        ? [
            'लिंक पर क्लिक किए बिना पूरा वेबसाइट पता (जैसे https:// या www. से शुरू होने वाला) पेस्ट करें।',
            'बैंक, डिलीवरी या सरकारी वेबसाइट पर जाने के लिए उसका असली पता खुद टाइप करें या आधिकारिक ऐप खोलें।',
          ]
        : [
            'Paste the full website address (for example, starting with https:// or www.) without clicking it.',
            'If you are trying to visit a bank, delivery service, or government portal, type its known official address yourself or use its official app.',
          ],
      uncertainties: hi
        ? [
            'लिंक के शब्दों को देखकर यह साबित नहीं किया जा सकता कि वेबसाइट सुरक्षित है या नकली।',
            'ScamSathi ने यह लिंक खोला नहीं है और न ही किसी बाहरी डेटाबेस से जाँचा है।',
          ]
        : [
            'Checking a link’s text cannot prove a site is safe or unsafe.',
            'No website was visited and no external reputation database was checked.',
          ],
      content_type: 'link',
      parsed_parts: null,
      analysis_source: 'local-text-inspection',
    };
  }

  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidateUrl);

  if (!hasExplicitScheme && /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(candidateUrl)) {
    return {
      risk_level: 'Unable to assess',
      summary: hi
        ? 'यह वेबसाइट लिंक (URL) के बजाय एक ईमेल पता जैसा दिखता है। यदि आप ईमेल संदेश जाँचना चाहते हैं, तो "संदेश जाँचें" चुनें।'
        : 'This looks like an email address rather than a website link (URL). To check an email message, switch to "Check a message".',
      warning_signs: [],
      recommended_actions: hi
        ? [
            'अगर आपके पास कोई वेबसाइट लिंक है, तो यहाँ वेब पता (जैसे https:// या www. वाला) पेस्ट करें।',
            'यदि आपको इस ईमेल पते से संदिग्ध संदेश मिला है, तो पूरा संदेश कॉपी करके "संदेश जाँचें" में पेस्ट करें।',
          ]
        : [
            'If you have a website link, paste the web address (for example starting with https:// or www.) here.',
            'If someone sent you a suspicious email from this address, switch to "Check a message" and paste the message text.',
          ],
      uncertainties: hi
        ? [
            'केवल ईमेल पता देखकर यह साबित नहीं किया जा सकता कि भेजने वाला असली है या नकली।',
            'ScamSathi ने कोई बाहरी जाँच नहीं की और किसी लिंक को नहीं खोला।',
          ]
        : [
            'Looking at an email address alone cannot prove who actually sent a message.',
            'No external lookup was run and no website was opened.',
          ],
      content_type: 'link',
      parsed_parts: null,
      analysis_source: 'local-text-inspection',
    };
  }

  const urlToParse = hasExplicitScheme ? candidateUrl : `https://${candidateUrl}`;

  let parsed;
  try {
    parsed = new URL(urlToParse);
  } catch {
    return {
      risk_level: 'Unable to assess',
      summary: hi
        ? 'इस वेब पते का प्रारूप टूटा हुआ या असामान्य दिखता है, इसलिए इसका डोमेन साफ़ नहीं पढ़ा जा सका।'
        : 'The web address format looks broken or unusual, so its domain could not be read reliably.',
      warning_signs: [
        {
          clue: candidateUrl.slice(0, 120),
          explanation: hi
            ? 'अजीब या टूटे हुए वेब पते कभी-कभी असली वेबसाइट को छिपाने के लिए इस्तेमाल होते हैं।'
            : 'Malformed or oddly formatted web addresses can sometimes hide where a link actually goes.',
        },
      ],
      recommended_actions: hi
        ? [
            'इस लिंक पर टैप न करें या इसे न खोलें।',
            'सीधे उस संस्था की आधिकारिक वेबसाइट या ऐप पर जाएं।',
          ]
        : [
            'Do not tap or open this link.',
            'Go directly to the organization’s official website or app by typing it yourself.',
          ],
      uncertainties: hi
        ? [
            'लिंक के शब्दों की जाँच यह साबित नहीं करती कि साइट सुरक्षित है या असुरक्षित।',
            'ScamSathi ने यह लिंक खोला नहीं है।',
          ]
        : [
            'Checking a link’s text cannot prove a site is safe or unsafe.',
            'No website was visited and no external reputation database was checked.',
          ],
      content_type: 'link',
      parsed_parts: null,
      analysis_source: 'local-text-inspection',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const baseDomain = getLikelyRegistrableDomain(hostname);
  const subdomain =
    hostname.length > baseDomain.length
      ? hostname.slice(0, hostname.length - baseDomain.length - 1)
      : '';
  const tld = hostname.split('.').pop() || '';
  const pathAndQuery = `${parsed.pathname}${parsed.search}`.slice(0, 160);

  const warningSigns = [];
  let score = 0;

  if (parsed.username || parsed.password || candidateUrl.includes('@')) {
    score += 3;
    warningSigns.push({
      clue: hi ? 'असली डोमेन से पहले "@" चिह्न मौजूद है' : 'Contains an "@" sign before the real domain',
      explanation: hi
        ? 'वेब पते में "@" से पहले का हिस्सा भरोसेमंद नाम जैसा दिख सकता है, लेकिन लिंक "@" के बाद वाले पते पर खुलता है।'
        : 'In a web address, text before "@" can make it look like a trusted site while actually sending you to the domain after "@".',
    });
  }

  if (isIpAddress(hostname)) {
    score += 3;
    warningSigns.push({
      clue: hi ? `वेब नाम की जगह सीधे नंबर (${hostname}) का उपयोग` : `Uses raw numbers (${hostname}) instead of a website name`,
      explanation: hi
        ? 'बैंक, कूरियर या सरकारी कार्यालय लॉगिन के लिए सीधे नंबर वाला पता नहीं भेजते।'
        : 'Banks, delivery companies, and government offices almost never ask customers to sign in through a raw number address.',
    });
  }

  if (hostname.includes('xn--')) {
    score += 3;
    warningSigns.push({
      clue: hi ? 'डोमेन में छिपे विशेष अक्षर ("xn--") हैं' : 'Uses encoded special characters ("xn--") in the domain',
      explanation: hi
        ? 'धोखेबाज़ कभी-कभी मिलते-जुलते अक्षरों का इस्तेमाल करते हैं ताकि नकली लिंक असली जैसा दिखे।'
        : 'Scammers sometimes use lookalike characters from different alphabets so a fake address looks identical to a real brand.',
    });
  }

  if (URL_SHORTENERS.has(hostname) || URL_SHORTENERS.has(baseDomain)) {
    score += 2;
    warningSigns.push({
      clue: hi ? `छोटा किया गया लिंक (${baseDomain})` : `Shortened link (${baseDomain})`,
      explanation: hi
        ? 'छोटे किए गए लिंक क्लिक करने से पहले असली वेबसाइट का पता छिपा देते हैं।'
        : 'Shortened links hide the real destination website until you click them, which is commonly used in phishing messages.',
    });
  }

  if (hasExplicitScheme && parsed.protocol === 'http:') {
    score += 1;
    warningSigns.push({
      clue: hi ? '"https://" के बजाय असुरक्षित "http://" का उपयोग' : 'Uses "http://" instead of "https://"',
      explanation: hi
        ? 'HTTP कनेक्शन एन्क्रिप्टेड नहीं होते। असली लॉगिन या भुगतान पेज आमतौर पर HTTPS इस्तेमाल करते हैं।'
        : 'Connections over plain HTTP are not encrypted. Legitimate login or payment pages normally use HTTPS.',
    });
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    score += 2;
    warningSigns.push({
      clue: hi ? `असामान्य पोर्ट नंबर (:${parsed.port})` : `Uses unusual port number (:${parsed.port})`,
      explanation: hi
        ? 'आम ग्राहक वेबसाइटें आमतौर पर ऐसे अलग पोर्ट नंबर पर नहीं खुलतीं।'
        : 'Public customer websites rarely ask users to visit a custom port number.',
    });
  }

  const isKnownOfficial = OFFICIAL_DOMAINS.has(baseDomain) || OFFICIAL_DOMAINS.has(hostname);
  if (!isKnownOfficial) {
    const normalizedHost = normalizeLookalike(hostname);
    const hostTokens = hostname.split(/[.-]+/).filter(Boolean);
    const normalizedTokens = normalizedHost.split(/[.-]+/).filter(Boolean);

    const matchedBrand = KNOWN_BRANDS.find((brand) =>
      normalizedTokens.some(
        (tok) =>
          tok === brand ||
          (tok.length <= brand.length + 12 && (tok.startsWith(brand) || tok.endsWith(brand)))
      )
    );
    const matchedLures = LURE_TOKENS.filter((lure) => hostTokens.includes(lure));

    if (matchedBrand && subdomain.includes(matchedBrand)) {
      score += 3;
      warningSigns.push({
        clue: hi
          ? `ब्रांड का नाम "${matchedBrand}" आगे (सबडोमेन में) है, जबकि असली साइट "${baseDomain}" है`
          : `Brand name "${matchedBrand}" appears in the subdomain, while the actual site is "${baseDomain}"`,
        explanation: hi
          ? `असली वेबसाइट से पहले किसी जाने-पहचाने ब्रांड का नाम जोड़ना एक आम चाल है। वेबसाइट का असली मालिक हमेशा आखिरी हिस्सा ("${baseDomain}") होता है।`
          : `Putting a familiar company name before the real domain is a common trick. Only the final part ("${baseDomain}") shows who owns the website.`,
      });
    } else if (matchedBrand) {
      score += 3;
      warningSigns.push({
        clue: hi
          ? `"${matchedBrand}" जैसा दिखता है, लेकिन असली डोमेन "${baseDomain}" है`
          : `Looks like "${matchedBrand}", but the domain is "${baseDomain}"`,
        explanation: hi
          ? 'इस वेब पते में एक जाना-पहचाना नाम है, लेकिन यह उस संस्था के सामान्य आधिकारिक डोमेन से मेल नहीं खाता।'
          : 'This web address includes or closely mimics a well-known name, but it does not match that organization’s usual official domain.',
      });
    }

    if (matchedLures.length > 0) {
      score += matchedBrand ? 2 : 1;
      warningSigns.push({
        clue: hi
          ? `डोमेन में तुरंत कार्रवाई वाले शब्द (${matchedLures.slice(0, 3).join(', ')})`
          : `Domain includes urgent account words (${matchedLures.slice(0, 3).join(', ')})`,
        explanation: hi
          ? 'नकली लॉगिन पेज अक्सर वेब पते में "kyc", "verify", "update" या "secure" जैसे शब्द जोड़ते हैं।'
          : 'Fake login pages often add words like "kyc", "verify", "update", or "secure" into the website name itself.',
      });
    }
  }

  const labelCount = hostname.split('.').length;
  const hyphenCount = (baseDomain.match(/-/g) || []).length;
  if (labelCount >= 4 && !isKnownOfficial) {
    score += 1;
    warningSigns.push({
      clue: hi ? `पते में ${labelCount} डॉट-वाले हिस्से हैं` : `Has ${labelCount} dot-separated parts before the path`,
      explanation: hi
        ? 'बहुत लंबे सबडोमेन फोन की छोटी स्क्रीन पर असली वेबसाइट का नाम छिपा सकते हैं।'
        : 'Long chains of subdomains can push the real website owner out of view on a small phone screen.',
    });
  } else if (hyphenCount >= 2 && !isKnownOfficial) {
    score += 1;
    warningSigns.push({
      clue: hi ? `मुख्य डोमेन "${baseDomain}" में कई हाइफ़न (-) हैं` : `Main domain "${baseDomain}" uses multiple hyphens`,
      explanation: hi
        ? 'फर्जी वेबसाइटें असली दिखने के लिए अक्सर कई शब्दों को हाइफ़न से जोड़ती हैं।'
        : 'Scam websites often string together several words with hyphens to look official.',
    });
  }

  if (SUSPICIOUS_TLDS.has(tld)) {
    score += 1;
    warningSigns.push({
      clue: hi ? `डोमेन ".${tld}" पर समाप्त होता है` : `Ends with ".${tld}"`,
      explanation: hi
        ? `कुछ सही साइटें ".${tld}" इस्तेमाल करती हैं, लेकिन सस्ते डोमेन का उपयोग अक्सर अस्थायी स्कैम पेजों के लिए होता है।`
        : `While some legitimate sites use ".${tld}", low-cost domain endings are frequently used for temporary scam pages.`,
    });
  }

  if (displayLabel) {
    const labelLower = displayLabel.toLowerCase();
    const mentionedBrand = KNOWN_BRANDS.find((b) => labelLower.includes(b));
    if (mentionedBrand && !baseDomain.includes(mentionedBrand)) {
      score += 3;
      warningSigns.push({
        clue: hi
          ? `दिखने वाले टेक्स्ट में "${mentionedBrand}" लिखा है, पर लिंक "${baseDomain}" पर जाता है`
          : `Display text mentions "${mentionedBrand}", but the link goes to "${baseDomain}"`,
        explanation: hi
          ? 'दिखने वाला नाम और उसके पीछे का असली वेब पता मेल नहीं खाते।'
          : 'The visible label does not match the actual web address behind it.',
      });
    }
  }

  let riskLevel = 'Needs caution';
  let summary = '';

  if (score >= 3) {
    riskLevel = 'High risk signs';
    summary = hi
      ? `इस लिंक में तेज़ चेतावनी के संकेत हैं—यह किसी आधिकारिक ब्रांड साइट के बजाय "${baseDomain}" की ओर जाता है। यहाँ पासवर्ड, OTP या भुगतान विवरण न डालें।`
      : `This link has strong visual warning signs pointing to "${baseDomain}" rather than an official brand website. Do not enter passwords, OTPs, or payment details here.`;
  } else if (warningSigns.length > 0) {
    riskLevel = 'Needs caution';
    summary = hi
      ? `यह लिंक "${baseDomain}" पर जाता है और इसमें ध्यान देने लायक संकेत हैं। टैप या साइन-इन करने से पहले इसे अलग से जाँचें।`
      : `This link goes to "${baseDomain}" and shows ${warningSigns.length === 1 ? 'a detail' : 'details'} worth checking before you tap or sign in.`;
  } else if (isKnownOfficial) {
    riskLevel = 'Needs caution';
    summary = hi
      ? `लिंक की वर्तनी "${baseDomain}" जैसी सामान्य लगती है—लेकिन केवल टेक्स्ट देखकर किसी साइट के सुरक्षित होने की पुष्टि नहीं की जा सकती।`
      : `The text matches the spelling of "${baseDomain}", which looks like a standard domain—but text inspection alone cannot prove a link is safe or authentic.`;
  } else {
    riskLevel = 'Needs caution';
    summary = hi
      ? `यह लिंक "${baseDomain}" पर जाता है। टेक्स्ट में कोई स्पष्ट चाल नहीं दिखी, लेकिन अनजान लिंक खोलने से पहले सावधानी बरतें।`
      : `The link points to "${baseDomain}". No obvious spelling tricks stood out in the text, but unfamiliar links should still be verified before opening.`;
  }

  const recommendedActions = hi
    ? [
        'अभी इस लिंक पर टैप न करें—खासकर अगर यह अचानक आया हो या जल्दी करने का दबाव डाले।',
        'अगर यह बैंक, कंपनी या सरकारी दफ़्तर से होने का दावा करता है, तो इस लिंक के बजाय उनका आधिकारिक ऐप खोलें या असली वेबसाइट खुद टाइप करें।',
        'अगर संदेह हो, तो भेजने वाले से पहले से मौजूद भरोसेमंद नंबर पर सीधे पूछें।',
      ]
    : [
        'Do not tap the link yet—especially if it arrived unexpectedly or pushed you to act fast.',
        'If it claims to be from a bank, company, or government office, open their official app or type their known website yourself instead of using this link.',
        'If you are unsure who sent it, check directly with the person or organization using a contact method you already trust.',
      ];

  const uncertainties = hi
    ? [
        'लिंक के रूप-रंग को देखकर यह साबित नहीं हो सकता कि वेबसाइट सुरक्षित है या खतरनाक।',
        'ScamSathi ने केवल आपके दिए गए टेक्स्ट को पढ़ा है—लिंक खोला नहीं गया और किसी बाहरी रेपुटेशन सेवा से जाँच नहीं हुई।',
        'सामान्य दिखने वाला लिंक भी किसी हैक किए गए पेज या अनजान व्यवसाय पर जा सकता है।',
      ]
    : [
        'Checking a link’s appearance does not prove that a website is safe or unsafe.',
        'ScamSathi inspected only the text you pasted—it never opened the link, checked if the website is live, or queried an external reputation service.',
        'Even a link that looks normal can lead to a compromised page or an unfamiliar business.',
      ];

  return {
    risk_level: riskLevel,
    summary,
    warning_signs: warningSigns,
    recommended_actions: recommendedActions,
    uncertainties,
    content_type: 'link',
    parsed_parts: {
      protocol: hasExplicitScheme ? parsed.protocol.replace(':', '') : 'not specified (assumed https)',
      actual_domain: baseDomain,
      extra_subdomain: subdomain || 'none',
      path_preview: pathAndQuery && pathAndQuery !== '/' ? pathAndQuery : '/',
    },
    analysis_source: 'local-text-inspection',
  };
}
