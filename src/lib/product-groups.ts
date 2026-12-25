import type { Locale } from '@/lib/i18n-config';

export type ProductGroupId =
  | 'lic-endowment-plans'
  | 'lic-money-back-plans'
  | 'lic-whole-life-plans'
  | 'lic-term-insurance-plans'
  | 'lic-pension-annuity-plans'
  | 'lic-ulip-plans'
  | 'lic-child-plans'
  | 'lic-micro-health-plans'
  | 'lic-servicing-bonus-tax-guides'
  | 'post-office-govt-schemes'
  | 'mutual-funds-tax-loan-tools';

export interface ProductGroupLocaleCopy {
  title: string;
  shortName: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  keyTakeaway: string;
}

export interface ProductGroupDefinition {
  id: ProductGroupId;
  iconName:
    | 'ShieldCheck'
    | 'Coins'
    | 'HeartHandshake'
    | 'Umbrella'
    | 'TrendingUp'
    | 'LineChart'
    | 'GraduationCap'
    | 'Stethoscope'
    | 'FileSpreadsheet'
    | 'Landmark'
    | 'Layers';
  isLicProductType: boolean;
  copy: Record<Locale, ProductGroupLocaleCopy>;
}

export const PRODUCT_GROUPS: ProductGroupDefinition[] = [
  {
    id: 'lic-endowment-plans',
    iconName: 'ShieldCheck',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC Endowment Plans (Savings + Life Cover)',
        shortName: 'Endowment Plans',
        metaTitle: 'LIC Endowment Plans 2026 – Compare All 14 Calculators, Bonuses & GA',
        metaDescription:
          'Compare all active & legacy LIC Endowment Plans (714, 715, 717, 733, 736, 764, 768, 770, 881, 888, 889, 890, 912 & legacy 165) with 0% GST calculators, bonuses, Guaranteed Additions & IRR.',
        intro:
          'Endowment policies combine disciplined savings with life insurance cover and pay a lump sum at maturity. Below are all BharatSaver calculators and guides for bonus-participating, guaranteed-addition, single-premium, and joint-life LIC endowment plans — updated for 0% GST.',
        keyTakeaway:
          'Tip: Check whether your chosen endowment plan pays non-guaranteed Simple Reversionary Bonuses (like Jeevan Labh 736 or New Endowment 714) or fixed Guaranteed Additions (like New Bima Jyoti 890, Bima Ratna 764, or Nav Jeevan Shree 912).',
      },
      hi: {
        title: 'LIC एंडोमेंट प्लान्स (बचत + लाइफ कवर)',
        shortName: 'एंडोमेंट प्लान्स',
        metaTitle: 'LIC एंडोमेंट प्लान्स 2026 – सभी 14 कैलकुलेटर, बोनस व गारंटीड एडिशन तुलना',
        metaDescription:
          'सभी सक्रिय व पुराने LIC एंडोमेंट प्लान्स (714, 715, 717, 733, 736, 764, 768, 770, 881, 888, 889, 890, 912) की 0% GST प्रीमियम, मैच्योरिटी और IRR गणना करें।',
        intro:
          'एंडोमेंट पॉलिसियाँ नियमित बचत और जीवन बीमा सुरक्षा को जोड़ती हैं और अवधि पूरी होने पर एकमुश्त मैच्योरिटी देती हैं। नीचे सभी बोनस-आधारित, गारंटीड एडिशन, सिंगल-प्रीमियम और जॉइंट-लाइफ LIC एंडोमेंट कैलकुलेटर दिए गए हैं।',
        keyTakeaway:
          'सुझाव: खरीदने से पहले देखें कि प्लान गैर-गारंटीड बोनस देता है (जैसे जीवन लाभ 736) या तय Guaranteed Additions (जैसे न्यू बीमा ज्योति 890 व नव जीवन श्री 912)।',
      },
      mr: {
        title: 'LIC एंडोमेंट योजना (बचत + जीवन विमा)',
        shortName: 'एंडोमेंट योजना',
        metaTitle: 'LIC एंडोमेंट योजना 2026 – सर्व 14 कॅल्क्युलेटर, बोनस व मॅच्युरिटी तुलना',
        metaDescription:
          'सर्व सक्रिय व जुन्या LIC एंडोमेंट योजना (714, 715, 717, 733, 736, 764, 768, 770, 881, 888, 889, 890, 912) साठी 0% GST प्रीमियम, मॅच्युरिटी आणि IRR तपासा.',
        intro:
          'एंडोमेंट पॉलिसी शिस्तबद्ध बचत आणि विमा संरक्षण एकत्र देतात व मुदतीअंती एकरकमी परतावा देतात. खाली सर्व बोनस, गॅरंटीड अ‍ॅडिशन, सिंगल-प्रीमियम आणि जॉइंट-लाइफ LIC एंडोमेंट कॅल्क्युलेटर एकत्र दिले आहेत.',
        keyTakeaway:
          'टीप: निवडलेली योजना बोनसवर अवलंबून आहे (उदा. जीवन लाभ 736) की निश्चित Guaranteed Additions देते (उदा. न्यू विमा ज्योती 890, नव जीवन श्री 912) हे नक्की तपासा.',
      },
      ta: {
        title: 'LIC எண்டோவ்மென்ட் திட்டங்கள் (சேமிப்பு + ஆயுள் காப்பீடு)',
        shortName: 'எண்டோவ்மென்ட் திட்டங்கள்',
        metaTitle: 'LIC எண்டோவ்மென்ட் திட்டங்கள் 2026 – 14 கால்குலேட்டர்கள், போனஸ் & முதிர்வு ஒப்பீடு',
        metaDescription:
          'அனைத்து LIC எண்டோவ்மென்ட் திட்டங்களின் (714, 715, 717, 733, 736, 764, 768, 770, 881, 888, 889, 890, 912) 0% GST பிரீமியம், முதிர்வு மற்றும் IRR கணக்கிடுங்கள்.',
        intro:
          'எண்டோவ்மென்ட் திட்டங்கள் சேமிப்பையும் ஆயுள் காப்பீட்டையும் இணைத்து முதிர்வில் மொத்தத் தொகையை வழங்குகின்றன. போனஸ், உத்தரவாதக் கூடுதல் (GA), சிங்கிள் பிரீமியம் மற்றும் தம்பதியர் எண்டோவ்மென்ட் கால்குலேட்டர்கள் அனைத்தும் கீழே உள்ளன.',
        keyTakeaway:
          'குறிப்பு: திட்டம் போனஸ் சார்ந்ததா (ஜீவன் லாப் 736) அல்லது உத்தரவாதக் கூடுதல் வழங்கும் திட்டமா (நியூ பீமா ஜோதி 890, நவ் ஜீவன் ஸ்ரீ 912) என்பதை ஒப்பிட்டுத் தேர்ந்தெடுக்கவும்.',
      },
      te: {
        title: 'LIC ఎండోమెంట్ ప్లాన్లు (పొదుపు + లైఫ్ కవర్)',
        shortName: 'ఎండోమెంట్ ప్లాన్లు',
        metaTitle: 'LIC ఎండోమెంట్ ప్లాన్లు 2026 – మొత్తం 14 కాలిక్యులేటర్లు, బోనస్ & మెచ్యూరిటీ',
        metaDescription:
          'అన్ని LIC ఎండోమెంట్ ప్లాన్ల (714, 715, 717, 733, 736, 764, 768, 770, 881, 888, 889, 890, 912) 0% GST ప్రీమియం, మెచ్యూరిటీ మరియు IRR లెక్కించండి.',
        intro:
          'ఎండోమెంట్ పాలసీలు పొదుపు మరియు జీవిత బీమా రక్షణను కలిపి మెచ్యూరిటీకి ఏకమొత్తం చెల్లిస్తాయి. బోనస్, గ్యారంటీడ్ అడిషన్స్, సింగిల్-ప్రీమియం మరియు జాయింట్-లైఫ్ LIC ఎండోమెంట్ కాలిక్యులేటర్లన్నీ క్రింద ఉన్నాయి.',
        keyTakeaway:
          'సూచన: ప్లాన్ బోనస్ ఆధారితమా (జీవన్ లాభ్ 736) లేక స్థిర Guaranteed Additions ఇస్తుందా (న్యూ బీమా జ్యోతి 890, నవ్ జీవన్ శ్రీ 912) ముందుగా పోల్చి చూడండి.',
      },
    },
  },
  {
    id: 'lic-money-back-plans',
    iconName: 'Coins',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC Money Back Plans (Periodic Survival Payouts)',
        shortName: 'Money Back Plans',
        metaTitle: 'LIC Money Back Plans 2026 – 20 Yr (720), 25 Yr (721), Child (732) & Bima Shree',
        metaDescription:
          'Compare all LIC Money Back Plans: 20 Years (720/920), 25 Years (721/921), Children Money Back (732), Jeevan Tarun (734), Bima Shree (748) & Bima Ratna (764) with 0% GST.',
        intro:
          'Money-back policies return a fixed percentage of your Basic Sum Assured every few years as tax-free survival benefits while keeping full death cover intact, followed by the remaining Sum Assured plus bonuses or Guaranteed Additions at maturity.',
        keyTakeaway:
          'Tip: Prior survival benefits already paid out are NEVER deducted from the death claim on any LIC money-back policy.',
      },
      hi: {
        title: 'LIC मनी बैक प्लान्स (समय-समय पर कैशबैक भुगतान)',
        shortName: 'मनी बैक प्लान्स',
        metaTitle: 'LIC मनी बैक प्लान्स 2026 – 20 वर्ष (720), 25 वर्ष (721), चाइल्ड (732) व बीमा श्री',
        metaDescription:
          'सभी LIC मनी बैक प्लान्स की तुलना करें: 20 वर्ष (720), 25 वर्ष (721), चिल्ड्रन मनी बैक (732), जीवन तरुण (734), बीमा श्री (748) और बीमा रत्न (764) — 0% GST कैलकुलेटर।',
        intro:
          'मनी बैक पॉलिसियाँ पॉलिसी अवधि के दौरान तय वर्षों पर बेसिक सम एश्योर्ड का निश्चित प्रतिशत सर्वाइवल बेनिफिट के रूप में लौटाती हैं और मैच्योरिटी पर शेष राशि व बोनस/गारंटीड एडिशन देती हैं।',
        keyTakeaway:
          'सुझाव: पहले मिल चुके मनी-बैक भुगतान पॉलिसीधारक की मृत्यु होने पर डेथ क्लेम में से कभी नहीं काटे जाते।',
      },
      mr: {
        title: 'LIC मनी बॅक योजना (टप्प्याटप्प्याने परतावा)',
        shortName: 'मनी बॅक योजना',
        metaTitle: 'LIC मनी बॅक योजना 2026 – 20 वर्षे (720), 25 वर्षे (721), चाइल्ड (732) व विमा श्री',
        metaDescription:
          'सर्व LIC मनी बॅक योजनांची तुलना करा: 20 वर्षे (720), 25 वर्षे (721), चिल्ड्रन मनी बॅक (732), जीवन तरुण (734), विमा श्री (748) व विमा रत्न (764).',
        intro:
          'मनी बॅक योजनांमध्ये पॉलिसी सुरू असताना ठरावीक वर्षांनी सम अ‍ॅश्युअर्डचा निश्चित हिस्सा परत मिळतो आणि पूर्ण विमा संरक्षण कायम राहून मुदतीअंती उर्वरित रक्कम व बोनस मिळतो.',
        keyTakeaway:
          'टीप: आधी मिळालेले मनी-बॅक हप्ते मृत्यू दाव्यातून (Death Claim) कधीही वजा केले जात नाहीत.',
      },
      ta: {
        title: 'LIC மணி பேக் திட்டங்கள் (காலமுறை பணப் பலன்கள்)',
        shortName: 'மணி பேக் திட்டங்கள்',
        metaTitle: 'LIC மணி பேக் திட்டங்கள் 2026 – 20 வருடம் (720), 25 வருடம் (721), குழந்தைகள் (732)',
        metaDescription:
          'அனைத்து LIC மணி பேக் திட்டங்களையும் ஒப்பிடுங்கள்: 20 ஆண்டு (720), 25 ஆண்டு (721), குழந்தைகள் மணி பேக் (732), ஜீவன் தருண் (734), பீமா ஸ்ரீ (748) & பீமா ரத்னா (764).',
        intro:
          'மணி பேக் திட்டங்கள் பாலிசி காலத்திலேயே குறிப்பிட்ட இடைவெளியில் காப்பீட்டுத் தொகையின் ஒரு பகுதியை வழங்குகின்றன; முதிர்வில் மீதமுள்ள தொகையும் போனஸ்/GA-வும் கிடைக்கும்.',
        keyTakeaway:
          'குறிப்பு: ஏற்கனவே பெற்ற மணி பேக் தொகைகள் இறப்புப் பலனிலிருந்து ஒருபோதும் கழிக்கப்படாது.',
      },
      te: {
        title: 'LIC మనీ బ్యాక్ ప్లాన్లు (నిర్ణీత కాలాలకు నగదు చెల్లింపులు)',
        shortName: 'మనీ బ్యాక్ ప్లాన్లు',
        metaTitle: 'LIC మనీ బ్యాక్ ప్లాన్లు 2026 – 20 ఏళ్లు (720), 25 ఏళ్లు (721), చైల్డ్ (732) & బీమా శ్రీ',
        metaDescription:
          'అన్ని LIC మనీ బ్యాక్ ప్లాన్లను పోల్చండి: 20 ఏళ్లు (720), 25 ఏళ్లు (721), చిల్డ్రన్స్ మనీ బ్యాక్ (732), జీవన్ తరుణ్ (734), బీమా శ్రీ (748) & బీమా రత్న (764).',
        intro:
          'మనీ బ్యాక్ పాలసీలు పాలసీ వ్యవధిలోనే నిర్ణీత సంవత్సరాలకు సమ్ అష్యూర్డ్‌లో కొంత శాతాన్ని అందిస్తూ, పూర్తి లైఫ్ కవర్‌ను కొనసాగించి మెచ్యూరిటీకి మిగిలిన మొత్తాన్ని బోనస్‌తో చెల్లిస్తాయి.',
        keyTakeaway:
          'సూచన: ముందుగా అందుకున్న మనీ బ్యాక్ చెల్లింపులు డెత్ క్లెయిమ్ నుండి ఎప్పుడూ తగ్గించబడవు.',
      },
    },
  },
  {
    id: 'lic-whole-life-plans',
    iconName: 'HeartHandshake',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC Whole Life Plans (Cover up to Age 100 + Lifetime Income)',
        shortName: 'Whole Life Plans',
        metaTitle: 'LIC Whole Life Plans 2026 – Jeevan Umang (745), Jeevan Utsav (771/883) & Anand',
        metaDescription:
          'Compare LIC Whole Life Plans: Jeevan Umang (8% tax-free annual payout), Jeevan Utsav (10% guaranteed lifetime income, Regular 771 & Single 883) & New Jeevan Anand (715).',
        intro:
          'Whole-life plans extend protection up to age 100 (or throughout life) while generating annual survival income after your limited premium-paying years finish.',
        keyTakeaway:
          'Tip: Jeevan Utsav (771/883) pays 100% contractually guaranteed 10% Basic SA income, whereas Jeevan Umang (745) pays 8% guaranteed survival income plus non-guaranteed bonuses at age 100/death.',
      },
      hi: {
        title: 'LIC होल लाइफ प्लान्स (100 वर्ष तक कवर + आजीवन आय)',
        shortName: 'होल लाइफ प्लान्स',
        metaTitle: 'LIC होल लाइफ प्लान्स 2026 – जीवन उमंग (745), जीवन उत्सव (771/883) व जीवन आनंद',
        metaDescription:
          'LIC के होल लाइफ प्लान्स की तुलना करें: जीवन उमंग (8% वार्षिक आय), जीवन उत्सव (10% गारंटीड आजीवन आय, रेगुलर 771 व सिंगल 883) और न्यू जीवन आनंद (715)।',
        intro:
          'होल लाइफ पॉलिसियाँ 100 वर्ष की आयु (या आजीवन) तक बीमा सुरक्षा देती हैं और सीमित वर्षों तक प्रीमियम भरने के बाद हर साल नियमित आय प्रदान करती हैं।',
        keyTakeaway:
          'सुझाव: जीवन उत्सव (771/883) में 10% वार्षिक आय पूरी तरह गारंटीड है, जबकि जीवन उमंग (745) में 8% सर्वाइवल आय के साथ बोनस जुड़ता है।',
      },
      mr: {
        title: 'LIC होल लाइफ योजना (वय 100 पर्यंत विमा + आजीवन उत्पन्न)',
        shortName: 'होल लाइफ योजना',
        metaTitle: 'LIC होल लाइफ योजना 2026 – जीवन उमंग (745), जीवन उत्सव (771/883) व जीवन आनंद',
        metaDescription:
          'LIC होल लाइफ योजनांची तुलना करा: जीवन उमंग (8% वार्षिक उत्पन्न), जीवन उत्सव (10% हमीचे आजीवन उत्पन्न, 771 व सिंगल 883) आणि न्यू जीवन आनंद (715).',
        intro:
          'होल लाइफ योजना वयाच्या 100 वर्षांपर्यंत संरक्षण देतात आणि मर्यादित वर्षे प्रीमियम भरल्यानंतर दरवर्षी नियमित उत्पन्न देतात.',
        keyTakeaway:
          'टीप: जीवन उत्सव (771/883) मध्ये 10% हमीचे उत्पन्न मिळते, तर जीवन उमंग (745) मध्ये 8% उत्पन्नासोबत बोनस जमा होतो.',
      },
      ta: {
        title: 'LIC முழு ஆயுள் திட்டங்கள் (100 வயது வரை கவர் + வாழ்நாள் வருமானம்)',
        shortName: 'முழு ஆயுள் திட்டங்கள்',
        metaTitle: 'LIC முழு ஆயுள் திட்டங்கள் 2026 – ஜீவன் உமங் (745), ஜீவன் உத்சவ் (771/883) & ஆனந்த்',
        metaDescription:
          'LIC முழு ஆயுள் திட்டங்களை ஒப்பிடுங்கள்: ஜீவன் உமங் (8% வருமானம்), ஜீவன் உத்சவ் (10% உத்தரவாத வருமானம், 771 & 883) மற்றும் நியூ ஜீவன் ஆனந்த் (715).',
        intro:
          'முழு ஆயுள் திட்டங்கள் 100 வயது வரை காப்பீட்டுப் பாதுகாப்பையும், குறுகிய கால பிரீமியத்திற்குப் பிறகு வாழ்நாள் முழுவதும் வருடாந்திர வருமானத்தையும் வழங்குகின்றன.',
        keyTakeaway:
          'குறிப்பு: ஜீவன் உத்சவ் (771/883) 10% முழு உத்தரவாத வருமானம் தருகிறது; ஜீவன் உமங் (745) 8% வருமானத்துடன் போனஸும் சேர்க்கிறது.',
      },
      te: {
        title: 'LIC హోల్ లైఫ్ ప్లాన్లు (100 ఏళ్ల వరకు కవర్ + జీవితకాల ఆదాయం)',
        shortName: 'హోల్ లైఫ్ ప్లాన్లు',
        metaTitle: 'LIC హోల్ లైఫ్ ప్లాన్లు 2026 – జీవన్ ఉమంగ్ (745), జీవన్ ఉత్సవ్ (771/883) & ఆనంద్',
        metaDescription:
          'LIC హోల్ లైఫ్ ప్లాన్లను పోల్చండి: జీవన్ ఉమంగ్ (8% వార్షిక ఆదాయం), జీవన్ ఉత్సవ్ (10% గ్యారంటీడ్ ఆదాయం, 771 & 883) మరియు న్యూ జీవన్ ఆనంద్ (715).',
        intro:
          'హోల్ లైఫ్ పాలసీలు 100 ఏళ్ల వయస్సు వరకు రక్షణనిస్తూ, పరిమిత కాలం ప్రీమియం చెల్లించిన తర్వాత ప్రతి ఏటా క్రమం తప్పకుండా ఆదాయాన్ని అందిస్తాయి.',
        keyTakeaway:
          'సూచన: జీవన్ ఉత్సవ్ (771/883)లో 10% ఆదాయం పూర్తిగా గ్యారంటీ, కాగా జీవన్ ఉమంగ్ (745)లో 8% ఆదాయంతో పాటు బోనస్ జమ అవుతుంది.',
      },
    },
  },
  {
    id: 'lic-term-insurance-plans',
    iconName: 'Umbrella',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC Term Assurance Plans (Pure High-Cover Protection)',
        shortName: 'Term Insurance Plans',
        metaTitle: 'LIC Term Insurance Plans 2026 – Tech-Term (954), Digi (876), Yuva (875), Kavach (887) & Credit Life',
        metaDescription:
          'Compare all active LIC Term Plans with 0% GST: New Tech-Term (954), Digi Term (876), Yuva Term (875), Bima Kavach (887 — ₹2 Cr+), Credit Life (877/878), Saral (859) & Jeevan Raksha (894).',
        intro:
          'Pure term insurance gives your family ₹25 lakh to ₹5 crore+ of financial protection at the lowest possible cost — now 18% cheaper effective 22 September 2025 under 0% GST.',
        keyTakeaway:
          'Tip: Online direct plans (Digi Term 876 / Tech-Term) cost significantly less than offline agent term plans and way less than Return-of-Premium term plans.',
      },
      hi: {
        title: 'LIC टर्म इंश्योरेंस प्लान्स (कम प्रीमियम में बड़ा लाइफ कवर)',
        shortName: 'टर्म इंश्योरेंस',
        metaTitle: 'LIC टर्म इंश्योरेंस प्लान्स 2026 – डिजी टर्म (876), सरल जीवन बीमा (859) व जीवन रक्षा',
        metaDescription:
          '0% GST के साथ सभी LIC टर्म प्लान्स की तुलना करें: डिजी टर्म (876), टेक-टर्म (954/854), सरल जीवन बीमा (859), जीवन किरण ROP (870) और जीवन रक्षा (894)।',
        intro:
          'शुद्ध टर्म इंश्योरेंस सबसे कम प्रीमियम में आपके परिवार को ₹25 लाख से ₹5 करोड़+ की सुरक्षा देता है — और 22 सितंबर 2025 से इस पर GST 18% से घटकर 0% हो चुका है।',
        keyTakeaway:
          'सुझाव: ऑनलाइन डायरेक्ट टर्म प्लान (Digi Term 876) ऑफलाइन एजेंट प्लान और प्रीमियम-वापसी (ROP) टर्म प्लान से काफी सस्ते पड़ते हैं।',
      },
      mr: {
        title: 'LIC टर्म इन्शुरन्स योजना (कमी प्रीमियममध्ये मोठे संरक्षण)',
        shortName: 'टर्म इन्शुरन्स',
        metaTitle: 'LIC टर्म इन्शुरन्स योजना 2026 – डिजी टर्म (876), सरळ जीवन विमा (859) व जीवन रक्षा',
        metaDescription:
          '0% GST सह सर्व LIC टर्म योजनांची तुलना करा: डिजी टर्म (876), टेक-टर्म (954/854), सरळ जीवन विमा (859), जीवन किरण ROP (870) व जीवन रक्षा (894).',
        intro:
          'शुद्ध टर्म विमा सर्वात कमी खर्चात कुटुंबाला ₹25 लाख ते ₹5 कोटी+ संरक्षण देतो — आणि 22 सप्टेंबर 2025 पासून यावर 0% GST लागू आहे.',
        keyTakeaway:
          'टीप: थेट ऑनलाइन टर्म प्लॅन (Digi Term 876) ऑफलाइन आणि ROP प्लॅनपेक्षा बरेच स्वस्त पडतात.',
      },
      ta: {
        title: 'LIC டெர்ம் இன்சூரன்ஸ் திட்டங்கள் (குறைந்த பிரீமியத்தில் அதிக கவர்)',
        shortName: 'டெர்ம் இன்சூரன்ஸ்',
        metaTitle: 'LIC டெர்ம் இன்சூரன்ஸ் திட்டங்கள் 2026 – டிஜி டெர்ம் (876), சரள் ஜீவன் பீமா (859)',
        metaDescription:
          '0% GST உடன் அனைத்து LIC டெர்ம் திட்டங்களையும் ஒப்பிடுங்கள்: டிஜி டெர்ம் (876), டெக்-டெர்ம், சரள் ஜீவன் பீமா (859), ஜீவன் கிரண் (870) & ஜீவன் ரக்ஷா (894).',
        intro:
          'டெர்ம் இன்சூரன்ஸ் மிகக் குறைந்த கட்டணத்தில் ₹25 லட்சம் முதல் ₹5 கோடி+ குடும்பப் பாதுகாப்பை வழங்குகிறது — இப்போது 0% GST உடன்.',
        keyTakeaway:
          'குறிப்பு: ஆன்லைன் டிஜி டெர்ம் (876) ஆஃப்லைன் மற்றும் பிரீமியம் திரும்பப் பெறும் திட்டங்களை விட மிகவும் சிக்கனமானது.',
      },
      te: {
        title: 'LIC టర్మ్ ఇన్సూరెన్స్ ప్లాన్లు (తక్కువ ప్రీమియంతో భారీ రక్షణ)',
        shortName: 'టర్మ్ ఇన్సూరెన్స్',
        metaTitle: 'LIC టర్మ్ ఇన్సూరెన్స్ ప్లాన్లు 2026 – డిజి టర్మ్ (876), సరళ్ జీవన్ బీమా (859) & రక్ష',
        metaDescription:
          '0% GSTతో అన్ని LIC టర్మ్ ప్లాన్లను పోల్చండి: డిజి టర్మ్ (876), టెక్-టర్మ్, సరళ్ జీవన్ బీమా (859), జీవన్ కిరణ్ (870) & జీవన్ రక్ష (894).',
        intro:
          'ప్యూర్ టర్మ్ ఇన్సూరెన్స్ అతి తక్కువ ఖర్చుతో కుటుంబానికి ₹25 లక్షల నుండి ₹5 కోట్ల+ రక్షణ ఇస్తుంది — 22 సెప్టెంబర్ 2025 నుండి 0% GSTతో.',
        keyTakeaway:
          'సూచన: ఆన్‌లైన్ డిజి టర్మ్ (876) ఆఫ్‌లైన్ మరియు ROP టర్మ్ ప్లాన్ల కంటే చాలా తక్కువ ప్రీమియంతో లభిస్తుంది.',
      },
    },
  },
  {
    id: 'lic-pension-annuity-plans',
    iconName: 'TrendingUp',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC Pension & Annuity Plans (Guaranteed Retirement Income)',
        shortName: 'Pension & Annuity Plans',
        metaTitle: 'LIC Pension Plans 2026 – Smart Pension (879), Saral (862), Shanti, Dhara-II & 867',
        metaDescription:
          'Compare all LIC Pension & Annuity Calculators: Smart Pension (879), Jeevan Akshay-VII (857), Saral Pension (862), New Jeevan Shanti (758), Jeevan Dhara-II (892) & New Pension Plus (867).',
        intro:
          'Whether you want immediate monthly pension starting next month, a deferred annuity locked in today for retirement 5–15 years later, or a market-linked pension accumulator, compare every LIC retirement policy side by side.',
        keyTakeaway:
          'Tip: Purchase prices carry 0% GST from 22 Sep 2025, while monthly/yearly annuity payouts are taxed at your income-tax slab.',
      },
      hi: {
        title: 'LIC पेंशन और एन्युटी प्लान्स (गारंटीड रिटायरमेंट आय)',
        shortName: 'पेंशन व एन्युटी',
        metaTitle: 'LIC पेंशन प्लान्स 2026 – स्मार्ट पेंशन (879), सरल पेंशन (862), जीवन शांति व धारा-II',
        metaDescription:
          'सभी LIC पेंशन व एन्युटी कैलकुलेटर की तुलना करें: स्मार्ट पेंशन (879), जीवन अक्षय-VII (857), सरल पेंशन (862), न्यू जीवन शांति (758), जीवन धारा-II (892) और न्यू पेंशन प्लस (867)।',
        intro:
          'तुरंत शुरू होने वाली मासिक पेंशन (Immediate Annuity), कुछ साल बाद शुरू होने वाली गारंटीड पेंशन (Deferred Annuity), या ULIP रिटायरमेंट फंड — सभी LIC पेंशन विकल्प एक जगह।',
        keyTakeaway:
          'सुझाव: खरीद पर 0% GST है, लेकिन एन्युटी से मिलने वाली मासिक/वार्षिक पेंशन आपकी इनकम टैक्स स्लैब के अनुसार करयोग्य होती है।',
      },
      mr: {
        title: 'LIC पेन्शन आणि अ‍ॅन्युइटी योजना (हमीचे निवृत्ती उत्पन्न)',
        shortName: 'पेन्शन व अ‍ॅन्युइटी',
        metaTitle: 'LIC पेन्शन योजना 2026 – स्मार्ट पेन्शन (879), सरळ पेन्शन (862), जीवन शांती व धारा-II',
        metaDescription:
          'सर्व LIC पेन्शन कॅल्क्युलेटर तपासा: स्मार्ट पेन्शन (879), जीवन अक्षय-VII (857), सरळ पेन्शन (862), न्यू जीवन शांती (758), जीवन धारा-II (892) व न्यू पेन्शन प्लस (867).',
        intro:
          'लगेच सुरू होणारी पेन्शन, काही वर्षांनी सुरू होणारी डेफर्ड पेन्शन किंवा मार्केट-लिंक्ड पेन्शन फंड — सर्व LIC निवृत्ती योजना एकत्र पाहा.',
        keyTakeaway:
          'टीप: खरेदीवर 0% GST आहे, परंतु मिळणारी पेन्शन तुमच्या आयकर स्लॅबनुसार करपात्र असते.',
      },
      ta: {
        title: 'LIC பென்ஷன் & ஆன்யூட்டி திட்டங்கள் (உத்தரவாத ஓய்வூதிய வருமானம்)',
        shortName: 'பென்ஷன் திட்டங்கள்',
        metaTitle: 'LIC பென்ஷன் திட்டங்கள் 2026 – ஸ்மார்ட் பென்ஷன் (879), சரள் (862), ஜீவன் சாந்தி & தாரா-II',
        metaDescription:
          'அனைத்து LIC பென்ஷன் கால்குலேட்டர்களையும் ஒப்பிடுங்கள்: ஸ்மார்ட் பென்ஷன் (879), ஜீவன் அக்ஷய்-VII (857), சரள் பென்ஷன் (862), நியூ ஜீவன் சாந்தி, ஜீவன் தாரா-II (892) & 867.',
        intro:
          'உடனடி மாதாந்திர பென்ஷன், ஒத்திவைக்கப்பட்ட ஆன்யூட்டி மற்றும் யூனிட்-லிங்க்ட் ஓய்வூதியத் திட்டங்கள் அனைத்தையும் இங்கே ஒப்பிடுங்கள்.',
        keyTakeaway:
          'குறிப்பு: முதலீட்டிற்கு 0% GST; ஆனால் பெறும் பென்ஷன் தொகை உங்கள் வருமான வரி வரம்பிற்கு உட்பட்டது.',
      },
      te: {
        title: 'LIC పెన్షన్ & యాన్యుటీ ప్లాన్లు (గ్యారంటీడ్ రిటైర్మెంట్ ఆదాయం)',
        shortName: 'పెన్షన్ & యాన్యుటీ',
        metaTitle: 'LIC పెన్షన్ ప్లాన్లు 2026 – స్మార్ట్ పెన్షన్ (879), సరళ్ (862), జీవన్ శాంతి & ధారా-II',
        metaDescription:
          'అన్ని LIC పెన్షన్ కాలిక్యులేటర్లను పోల్చండి: స్మార్ట్ పెన్షన్ (879), జీవన్ అక్షయ్-VII (857), సరళ్ పెన్షన్ (862), న్యూ జీవన్ శాంతి, జీవన్ ధారా-II (892) & 867.',
        intro:
          'వెంటనే మొదలయ్యే పెన్షన్, కొన్ని ఏళ్ల తర్వాత మొదలయ్యే డిఫర్డ్ యాన్యుటీ మరియు ULIP పెన్షన్ ప్లాన్లన్నింటినీ ఒకే చోట పోల్చండి.',
        keyTakeaway:
          'సూచన: కొనుగోలుపై 0% GST వర్తిస్తుంది, కానీ వచ్చే పెన్షన్ మీ ఆదాయపు పన్ను స్లాబ్ ప్రకారం పన్నుకు లోబడి ఉంటుంది.',
      },
    },
  },
  {
    id: 'lic-ulip-plans',
    iconName: 'LineChart',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC ULIP Plans (Market-Linked Equity, Debt & Nifty Index)',
        shortName: 'ULIP Plans',
        metaTitle: 'LIC ULIP Plans 2026 – SIIP (752), Nivesh Plus (749), Index Plus (873) & 886',
        metaDescription:
          'Compare all 5 LIC ULIP Calculators: SIIP (752/852), Nivesh Plus Single-Premium (749), Index Plus Nifty 50/100 (873), Protection Plus (886) & New Pension Plus (867) with 0% GST.',
        intro:
          'Unit-Linked Insurance Plans (ULIPs) invest directly in market-linked NAV funds with 4 free switches a year, 1.35% FMC, and 0% GST on charges. Check exact Online vs Offline fee drag and the ₹2.5 lakh Section 10(10D) tax limit before buying.',
        keyTakeaway:
          'Tip: Always buy LIC ULIPs directly online on licindia.in to cut upfront allocation fees by more than half, and keep total annual ULIP premiums ≤ ₹2,50,000 under 10× cover for tax-free maturity.',
      },
      hi: {
        title: 'LIC ULIP प्लान्स (मार्केट-लिंक्ड इक्विटी, डेट व Nifty इंडेक्स)',
        shortName: 'ULIP प्लान्स',
        metaTitle: 'LIC ULIP प्लान्स 2026 – SIIP (752), निवेश प्लस (749), इंडेक्स प्लस (873) व 886',
        metaDescription:
          'सभी 5 LIC ULIP कैलकुलेटर की तुलना करें: SIIP (752/852), निवेश प्लस सिंगल-प्रीमियम (749), इंडेक्स प्लस Nifty 50/100 (873), प्रोटेक्शन प्लस (886) और न्यू पेंशन प्लस (867)।',
        intro:
          'ULIP पॉलिसियाँ सीधे बाज़ार-आधारित फंड्स में निवेश करती हैं और चार्जेज पर अब 0% GST लगता है। खरीदने से पहले Online बनाम Offline फीस अंतर और ₹2.5 लाख का Section 10(10D) टैक्स नियम ज़रूर जाँचें।',
        keyTakeaway:
          'सुझाव: licindia.in से सीधे ऑनलाइन खरीदकर एलोकेशन फीस आधी से भी कम करें, और टैक्स-फ्री मैच्योरिटी के लिए 10× कवर के साथ सालाना ULIP प्रीमियम ₹2.5 लाख के भीतर रखें।',
      },
      mr: {
        title: 'LIC ULIP योजना (मार्केट-लिंक्ड इक्विटी, डेट व Nifty इंडेक्स)',
        shortName: 'ULIP योजना',
        metaTitle: 'LIC ULIP योजना 2026 – SIIP (752), निवेश प्लस (749), इंडेक्स प्लस (873) व 886',
        metaDescription:
          'सर्व 5 LIC ULIP कॅल्क्युलेटर तपासा: SIIP (752), निवेश प्लस (749), इंडेक्स प्लस Nifty 50/100 (873), प्रोटेक्शन प्लस (886) आणि न्यू पेन्शन प्लस (867) — 0% GST.',
        intro:
          'ULIP योजना थेट बाजार-संलग्न NAV फंडांमध्ये गुंतवणूक करतात आणि चार्जेसवर 0% GST आहे. Online विरुद्ध Offline शुल्क आणि ₹2.5 लाख Section 10(10D) कर मर्यादा तपासा.',
        keyTakeaway:
          'टीप: थेट licindia.in वर ऑनलाइन खरेदी केल्यास अ‍ॅलोकेशन फी निम्म्याहून कमी होते.',
      },
      ta: {
        title: 'LIC ULIP திட்டங்கள் (சந்தை சார்ந்த பங்கு, கடன் & Nifty இண்டெக்ஸ்)',
        shortName: 'ULIP திட்டங்கள்',
        metaTitle: 'LIC ULIP திட்டங்கள் 2026 – SIIP (752), நிவேஷ் பிளஸ் (749), இண்டெக்ஸ் பிளஸ் (873) & 886',
        metaDescription:
          'அனைத்து 5 LIC ULIP கால்குலேட்டர்களையும் ஒப்பிடுங்கள்: SIIP (752), நிவேஷ் பிளஸ் (749), இண்டெக்ஸ் பிளஸ் (873), புரொடெக்ஷன் பிளஸ் (886) & நியூ பென்ஷன் பிளஸ் (867).',
        intro:
          'யூனிட்-லிங்க்ட் திட்டங்கள் சந்தை NAV ஃபண்டுகளில் முதலீடு செய்கின்றன; கட்டணங்களுக்கு 0% GST. Online vs Offline கட்டணம் மற்றும் ₹2.5 லட்சம் வரி வரம்பைச் சரிபார்க்கவும்.',
        keyTakeaway:
          'குறிப்பு: licindia.in தளத்தில் நேரடியாக ஆன்லைனில் வாங்குவதால் அலொகேஷன் கட்டணம் பாதியாகக் குறையும்.',
      },
      te: {
        title: 'LIC ULIP ప్లాన్లు (మార్కెట్-లింక్డ్ ఈక్విటీ, డెట్ & Nifty ఇండెక్స్)',
        shortName: 'ULIP ప్లాన్లు',
        metaTitle: 'LIC ULIP ప్లాన్లు 2026 – SIIP (752), నివేష్ ప్లస్ (749), ఇండెక్స్ ప్లస్ (873) & 886',
        metaDescription:
          'మొత్తం 5 LIC ULIP కాలిక్యులేటర్లను పోల్చండి: SIIP (752), నివేష్ ప్లస్ (749), ఇండెక్స్ ప్లస్ (873), ప్రొటెక్షన్ ప్లస్ (886) & న్యూ పెన్షన్ ప్లస్ (867).',
        intro:
          'ULIP ప్లాన్లు నేరుగా మార్కెట్ NAV ఫండ్లలో పెట్టుబడి పెడతాయి; ఛార్జీలపై 0% GST వర్తిస్తుంది. Online vs Offline ఫీజు తేడా మరియు ₹2.5 లక్షల పన్ను నియమాన్ని చూడండి.',
        keyTakeaway:
          'సూచన: licindia.inలో నేరుగా ఆన్‌లైన్‌లో కొంటే అలొకేషన్ ఫీజు సగానికి పైగా తగ్గుతుంది.',
      },
    },
  },
  {
    id: 'lic-child-plans',
    iconName: 'GraduationCap',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC Child Plans (Higher Education & Marriage Milestones)',
        shortName: 'Child Plans',
        metaTitle: 'LIC Child Plans 2026 – Amritbaal (774), Children Money Back (732), Tarun & Lakshya',
        metaDescription:
          'Compare LIC Child Plans: Amritbaal (₹80/₹1,000 Guaranteed Addition), New Children Money Back (732), Jeevan Tarun (734), Jeevan Lakshya (733) & Sukanya Samriddhi (SSY).',
        intro:
          'Plan your child’s age-18 to age-25 college and postgraduate milestones with LIC child plans offering Premium Waiver Benefit (PWB) protection — and benchmark them honestly against SSY (8.2%).',
        keyTakeaway:
          'Tip: Always attach the Premium Waiver Benefit (PWB) rider (or pick Jeevan Lakshya 733 where death waiver + 10%/yr income is built-in) so your child’s goal stays funded even if something happens to you.',
      },
      hi: {
        title: 'LIC चाइल्ड प्लान्स (बच्चों की उच्च शिक्षा और विवाह योजना)',
        shortName: 'चाइल्ड प्लान्स',
        metaTitle: 'LIC चाइल्ड प्लान्स 2026 – अमृतबाल (774), चिल्ड्रन मनी बैक (732), तरुण व लक्ष्य',
        metaDescription:
          'LIC चाइल्ड प्लान्स की तुलना करें: अमृतबाल (774), न्यू चिल्ड्रन मनी बैक (732), जीवन तरुण (734), जीवन लक्ष्य (733) और सुकन्या समृद्धि योजना (SSY 8.2%)।',
        intro:
          'अपने बच्चे की 18 से 25 वर्ष की कॉलेज और उच्च शिक्षा की ज़रूरतों के लिए LIC के सभी चाइल्ड प्लान्स और सुकन्या समृद्धि (SSY) की सीधी तुलना करें।',
        keyTakeaway:
          'सुझाव: चाइल्ड पॉलिसी में Premium Waiver Benefit (PWB) राइडर ज़रूर जोड़ें (या जीवन लक्ष्य 733 चुनें जहाँ यह सुरक्षा इन-बिल्ट होती है)।',
      },
      mr: {
        title: 'LIC चाइल्ड योजना (मुलांचे उच्च शिक्षण व विवाह नियोजन)',
        shortName: 'चाइल्ड योजना',
        metaTitle: 'LIC चाइल्ड योजना 2026 – अमृतबाल (774), चिल्ड्रन मनी बॅक (732), तरुण व लक्ष्य',
        metaDescription:
          'LIC चाइल्ड योजनांची तुलना करा: अमृतबाल (774), न्यू चिल्ड्रन मनी बॅक (732), जीवन तरुण (734), जीवन लक्ष्य (733) आणि सुकन्या समृद्धी (SSY 8.2%).',
        intro:
          'मुलांच्या वय 18 ते 25 दरम्यानच्या महाविद्यालयीन शिक्षणासाठी सर्व LIC चाइल्ड योजना व SSY कॅल्क्युलेटर एकत्र तपासा.',
        keyTakeaway:
          'टीप: पालकांच्या पश्चात प्रीमियम माफ होण्यासाठी PWB रायडर नक्की जोडा (किंवा इन-बिल्ट संरक्षण असलेला जीवन लक्ष्य 733 पहा).',
      },
      ta: {
        title: 'LIC குழந்தைகள் திட்டங்கள் (உயர்கல்வி & திருமண சேமிப்பு)',
        shortName: 'குழந்தைகள் திட்டங்கள்',
        metaTitle: 'LIC குழந்தைகள் திட்டங்கள் 2026 – அம்ரித்பால் (774), சில்ட்ரன் மணி பேக் (732), தருண் & லக்ஷ்யா',
        metaDescription:
          'LIC குழந்தைகள் திட்டங்களை ஒப்பிடுங்கள்: அம்ரித்பால் (774), குழந்தைகள் மணி பேக் (732), ஜீவன் தருண் (734), ஜீவன் லக்ஷ்யா (733) & சுகன்யா சம்ரித்தி (SSY 8.2%).',
        intro:
          'குழந்தையின் 18 முதல் 25 வயது உயர்கல்விச் செலவுகளுக்கான LIC குழந்தைகள் திட்டங்கள் மற்றும் SSY கால்குலேட்டர்களை ஒப்பிடுங்கள்.',
        keyTakeaway:
          'குறிப்பு: பெற்றோர் இல்லாத நிலையிலும் திட்டம் தொடர PWB ரைடர் அல்லது ஜீவன் லக்ஷ்யா (733) திட்டத்தைத் தேர்ந்தெடுக்கவும்.',
      },
      te: {
        title: 'LIC చైల్డ్ ప్లాన్లు (పిల్లల ఉన్నత విద్య & వివాహ ప్రణాళిక)',
        shortName: 'చైల్డ్ ప్లాన్లు',
        metaTitle: 'LIC చైల్డ్ ప్లాన్లు 2026 – అమృత్‌బాల్ (774), చిల్డ్రన్స్ మనీ బ్యాక్ (732), తరుణ్ & లక్ష్య',
        metaDescription:
          'LIC చైల్డ్ ప్లాన్లను పోల్చండి: అమృత్‌బాల్ (774), చిల్డ్రన్స్ మనీ బ్యాక్ (732), జీవన్ తరుణ్ (734), జీవన్ లక్ష్య (733) & సుకన్య సమృద్ధి (SSY 8.2%).',
        intro:
          'పిల్లల 18 నుండి 25 ఏళ్ల కాలేజీ మరియు ఉన్నత విద్య అవసరాల కోసం అన్ని LIC చైల్డ్ ప్లాన్లు మరియు SSY కాలిక్యులేటర్లను పోల్చండి.',
        keyTakeaway:
          'సూచన: తల్లిదండ్రులకు ఏదైనా జరిగితే ప్రీమియం మాఫీ అయ్యే PWB రైడర్ లేదా ఇన్-బిల్ట్ రక్షణ గల జీవన్ లక్ష్య (733) ఎంచుకోండి.',
      },
    },
  },
  {
    id: 'lic-micro-health-plans',
    iconName: 'Stethoscope',
    isLicProductType: true,
    copy: {
      en: {
        title: 'LIC Micro-Insurance & Health Plans',
        shortName: 'Micro & Health Plans',
        metaTitle: 'LIC Micro & Health Plans 2026 – Health Shield (907), Cancer Cover (908), Micro Bachat (751) & 880',
        metaDescription:
          'Compare LIC Health Shield (907), LIC New Cancer Cover (908), LIC Micro Bachat (751), and LIC Jan Suraksha (880 with 4% GA & Auto Cover) — all with 0% GST.',
        intro:
          'Small-ticket no-medical micro-savings plans (₹1L–₹2L Sum Assured with 2-year Auto Cover protection) and fixed-benefit cancer health protection (lump sum + 10-year monthly income) — all carrying 0% GST.',
        keyTakeaway:
          'Tip: Micro Bachat and Jan Suraksha protect irregular-income households with up to 2 years of Auto Cover; New Cancer Cover (908) pays cash on top of any hospital mediclaim.',
      },
      hi: {
        title: 'LIC माइक्रो-इंश्योरेंस और हेल्थ प्लान्स',
        shortName: 'माइक्रो व हेल्थ प्लान्स',
        metaTitle: 'LIC माइक्रो व हेल्थ प्लान्स 2026 – माइक्रो बचत (751), जन सुरक्षा (880) व कैंसर कवर (908)',
        metaDescription:
          'LIC माइक्रो बचत (751/951), जन सुरक्षा (880 — 4% गारंटीड एडिशन व ऑटो कवर) और न्यू कैंसर कवर (908/905) की 0% GST के साथ गणना करें।',
        intro:
          'कम बजट (₹1L–₹2L) के बिना मेडिकल जांच वाले माइक्रो-बचत प्लान (2 वर्ष ऑटो कवर सुरक्षा सहित) और फिक्स्ड-बेनिफिट कैंसर हेल्थ कवर — सभी पर 0% GST।',
        keyTakeaway:
          'सुझाव: माइक्रो बचत व जन सुरक्षा में प्रीमियम रुकने पर भी 2 साल तक ऑटो कवर मिलता है; न्यू कैंसर कवर (908) मेडिक्लेम के अलावा अतिरिक्त नकद भुगतान देता है।',
      },
      mr: {
        title: 'LIC मायक्रो-इन्शुरन्स आणि आरोग्य विमा योजना',
        shortName: 'मायक्रो व आरोग्य योजना',
        metaTitle: 'LIC मायक्रो व आरोग्य योजना 2026 – मायक्रो बचत (751), जन सुरक्षा (880) व कॅन्सर कव्हर (908)',
        metaDescription:
          'LIC मायक्रो बचत (751), जन सुरक्षा (880 — 4% GA व ऑटो कव्हर) आणि न्यू कॅन्सर कव्हर (908) साठी 0% GST कॅल्क्युलेटर.',
        intro:
          '₹1L–₹2L च्या छोट्या बजेटसाठी विना-मेडिकल मायक्रो बचत योजना (2 वर्षे ऑटो कव्हरसह) आणि निश्चित लाभाचे कॅन्सर आरोग्य संरक्षण.',
        keyTakeaway:
          'टीप: मायक्रो बचत व जन सुरक्षा अनियमित उत्पन्नासाठी 2 वर्षे ऑटो कव्हर देतात; कॅन्सर कव्हर (908) मेडिक्लेमव्यतिरिक्त थेट रोख रक्कम देते.',
      },
      ta: {
        title: 'LIC மைக்ரோ காப்பீடு & மருத்துவத் திட்டங்கள்',
        shortName: 'மைக்ரோ & ஹெல்த்',
        metaTitle: 'LIC மைக்ரோ & ஹெல்த் திட்டங்கள் 2026 – மைக்ரோ பச்சத் (751), ஜன் சுரக்ஷா (880) & கேன்சர் கவர் (908)',
        metaDescription:
          'LIC மைக்ரோ பச்சத் (751), ஜன் சுரக்ஷா (880) மற்றும் நியூ கேன்சர் கவர் (908) ஆகியவற்றை 0% GST உடன் கணக்கிடுங்கள்.',
        intro:
          'மருத்துவப் பரிசோதனையற்ற ₹1L–₹2L மைக்ரோ சேமிப்புத் திட்டங்கள் (2 ஆண்டு ஆட்டோ கவர் பாதுகாப்புடன்) மற்றும் புற்றுநோய் பாதுகாப்புத் திட்டம்.',
        keyTakeaway:
          'குறிப்பு: மைக்ரோ பச்சத் & ஜன் சுரக்ஷா 2 ஆண்டு ஆட்டோ கவர் தருகின்றன; கேன்சர் கவர் (908) மெடிக்ளைமிற்கு மேலாக நேரடி ரொக்கம் வழங்கும்.',
      },
      te: {
        title: 'LIC మైక్రో-ఇన్సూరెన్స్ & హెల్త్ ప్లాన్లు',
        shortName: 'మైక్రో & హెల్త్ ప్లాన్లు',
        metaTitle: 'LIC మైక్రో & హెల్త్ ప్లాన్లు 2026 – మైక్రో బచత్ (751), జన్ సురక్ష (880) & క్యాన్సర్ కవర్ (908)',
        metaDescription:
          'LIC మైక్రో బచత్ (751), జన్ సురక్ష (880) మరియు న్యూ క్యాన్సర్ కవర్ (908) ప్లాన్లను 0% GSTతో లెక్కించండి.',
        intro:
          'మెడికల్ టెస్ట్ లేని ₹1L–₹2L మైక్రో పొదుపు ప్లాన్లు (2 ఏళ్ల ఆటో కవర్‌తో) మరియు ఫిక్స్‌డ్-బెనిఫిట్ క్యాన్సర్ హెల్త్ కవర్.',
        keyTakeaway:
          'సూచన: మైక్రో బచత్ & జన్ సురక్ష 2 ఏళ్ల ఆటో కవర్ రక్షణ ఇస్తాయి; క్యాన్సర్ కవర్ (908) మెడిక్లెయిమ్‌కు అదనంగా నేరుగా నగదు చెల్లిస్తుంది.',
      },
    },
  },
  {
    id: 'lic-servicing-bonus-tax-guides',
    iconName: 'FileSpreadsheet',
    isLicProductType: false,
    copy: {
      en: {
        title: 'LIC Policy Servicing, Surrender, Bonus, Loan & Tax Tools',
        shortName: 'LIC Servicing & Tax',
        metaTitle: 'LIC Calculators & Servicing Guides 2026 – Premium, Maturity, Surrender, IRR, Bonus & Tax',
        metaDescription:
          'All core LIC servicing calculators and guides: Universal Premium, Maturity, Surrender Value, Paid-Up, IRR/XIRR, Bonus Rates, Policy Loan, Revival Fee, Status, Receipt, NRI & ₹5L Tax Rule.',
        intro:
          'Already hold an older LIC policy bond or comparing universal numbers before buying? Use these servicing calculators and tax guides to check surrender value, paid-up value, revival arrears, policy loan limit, true XIRR, bonus rates, and Section 10(10D) tax rules.',
        keyTakeaway:
          'Tip: Before surrendering an older policy, always compare its Special Surrender Value against converting it to Paid-Up or taking a Policy Loan.',
      },
      hi: {
        title: 'LIC पॉलिसी सर्विसिंग, सरेंडर, बोनस, लोन और टैक्स टूल्स',
        shortName: 'LIC सर्विसिंग व टैक्स',
        metaTitle: 'LIC सर्विसिंग कैलकुलेटर व गाइड्स 2026 – प्रीमियम, मैच्योरिटी, सरेंडर, IRR, बोनस व टैक्स',
        metaDescription:
          'सभी मुख्य LIC टूल्स: प्रीमियम, मैच्योरिटी, सरेंडर वैल्यू, पेड-अप, IRR, बोनस दरें, पॉलिसी लोन, रिवाइवल लेट फीस, पॉलिसी स्टेटस, रसीद डाउनलोड, NRI व ₹5L टैक्स नियम।',
        intro:
          'यदि आपके पास पहले से कोई पुरानी LIC पॉलिसी है, तो इन टूल्स से सरेंडर वैल्यू, पेड-अप वैल्यू, रिवाइवल ब्याज, पॉलिसी लोन, असली IRR रिटर्न और Section 10(10D) टैक्स नियमों की तुरंत जाँच करें।',
        keyTakeaway:
          'सुझाव: पुरानी पॉलिसी सरेंडर करने से पहले हमेशा सरेंडर वैल्यू की तुलना पेड-अप (Paid-Up) विकल्प से ज़रूर करें।',
      },
      mr: {
        title: 'LIC पॉलिसी सर्व्हिसिंग, सरेंडर, बोनस, कर्ज आणि कर साधने',
        shortName: 'LIC सर्व्हिसिंग व कर',
        metaTitle: 'LIC सर्व्हिसिंग कॅल्क्युलेटर व मार्गदर्शक 2026 – प्रीमियम, मॅच्युरिटी, सरेंडर, IRR व बोनस',
        metaDescription:
          'सर्व मुख्य LIC साधने: प्रीमियम, मॅच्युरिटी, सरेंडर व्हॅल्यू, पेड-अप, IRR, बोनस दर, कर्ज, रिव्हायव्हल फी, स्टेटस, पावती डाउनलोड, NRI व ₹5L कर नियम.',
        intro:
          'तुमच्याकडे आधीच जुनी LIC पॉलिसी असल्यास सरेंडर व्हॅल्यू, पेड-अप मूल्य, रिव्हायव्हल व्याज, कर्ज मर्यादा, खरा IRR आणि कर नियम येथे तपासा.',
        keyTakeaway:
          'टीप: पॉलिसी सरेंडर करण्यापूर्वी पेड-अप (Paid-Up) पर्यायाशी तुलना नक्की करा.',
      },
      ta: {
        title: 'LIC பாலிசி சேவை, சரண்டர், போனஸ், கடன் & வரி கருவிகள்',
        shortName: 'LIC சேவை & வரி',
        metaTitle: 'LIC சேவை கால்குலேட்டர்கள் & வழிகாட்டிகள் 2026 – பிரீமியம், முதிர்வு, சரண்டர், IRR & போனஸ்',
        metaDescription:
          'அனைத்து முக்கிய LIC கருவிகள்: பிரீமியம், முதிர்வு, சரண்டர் மதிப்பு, பெய்ட்-அப், IRR, போனஸ் விகிதங்கள், கடன், ரிவைவல் கட்டணம், ஸ்டேட்டஸ், ரசீது & ₹5L வரி விதி.',
        intro:
          'ஏற்கனவே LIC பாலிசி வைத்திருப்பவர்கள் சரண்டர் மதிப்பு, பெய்ட்-அப், கடன் வரம்பு, ரிவைவல் வட்டி, உண்மையான IRR மற்றும் வரி விதிகளை இங்கே சரிபார்க்கலாம்.',
        keyTakeaway:
          'குறிப்பு: பாலிசியை சரண்டர் செய்யும் முன் பெய்ட்-அப் (Paid-Up) மதிப்புடன் ஒப்பிட்டுப் பாருங்கள்.',
      },
      te: {
        title: 'LIC పాలసీ సర్వీసింగ్, సరెండర్, బోనస్, లోన్ & పన్ను సాధనాలు',
        shortName: 'LIC సర్వీసింగ్ & పన్ను',
        metaTitle: 'LIC సర్వీసింగ్ కాలిక్యులేటర్లు & గైడ్లు 2026 – ప్రీమియం, మెచ్యూరిటీ, సరెండర్, IRR & బోనస్',
        metaDescription:
          'అన్ని ప్రధాన LIC సాధనాలు: ప్రీమియం, మెచ్యూరిటీ, సరెండర్ విలువ, పెయిడ్-అప్, IRR, బోనస్ రేట్లు, పాలసీ లోన్, రివైవల్ ఫీజు, స్టేటస్, రసీదు & ₹5L పన్ను నియమం.',
        intro:
          'ఇప్పటికే LIC పాలసీ ఉన్నవారు సరెండర్ విలువ, పెయిడ్-అప్, లోన్ పరిమితి, రివైవల్ వడ్డీ, అసలు IRR మరియు పన్ను నియమాలను ఇక్కడ తనిఖీ చేయవచ్చు.',
        keyTakeaway:
          'సూచన: పాలసీని సరెండర్ చేసే ముందు పెయిడ్-అప్ (Paid-Up) ఎంపికతో తప్పక పోల్చి చూడండి.',
      },
    },
  },
  {
    id: 'post-office-govt-schemes',
    iconName: 'Landmark',
    isLicProductType: false,
    copy: {
      en: {
        title: 'Post Office, Government Savings & Statutory Pension Schemes',
        shortName: 'Post Office & Govt Schemes',
        metaTitle: 'Post Office & Govt Scheme Calculators 2026 – PPF, SSY, SCSS, POMIS, NSC, EPF, NPS & UPS',
        metaDescription:
          'Calculate returns for all Indian Government & Post Office schemes: PPF (7.1%), SSY (8.2%), SCSS (8.2%), POMIS (7.4%), NSC, KVP, RD, TD, PLI, RPLI, EPF, NPS, APY, UPS & Gratuity.',
        intro:
          'Sovereign-backed Post Office small-savings schemes and statutory retirement accounts form the tax-efficient debt core of an Indian household portfolio. Run exact compounding and pension calculations across every active government scheme.',
        keyTakeaway:
          'Tip: Combine EEE tax-free compounding (PPF / SSY / EPF) during working years with high-coupon quarterly/monthly cashflow (SCSS 8.2% / POMIS 7.4%) after age 60.',
      },
      hi: {
        title: 'पोस्ट ऑफिस, सरकारी बचत और पेंशन योजनाएँ',
        shortName: 'पोस्ट ऑफिस व सरकारी योजनाएँ',
        metaTitle: 'पोस्ट ऑफिस व सरकारी योजना कैलकुलेटर 2026 – PPF, SSY, SCSS, POMIS, NSC, EPF, NPS व UPS',
        metaDescription:
          'सभी सरकारी व पोस्ट ऑफिस योजनाओं की गणना करें: PPF (7.1%), SSY (8.2%), SCSS (8.2%), POMIS (7.4%), NSC, KVP, RD, TD, PLI, RPLI, EPF, NPS, APY, UPS और ग्रेच्युटी।',
        intro:
          'भारत सरकार समर्थित पोस्ट ऑफिस अल्प-बचत योजनाएँ और रिटायरमेंट खाते सुरक्षित निवेश की रीढ़ हैं। नीचे सभी सक्रिय सरकारी योजनाओं के सटीक कैलकुलेटर उपलब्ध हैं।',
        keyTakeaway:
          'सुझाव: कमाने के वर्षों में टैक्स-फ्री PPF/SSY/EPF और 60 की उम्र के बाद SCSS (8.2%) व POMIS (7.4%) का संयोजन सबसे संतुलित रहता है।',
      },
      mr: {
        title: 'पोस्ट ऑफिस, सरकारी बचत आणि पेन्शन योजना',
        shortName: 'पोस्ट ऑफिस व सरकारी योजना',
        metaTitle: 'पोस्ट ऑफिस व सरकारी योजना कॅल्क्युलेटर 2026 – PPF, SSY, SCSS, POMIS, NSC, EPF, NPS व UPS',
        metaDescription:
          'सर्व सरकारी व पोस्ट ऑफिस योजनांचा परतावा मोजा: PPF (7.1%), SSY (8.2%), SCSS (8.2%), POMIS (7.4%), NSC, KVP, RD, TD, PLI, RPLI, EPF, NPS, APY, UPS व ग्रॅच्युइटी.',
        intro:
          'भारत सरकारच्या हमीच्या पोस्ट ऑफिस बचत योजना आणि निवृत्ती खाती सुरक्षित पोर्टफोलिओचा पाया आहेत. सर्व सरकारी योजनांचे कॅल्क्युलेटर खाली वापरा.',
        keyTakeaway:
          'टीप: नोकरीच्या काळात करमुक्त PPF/SSY/EPF आणि निवृत्तीनंतर SCSS (8.2%) व POMIS (7.4%) यांचा मेळ घाला.',
      },
      ta: {
        title: 'தபால் அலுவலகம் & அரசு சேமிப்பு / ஓய்வூதியத் திட்டங்கள்',
        shortName: 'தபால் & அரசுத் திட்டங்கள்',
        metaTitle: 'தபால் அலுவலகம் & அரசுத் திட்ட கால்குலேட்டர்கள் 2026 – PPF, SSY, SCSS, POMIS, NSC, EPF, NPS & UPS',
        metaDescription:
          'அனைத்து இந்திய அரசு & தபால் திட்டங்களைக் கணக்கிடுங்கள்: PPF (7.1%), SSY (8.2%), SCSS (8.2%), POMIS (7.4%), NSC, KVP, RD, TD, PLI, RPLI, EPF, NPS, APY, UPS & கிராஜுவிட்டி.',
        intro:
          'மத்திய அரசு உத்தரவாதம் கொண்ட தபால் அலுவலக சேமிப்பு மற்றும் ஓய்வூதியத் திட்டங்களின் துல்லியமான கால்குலேட்டர்கள் இங்கே உள்ளன.',
        keyTakeaway:
          'குறிப்பு: பணிபுரியும் காலத்தில் வரி இல்லாத PPF/SSY/EPF மற்றும் ஓய்வுக்குப் பின் SCSS (8.2%) / POMIS (7.4%) சிறந்த இணையாகும்.',
      },
      te: {
        title: 'పోస్ట్ ఆఫీస్ & ప్రభుత్వ పొదుపు / పెన్షన్ పథకాలు',
        shortName: 'పోస్ట్ ఆఫీస్ & ప్రభుత్వ పథకాలు',
        metaTitle: 'పోస్ట్ ఆఫీస్ & ప్రభుత్వ పథకాల కాలిక్యులేటర్లు 2026 – PPF, SSY, SCSS, POMIS, NSC, EPF, NPS & UPS',
        metaDescription:
          'అన్ని ప్రభుత్వ & పోస్ట్ ఆఫీస్ పథకాలను లెక్కించండి: PPF (7.1%), SSY (8.2%), SCSS (8.2%), POMIS (7.4%), NSC, KVP, RD, TD, PLI, RPLI, EPF, NPS, APY, UPS & గ్రాట్యుటీ.',
        intro:
          'కేంద్ర ప్రభుత్వ హామీ గల పోస్ట్ ఆఫీస్ చిన్న మొత్తాల పొదుపు మరియు పెన్షన్ పథకాల కాలిక్యులేటర్లన్నీ ఒకే చోట అందుబాటులో ఉన్నాయి.',
        keyTakeaway:
          'సూచన: ఉద్యోగ కాలంలో పన్ను రహిత PPF/SSY/EPF మరియు 60 ఏళ్ల తర్వాత SCSS (8.2%) / POMIS (7.4%) ఉత్తమ కలయిక.',
      },
    },
  },
  {
    id: 'mutual-funds-tax-loan-tools',
    iconName: 'Layers',
    isLicProductType: false,
    copy: {
      en: {
        title: 'Mutual Funds, SIP Comparisons, Income Tax & Loan Optimizers',
        shortName: 'Mutual Funds, Tax & Loans',
        metaTitle: 'Mutual Fund, SIP vs LIC, Income Tax & Loan Calculators 2026 | BharatSaver',
        metaDescription:
          'Screen Direct Mutual Funds, check portfolio overlap, compare LIC vs SIP / Mutual Fund / PPF, plan SWP & retirement corpus, optimize Old vs New Tax Regime, HRA & Home Loan prepayments.',
        intro:
          'Compare traditional insurance and fixed-income products against Direct Mutual Fund SIPs, screen top Indian schemes, eliminate portfolio overlap, plan tax-efficient SWP withdrawals, and optimize Old vs New Tax Regime & loan prepayments.',
        keyTakeaway:
          'Tip: Separating pure life protection (Term Insurance) from long-term wealth creation (Direct Equity Mutual Funds + PPF/EPF) consistently improves both family cover and net-of-tax wealth.',
      },
      hi: {
        title: 'म्यूचुअल फंड, SIP तुलना, इनकम टैक्स और लोन ऑप्टिमाइज़र',
        shortName: 'म्यूचुअल फंड, टैक्स व लोन',
        metaTitle: 'म्यूचुअल फंड, LIC बनाम SIP, इनकम टैक्स व लोन कैलकुलेटर 2026 | BharatSaver',
        metaDescription:
          'डायरेक्ट म्यूचुअल फंड स्क्रीनर, पोर्टफोलियो ओवरलैप, LIC बनाम SIP/म्यूचुअल फंड/PPF, SWP, रिटायरमेंट कॉर्पस, पुरानी बनाम नई टैक्स व्यवस्था, HRA और लोन प्रीपेमेंट टूल्स।',
        intro:
          'डायरेक्ट म्यूचुअल फंड स्क्रीनर, पोर्टफोलियो ओवरलैप जांच, LIC बनाम SIP तुलना, टैक्स-कुशल SWP, पुरानी बनाम नई टैक्स व्यवस्था और होम लोन प्रीपेमेंट बचत के सभी स्मार्ट टूल्स।',
        keyTakeaway:
          'सुझाव: शुद्ध बीमा सुरक्षा (Term Plan) और निवेश (Direct Mutual Fund SIP + PPF/EPF) को अलग रखना परिवार की सुरक्षा और लंबी अवधि की संपत्ति दोनों बढ़ाता है।',
      },
      mr: {
        title: 'म्युच्युअल फंड, SIP तुलना, आयकर आणि कर्ज नियोजन साधने',
        shortName: 'म्युच्युअल फंड, कर व कर्ज',
        metaTitle: 'म्युच्युअल फंड, LIC विरुद्ध SIP, आयकर व कर्ज कॅल्क्युलेटर 2026 | BharatSaver',
        metaDescription:
          'डायरेक्ट म्युच्युअल फंड स्क्रीनर, ओव्हरलॅप तपासणी, LIC विरुद्ध SIP/PPF, SWP, निवृत्ती निधी, जुनी विरुद्ध नवीन कर प्रणाली, HRA आणि कर्ज प्रीपेमेंट साधने.',
        intro:
          'डायरेक्ट म्युच्युअल फंड निवड, पोर्टफोलिओ ओव्हरलॅप, LIC विरुद्ध SIP तुलना, SWP, आयकर प्रणाली निवड आणि गृहकर्ज व्याज बचत साधने एकत्र वापरा.',
        keyTakeaway:
          'टीप: विमा संरक्षण (Term Plan) आणि गुंतवणूक (Direct Mutual Fund SIP + PPF) स्वतंत्र ठेवल्यास अधिक संपत्ती तयार होते.',
      },
      ta: {
        title: 'மியூச்சுவல் ஃபண்ட், SIP ஒப்பீடு, வருமான வரி & கடன் கருவிகள்',
        shortName: 'மியூச்சுவல் ஃபண்ட், வரி & கடன்',
        metaTitle: 'மியூச்சுவல் ஃபண்ட், LIC vs SIP, வருமான வரி & கடன் கால்குலேட்டர்கள் 2026 | BharatSaver',
        metaDescription:
          'மியூச்சுவல் ஃபண்ட் ஸ்கிரீனர், போர்ட்ஃபோலியோ ஓவர்லேப், LIC vs SIP/PPF, SWP, ஓய்வூதியத் தொகுப்பு, பழைய vs புதிய வரி முறை, HRA & கடன் முன்கூட்டியே அடைப்பு கருவிகள்.',
        intro:
          'நேரடி மியூச்சுவல் ஃபண்ட் ஆய்வு, ஓவர்லேப் சோதனை, LIC vs SIP ஒப்பீடு, SWP, வருமான வரி முறை ஒப்பீடு மற்றும் கடன் வட்டி சேமிப்பு கருவிகள்.',
        keyTakeaway:
          'குறிப்பு: ஆயுள் பாதுகாப்பையும் (Term Plan) முதலீட்டையும் (Direct SIP + PPF) தனித்தனியாக வைத்திருப்பது அதிக நிகர செல்வத்தை உருவாக்கும்.',
      },
      te: {
        title: 'మ్యూచువల్ ఫండ్లు, SIP పోలిక, ఆదాయపు పన్ను & లోన్ సాధనాలు',
        shortName: 'మ్యూచువల్ ఫండ్లు, పన్ను & లోన్',
        metaTitle: 'మ్యూచువల్ ఫండ్, LIC vs SIP, ఆదాయపు పన్ను & లోన్ కాలిక్యులేటర్లు 2026 | BharatSaver',
        metaDescription:
          'మ్యూచువల్ ఫండ్ స్క్రీనర్, పోర్ట్‌ఫోలియో ఓవర్‌లాప్, LIC vs SIP/PPF, SWP, రిటైర్మెంట్ కార్పస్, పాత vs కొత్త పన్ను విధానం, HRA & లోన్ ప్రీపేమెంట్ సాధనాలు.',
        intro:
          'డైరెక్ట్ మ్యూచువల్ ఫండ్ ఎంపిక, ఓవర్‌లాప్ తనిఖీ, LIC vs SIP పోలిక, SWP, ఆదాయపు పన్ను విధానం మరియు హోమ్ లోన్ వడ్డీ ఆదా కాలిక్యులేటర్లు.',
        keyTakeaway:
          'సూచన: బీమా రక్షణను (Term Plan) మరియు పెట్టుబడిని (Direct SIP + PPF) వేర్వేరుగా ఉంచడం వల్ల అధిక సంపద ఏర్పడుతుంది.',
      },
    },
  },
];

export interface SlugTaxonomyEntry {
  primaryGroup: ProductGroupId;
  groups: ProductGroupId[];
  tags: string[];
}

/**
 * Exhaustive product-type classification & future-ready tags for ALL BharatSaver calculators,
 * LIC plans (new + legacy), servicing guides, Post Office schemes, and MF/Tax/Loan tools.
 */
export const SLUG_TAXONOMY: Record<string, SlugTaxonomyEntry> = {
  // 1. LIC Endowment Plans (14)
  'lic-new-endowment-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Plan 714 / 914', 'Regular Pay', 'Participating Bonus', '0% GST'],
  },
  'lic-jeevan-anand-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans', 'lic-whole-life-plans'],
    tags: ['LIC', 'Endowment', 'Whole Life', 'Plan 715 / 915', 'Double Death Cover', '0% GST'],
  },
  'lic-single-premium-endowment-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Single Premium', 'Plan 717 / 917', 'Participating Bonus', '0% GST'],
  },
  'lic-jeevan-lakshya-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans', 'lic-child-plans'],
    tags: ['LIC', 'Endowment', 'Child Goal', 'Plan 733 / 933', '10% Death Income Waiver', '0% GST'],
  },
  'lic-jeevan-labh-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Limited Pay', 'Plan 736 / 936', 'Participating Bonus', '0% GST'],
  },
  'lic-bima-jyoti-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Guaranteed Additions', 'Active Plan 890 (Legacy 760 Withdrawn)', 'Limited Pay', '0% GST'],
  },
  'lic-bima-ratna-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans', 'lic-money-back-plans', 'lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Withdrawn Plan Servicing', 'Money Back', 'Plan 764 / 864', 'Guaranteed Additions'],
  },
  'lic-jeevan-azad-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans', 'lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Withdrawn Plan Servicing', 'Guaranteed Maturity', 'Plan 768 / 868', 'Limited Pay'],
  },
  'lic-bima-platinum-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Guaranteed Additions', 'Plan 770', 'Limited Pay', '0% GST'],
  },
  'lic-bima-lakshmi-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans', 'lic-money-back-plans'],
    tags: ['LIC', 'Endowment', 'Women Only', 'Plan 881', 'Guaranteed Additions', '0% GST'],
  },
  'lic-new-jeevan-sathi-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Joint Life Spouse', 'Single Premium', 'Plan 888', '0% GST'],
  },
  'lic-new-jeevan-sathi-limited-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Joint Life Spouse', 'Limited Pay', 'Plan 889', '0% GST'],
  },
  'lic-nav-jeevan-shree-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans'],
    tags: ['LIC', 'Endowment', 'Guaranteed Additions', 'Plan 912', 'Limited Pay', '0% GST'],
  },
  'lic-jeevan-saral-calculator': {
    primaryGroup: 'lic-endowment-plans',
    groups: ['lic-endowment-plans', 'lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Legacy Endowment', 'Plan 165', 'Withdrawn Plan Servicing', 'Loyalty Addition'],
  },

  // 2. LIC Money Back Plans
  'lic-money-back-20-years-calculator': {
    primaryGroup: 'lic-money-back-plans',
    groups: ['lic-money-back-plans'],
    tags: ['LIC', 'Money Back', '20-Year Term', 'Plan 720 / 920', '15-Yr PPT', '20% Survival Payout'],
  },
  'lic-money-back-25-years-calculator': {
    primaryGroup: 'lic-money-back-plans',
    groups: ['lic-money-back-plans'],
    tags: ['LIC', 'Money Back', '25-Year Term', 'Plan 721 / 921', '20-Yr PPT', '15% Survival Payout', '0% GST'],
  },
  'lic-new-childrens-money-back-calculator': {
    primaryGroup: 'lic-money-back-plans',
    groups: ['lic-money-back-plans', 'lic-child-plans'],
    tags: ['LIC', 'Money Back', 'Child Plan', 'Plan 732 / 932', 'Ages 18 / 20 / 22 / 25', '0% GST'],
  },
  'lic-jeevan-tarun-calculator': {
    primaryGroup: 'lic-money-back-plans',
    groups: ['lic-money-back-plans', 'lic-child-plans'],
    tags: ['LIC', 'Money Back', 'Child Plan', 'Plan 734 (UIN 512N299V03)', 'Ages 20–24 Survival Options', '0% GST'],
  },
  'lic-bima-shree-calculator': {
    primaryGroup: 'lic-money-back-plans',
    groups: ['lic-money-back-plans'],
    tags: ['LIC', 'Money Back', 'HNI Policy', 'Plan 748 / 948', 'Guaranteed Additions', '₹10L+ Cover', '0% GST'],
  },

  // 3. LIC Whole Life Plans
  'lic-jeevan-umang-calculator': {
    primaryGroup: 'lic-whole-life-plans',
    groups: ['lic-whole-life-plans'],
    tags: ['LIC', 'Whole Life', 'Age 100 Cover', 'Plan 745 / 945', '8% Survival Income', '0% GST'],
  },
  'jeevan-utsav-calculator': {
    primaryGroup: 'lic-whole-life-plans',
    groups: ['lic-whole-life-plans'],
    tags: ['LIC', 'Whole Life', 'Guaranteed 10% Income', 'Plan 771 & Single 883', 'Guaranteed Additions', '0% GST'],
  },

  // 4. LIC Term Insurance Plans
  'lic-term-insurance': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans'],
    tags: ['LIC', 'Term Insurance Comparison', '954 vs 876 vs 875 vs 887', 'Pure Life Cover', '0% GST'],
  },
  'lic-new-tech-term-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans'],
    tags: ['LIC', 'Term Insurance', 'Online Direct', 'Plan 954 (512N351V02)', 'Ages 18–65', '0% GST'],
  },
  'lic-digi-term-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans'],
    tags: ['LIC', 'Term Insurance', 'Online Direct', 'Plan 876 (512N356V02)', 'Level & Increasing Cover', '0% GST'],
  },
  'lic-yuva-term-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans'],
    tags: ['LIC', 'Term Insurance', 'Offline Agent Channel', 'Plan 875 (512N355V02)', 'Ages 18–45', '0% GST'],
  },
  'lic-bima-kavach-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans', 'lic-whole-life-plans'],
    tags: ['LIC', 'Term Insurance', '₹2 Crore+ Cover', 'Plan 887 (512N360V01)', 'Cover Till Age 100', '0% GST'],
  },
  'lic-yuva-credit-life-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans', 'mutual-funds-tax-loan-tools'],
    tags: ['LIC', 'Decreasing Loan Cover', 'Offline Channel', 'Plan 877 (512N357V01)', '6%–12% Schedule', '0% GST'],
  },
  'lic-digi-credit-life-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans', 'mutual-funds-tax-loan-tools'],
    tags: ['LIC', 'Decreasing Loan Cover', 'Online Direct', 'Plan 878 (512N358V01)', '6%–12% Schedule', '0% GST'],
  },
  'lic-saral-jeevan-bima-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans'],
    tags: ['LIC', 'Term Insurance', 'IRDAI Standard Term', 'Plan 859', '₹5L–₹25L Cover', '0% GST'],
  },
  'lic-jeevan-kiran-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans', 'lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Withdrawn Plan Servicing', 'Return of Premium (ROP)', 'Plan 870 (Closed Jan 2025)', '0% GST'],
  },
  'lic-jeevan-raksha-calculator': {
    primaryGroup: 'lic-term-insurance-plans',
    groups: ['lic-term-insurance-plans'],
    tags: ['LIC', 'Term Insurance', 'Pure Protection', 'Plan 894', '0% GST'],
  },

  // 5. LIC Pension & Annuity Plans
  'lic-smart-pension-calculator': {
    primaryGroup: 'lic-pension-annuity-plans',
    groups: ['lic-pension-annuity-plans'],
    tags: ['LIC', 'Immediate Annuity', 'Plan 879', '21 Options A–J', '60% Liquidity', 'NPS +3%', '0% GST'],
  },
  'lic-jeevan-akshay-vii-calculator': {
    primaryGroup: 'lic-pension-annuity-plans',
    groups: ['lic-pension-annuity-plans', 'lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Withdrawn Plan Servicing', 'Plan 857 (Closed Dec 2026)', 'Legacy 10 Options'],
  },
  'lic-saral-pension-calculator': {
    primaryGroup: 'lic-pension-annuity-plans',
    groups: ['lic-pension-annuity-plans'],
    tags: ['LIC', 'Immediate Annuity', 'IRDAI Standard Annuity', 'Plan 862', '100% ROP', '0% GST'],
  },
  'lic-new-jeevan-shanti-calculator': {
    primaryGroup: 'lic-pension-annuity-plans',
    groups: ['lic-pension-annuity-plans'],
    tags: ['LIC', 'Deferred Annuity', 'Single Premium', 'Plan 758 (512N338V08)', '1–5 Yr Deferment', '0% GST'],
  },
  'lic-new-jeevan-dhara-ii-calculator': {
    primaryGroup: 'lic-pension-annuity-plans',
    groups: ['lic-pension-annuity-plans'],
    tags: ['LIC', 'Deferred Annuity', 'Regular & Single Pay', 'Plan 892', '11 Options', '0% GST'],
  },
  'lic-new-pension-plus-calculator': {
    primaryGroup: 'lic-pension-annuity-plans',
    groups: ['lic-pension-annuity-plans', 'lic-ulip-plans'],
    tags: ['LIC', 'ULIP Pension', 'Plan 867', 'Guaranteed Additions', '60% Commutation', '0% GST'],
  },

  // 6. LIC ULIP Plans
  'lic-siip-calculator': {
    primaryGroup: 'lic-ulip-plans',
    groups: ['lic-ulip-plans'],
    tags: ['LIC', 'ULIP', 'Regular Pay', 'Plan 752 / 852', '4 Funds', 'Mortality Refund', '0% GST'],
  },
  'lic-nivesh-plus-calculator': {
    primaryGroup: 'lic-ulip-plans',
    groups: ['lic-ulip-plans'],
    tags: ['LIC', 'ULIP', 'Single Premium', 'Plan 749 / 849', '1.25× vs 10× Cover', '0% GST'],
  },
  'lic-index-plus-calculator': {
    primaryGroup: 'lic-ulip-plans',
    groups: ['lic-ulip-plans'],
    tags: ['LIC', 'ULIP', 'Nifty 50 & Nifty 100', 'Plan 873', '90% Guaranteed Additions', '0% GST'],
  },
  'lic-protection-plus-calculator': {
    primaryGroup: 'lic-ulip-plans',
    groups: ['lic-ulip-plans'],
    tags: ['LIC', 'ULIP', 'Limited Pay (5–15Y)', 'Plan 886', '6 Funds + Top-Ups', '0% GST'],
  },
  'lic-gift-city-wealth-builder-plus-calculator': {
    primaryGroup: 'lic-ulip-plans',
    groups: ['lic-ulip-plans', 'lic-servicing-bonus-tax-guides'],
    tags: ['LIC GIFT City', 'USD ULIP', 'UIN IIOLIC001V01202526', 'NRI & LRS Investors', 'IFSCA Regulated'],
  },

  // 7. LIC Child Plans
  'lic-amritbaal-calculator': {
    primaryGroup: 'lic-child-plans',
    groups: ['lic-child-plans', 'lic-endowment-plans'],
    tags: ['LIC', 'Child Plan', 'Guaranteed ₹80/₹1,000 GA', 'Plan 774 / 874', 'Single & Limited Pay', '0% GST'],
  },
  'lic-child-plan': {
    primaryGroup: 'lic-child-plans',
    groups: ['lic-child-plans'],
    tags: ['LIC', 'Child Plan Comparison', 'Education Planning', '774 vs 732 vs 734 vs 733'],
  },

  // 8. LIC Micro-Insurance & Health Plans
  'lic-micro-bachat-calculator': {
    primaryGroup: 'lic-micro-health-plans',
    groups: ['lic-micro-health-plans'],
    tags: ['LIC', 'Micro Insurance', 'Plan 751 / 951', '₹1L–₹2L Cover', '2-Yr Auto Cover', '0% GST'],
  },
  'lic-jan-suraksha-calculator': {
    primaryGroup: 'lic-micro-health-plans',
    groups: ['lic-micro-health-plans'],
    tags: ['LIC', 'Micro Insurance', 'Plan 880', '4% Guaranteed Additions', 'Limited Pay', '0% GST'],
  },
  'lic-new-cancer-cover-calculator': {
    primaryGroup: 'lic-micro-health-plans',
    groups: ['lic-micro-health-plans'],
    tags: ['LIC', 'Health Insurance', 'Cancer Cover', 'Plan 908 (512N370V01)', 'Section 80D', '0% GST'],
  },
  'lic-health-shield-calculator': {
    primaryGroup: 'lic-micro-health-plans',
    groups: ['lic-micro-health-plans'],
    tags: ['LIC', 'Health Insurance', 'Hospital Cash & 100× MSB', 'Plan 907 (512N369V01)', 'Section 80D', '0% GST'],
  },

  // 9. LIC Servicing, Riders, Surrender, Bonus, Loan & Tax Tools
  'lic-plan-selector': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Selector', 'All 42 Active Plans', 'Goal & Budget Matcher', '0% GST'],
  },
  'lic-group-insurance-pmjjby-guide': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides', 'lic-pension-annuity-plans', 'post-office-govt-schemes'],
    tags: ['LIC Group Schemes', 'PMJJBY ₹436 / ₹2L (512G300V01)', 'Group Gratuity & OYRGTA', '15 Official P&GS Plans'],
  },
  'lic-riders-guide': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides', 'lic-term-insurance-plans', 'lic-micro-health-plans'],
    tags: ['LIC Riders', 'All 7 Active Riders', 'AD&DB 512B209V02', 'PWB 512B204V04', '30% IRDAI Cap'],
  },
  'lic-claim-settlement-process': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Claims', 'Form 3825 & 3783', 'Section 39 Nomination', '15-Day IRDAI SLA'],
  },
  'lic-unclaimed-amount-check': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Servicing', 'Unclaimed Maturity & Death', 'Name + DOB + PAN Search', 'SCWF 25-Yr Rule'],
  },
  'lic-online-payment-enach-guide': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Servicing', 'Pay Direct & eNACH', '2% Yearly Rebate', 'Grace Period Rules'],
  },
  'lic-grievance-ombudsman-fraud-guide': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Grievance', 'Insurance Ombudsman ₹50L', 'Bima Bharosa 155255', 'Spurious Call Warning'],
  },
  'lic-premium-calculator': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Premium Calculator', 'Multi-Plan Quote', 'Mode Rebates', '0% GST'],
  },
  'lic-maturity-calculator': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Maturity Calculator', 'SRB + FAB Bonus', 'Guaranteed vs Non-Guaranteed'],
  },
  'calculate-lic-maturity-amount': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Guide', 'Maturity Formula', 'Policy Bond Reading', 'Bonus + FAB Math'],
  },
  'lic-surrender-value-calculator': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Servicing', 'Surrender Value', 'GSV vs SSV', 'IRDAI 1-Year Rule'],
  },
  'lic-paid-up-value': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Servicing', 'Paid-Up Value', 'Stop Paying Premium', 'Surrender vs Paid-Up'],
  },
  'lic-bonus-calculator': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Bonus Calculator', 'Simple Reversionary Bonus', 'Final Additional Bonus'],
  },
  'lic-bonus-rates': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Bonus Rates Chart', 'Per ₹1,000 SA', 'Annual Valuation'],
  },
  'lic-irr-calculator': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'IRR / XIRR Return', 'Real Return %', 'Policy Evaluation'],
  },
  'lic-loan-calculator': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides', 'mutual-funds-tax-loan-tools'],
    tags: ['LIC Servicing', 'Policy Loan', '80%–90% Surrender Value', 'Half-Yearly Interest'],
  },
  'lic-revival-late-fee-calculator': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Servicing', 'Policy Revival', 'Late Fee Interest', 'Lapsed Policy'],
  },
  'lic-policy-status': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Servicing', 'Policy Status Online', 'WhatsApp & SMS Check', 'Customer Portal'],
  },
  'lic-premium-receipt-download': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC Servicing', 'Premium Receipt PDF', 'Section 80C Proof', 'WhatsApp Download'],
  },
  'lic-plan-comparison': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['LIC', 'Side-by-Side Comparison', 'IRR vs Cover Matrix', 'All Active Plans'],
  },
  'lic-jeevan-labh-936-vs-736': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides', 'lic-endowment-plans'],
    tags: ['LIC Guide', 'Plan 936 vs 736', 'IRDAI 2024 Changes', 'Jeevan Labh'],
  },
  'lic-5-lakh-tax-free-guide': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides', 'mutual-funds-tax-loan-tools'],
    tags: ['LIC Tax Rule', 'Section 10(10D)', '₹5 Lakh Non-ULIP Cap', '₹2.5 Lakh ULIP Cap'],
  },
  'nri-lic-policy-guide': {
    primaryGroup: 'lic-servicing-bonus-tax-guides',
    groups: ['lic-servicing-bonus-tax-guides'],
    tags: ['NRI Finance', 'LIC for NRIs', 'NRE / NRO Repatriation', 'GST & FEMA Rules'],
  },

  // 10. Post Office & Government Schemes (17)
  'ppf-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Government Scheme', 'PPF 7.1%', 'EEE Tax-Free', '15-Year Lock-In', 'Section 80C'],
  },
  'ssy-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes', 'lic-child-plans'],
    tags: ['Government Scheme', 'Sukanya Samriddhi 8.2%', 'Girl Child', 'EEE Tax-Free', 'Section 80C'],
  },
  'scss-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office', 'Senior Citizen 8.2%', 'Quarterly Income', '₹30L Limit', 'Section 80C'],
  },
  'post-office-mis-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office', 'Monthly Income 7.4%', 'POMIS', '₹9L Single / ₹15L Joint'],
  },
  'nsc-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office', 'NSC 7.7%', '5-Year Fixed Deposit', 'Section 80C'],
  },
  'kvp-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office', 'Kisan Vikas Patra 7.5%', 'Money Doubling (115 Mos)'],
  },
  'post-office-rd-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office', 'Recurring Deposit 6.7%', '5-Year Monthly Saving'],
  },
  'post-office-td-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office', 'Time Deposit (1–5 Yrs)', '5-Yr 80C Tax Saver'],
  },
  'pli-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office Insurance', 'Postal Life Insurance (PLI)', 'High Bonus'],
  },
  'rpli-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Post Office Insurance', 'Rural PLI (RPLI)', 'Gram Santosh / Suraksha'],
  },
  'epf-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Retirement', 'EPF 8.25% + EPS', 'Salaried Provident Fund', 'EEE Tax Rules'],
  },
  'nps-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Retirement', 'NPS Tier 1', '80CCD(1B) + 80CCD(2)', '60% Tax-Free Exit'],
  },
  'apy-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Government Pension', 'Atal Pension Yojana', '₹1,000–₹5,000 Guaranteed Pension'],
  },
  'ups-pension-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Government Employees', 'Unified Pension Scheme (UPS)', '50% Assured Pension vs NPS'],
  },
  'gratuity-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes'],
    tags: ['Salaried Benefit', 'Payment of Gratuity Act', '₹20L Tax-Free Limit'],
  },
  'fd-vs-ppf-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes', 'mutual-funds-tax-loan-tools'],
    tags: ['Comparison', 'Bank FD vs PPF', 'Post-Tax Slab Yield'],
  },
  'ppf-vs-nps-calculator': {
    primaryGroup: 'post-office-govt-schemes',
    groups: ['post-office-govt-schemes', 'mutual-funds-tax-loan-tools'],
    tags: ['Comparison', 'PPF vs NPS', 'Retirement Wealth & Annuity'],
  },

  // 11. Mutual Funds, SIP Comparisons, Income Tax & Loan Tools
  'mutual-fund-screener': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Mutual Funds', 'Direct Plan Screener', 'CAGR, Sharpe & Expense Ratio'],
  },
  'mutual-fund-overlap-calculator': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Mutual Funds', 'Portfolio Overlap %', 'Diversification Check'],
  },
  'swp-calculator': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Mutual Funds', 'SWP Monthly Income', '12.5% LTCG Retirement Cashflow'],
  },
  'retirement-corpus-calculator': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Retirement Planning', 'Inflation-Adjusted Corpus', 'FIRE & Safe Withdrawal'],
  },
  'lic-vs-sip-calculator': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Comparison', 'LIC Endowment vs Term + SIP', '20-Year Wealth Gap'],
  },
  'lic-vs-sip': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Editorial Guide', 'LIC vs Mutual Fund SIP', 'Real IRR Analysis'],
  },
  'lic-vs-mutual-fund': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Comparison Guide', 'LIC vs Equity Mutual Funds', 'Insurance vs Investment'],
  },
  'lic-vs-ppf-calculator': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools', 'post-office-govt-schemes'],
    tags: ['Comparison', 'LIC vs PPF 7.1%', 'Risk-Free Tax-Free Yield'],
  },
  'tax-regime-calculator': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Income Tax', 'Old vs New Tax Regime', '80C / 80D / HRA Breakeven'],
  },
  'hra-exemption-calculator': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Income Tax', 'HRA Section 10(13A)', 'Metro vs Non-Metro Rent'],
  },
  'loan-optimizer': {
    primaryGroup: 'mutual-funds-tax-loan-tools',
    groups: ['mutual-funds-tax-loan-tools'],
    tags: ['Loans & EMI', 'Home Loan Prepayment', 'Interest Saved & Tenure Cut'],
  },
};

export function getProductGroup(id: string): ProductGroupDefinition | undefined {
  return PRODUCT_GROUPS.find((g) => g.id === id);
}

export function getTaxonomyForSlug(slug?: string): SlugTaxonomyEntry | undefined {
  if (!slug) return undefined;
  return SLUG_TAXONOMY[slug];
}

export function getTagsForSlug(slug?: string): string[] {
  return (slug && SLUG_TAXONOMY[slug]?.tags) || [];
}
