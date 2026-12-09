export type FactCategory = 'china' | 'chongqing' | 'shared';

export interface TripFact {
  id: string;
  title: string;
  body: string;
  category: FactCategory;
  authorName: string;
  authorId?: string;
  isUserAdded?: boolean;
  isLocalOnly?: boolean;
  createdAtMs?: number;
}

export type ActivityCategory = 'ville' | 'nature' | 'gastronomie' | 'insolite';
export type ActivityStatus = 'must_do' | 'planned' | 'done';

export interface TripActivity {
  key: string;
  title: string;
  subtitle: string;
  category: ActivityCategory;
  district: string;
  duration: string;
  bestMoment: string;
  description: string;
  insiderTip: string;
  image?: string;
  imageAlt?: string;
  accentMetric?: string;
}

export interface RegionalScene {
  id: 'hero' | 'countdown' | 'facts' | 'activities';
  label: string;
  location: string;
  image: string;
  alt: string;
}

export interface MandarinPhrase {
  id: string;
  hanzi: string;
  pinyin: string;
  rebus: string;
  meaning: string;
  context: string;
  level: 'HSK 2' | 'HSK 3';
  note: string;
}

// March 14, 2027 at 11:35 AM Paris time (CET, UTC+1 before late-March DST)
export const DEPARTURE_ISO = '2027-03-14T11:35:00+01:00';
export const TRIP_ID = 'chongqing-2027';

export const MANDARIN_PHRASES: MandarinPhrase[] = [
  {
    id: 'hot-tea',
    hanzi: '请给我一杯热茶。',
    pinyin: 'Qǐng gěi wǒ yī bēi rè chá.',
    rebus: '🙏 · 🤲 · 1️⃣ · 🥤 · 🔥 · 🍵',
    meaning: 'Please give me a cup of hot tea.',
    context: 'Teahouse & Café',
    level: 'HSK 2',
    note: '“Bēi” (杯) is the measure word for cups and glasses; “rè” (热) means hot.',
  },
  {
    id: 'mild-spicy',
    hanzi: '我想要微辣，不要太辣。',
    pinyin: 'Wǒ xiǎng yào wēi là, bù yào tài là.',
    rebus: '🙋 · 💭 · 🤏 · 🌶️ · 🚫 · 🔥',
    meaning: 'I would like it mildly spicy, not too spicy.',
    context: 'Chongqing Hotpot',
    level: 'HSK 3',
    note: 'Essential survival phrase in Chongqing — “wēi là” (微辣) asks for gentle heat.',
  },
  {
    id: 'restroom',
    hanzi: '请问，洗手间在哪里？',
    pinyin: 'Qǐng wèn, xǐshǒujiān zài nǎlǐ?',
    rebus: '🙏 · ❓ · 🧼 · ✋ · 🚪 · 📍',
    meaning: 'Excuse me, where is the restroom?',
    context: 'Out & About',
    level: 'HSK 2',
    note: 'Literally “wash-hand room” (洗手间); polite and understood everywhere.',
  },
  {
    id: 'window-table',
    hanzi: '我们两个人，有靠窗的座位吗？',
    pinyin: 'Wǒmen liǎng gè rén, yǒu kào chuāng de zuòwèi ma?',
    rebus: '👫 · 2️⃣ · 🪟 · 🪑 · ❓',
    meaning: 'There are two of us — do you have a seat by the window?',
    context: 'Restaurants',
    level: 'HSK 3',
    note: '“Kào chuāng” (靠窗) means next to the window — great for river-view dining.',
  },
  {
    id: 'take-photo',
    hanzi: '麻烦帮我们拍一张照片，好吗？',
    pinyin: 'Máfan bāng wǒmen pāi yī zhāng zhàopiàn, hǎo ma?',
    rebus: '🙏 · 🤝 · 👫 · 📸 · 1️⃣ · 🖼️',
    meaning: 'Could you please help take a photo of us?',
    context: 'Together',
    level: 'HSK 3',
    note: 'Starting with “máfan” (麻烦, sorry to trouble you) makes any request sound warm and polite.',
  },
  {
    id: 'bargain',
    hanzi: '这个多少钱？可以便宜一点吗？',
    pinyin: 'Zhège duōshao qián? Kěyǐ piányi yīdiǎn ma?',
    rebus: '👉 · 💰 · ❓ · ⬇️ · 💵',
    meaning: 'How much is this? Could it be a little cheaper?',
    context: 'Local Markets',
    level: 'HSK 2',
    note: 'Pointing with “zhège” (这个, this one) plus “piányi yīdiǎn” works smoothly at small stalls.',
  },
  {
    id: 'directions',
    hanzi: '去解放碑怎么走？',
    pinyin: 'Qù Jiěfàngbēi zěnme zǒu?',
    rebus: '🚶 · ➡️ · 🏙️ · 🧭 · ❓',
    meaning: 'How do we get to Jiefangbei?',
    context: 'Getting Around',
    level: 'HSK 2',
    note: 'Swap in any landmark name before “zěnme zǒu?” (怎么走, how to walk/go there).',
  },
  {
    id: 'speak-slower',
    hanzi: '我听不懂，可以说慢一点吗？',
    pinyin: 'Wǒ tīng bù dǒng, kěyǐ shuō màn yīdiǎn ma?',
    rebus: '👂 · ❌ · 🧠 · 🗣️ · 🐢 · ❓',
    meaning: 'I don’t understand — could you speak a little slower?',
    context: 'Conversation',
    level: 'HSK 3',
    note: '“Tīng bù dǒng” (听不懂) specifically means “I hear it, but cannot catch the meaning.”',
  },
  {
    id: 'liziba-stop',
    hanzi: '下一站是李子坝吗？',
    pinyin: 'Xià yī zhàn shì Lǐzǐbà ma?',
    rebus: '⏭️ · 🚇 · 🏢 · ❓',
    meaning: 'Is the next stop Liziba?',
    context: 'Monorail Transit',
    level: 'HSK 2',
    note: '“Xià yī zhàn” (下一站) means “next station” — handy on Chongqing’s Line 2 monorail.',
  },
  {
    id: 'bill-alipay',
    hanzi: '买单！可以用支付宝吗？',
    pinyin: 'Mǎidān! Kěyǐ yòng Zhīfùbǎo ma?',
    rebus: '🧾 · 💳 · 📱 · ✅ · ❓',
    meaning: 'Check, please! Can we pay with Alipay?',
    context: 'Paying the Bill',
    level: 'HSK 2',
    note: '“Mǎidān” (买单) calls for the check; “Zhīfùbǎo” is Alipay.',
  },
  {
    id: 'nice-walk',
    hanzi: '今天天气真好，我们去散步吧。',
    pinyin: 'Jīntiān tiānqì zhēn hǎo, wǒmen qù sànbù ba.',
    rebus: '📅 · ☀️ · 👍 · 👫 · 🚶‍♂️ · 🌿',
    meaning: 'The weather is really nice today — let’s go for a walk.',
    context: 'Daily Life',
    level: 'HSK 2',
    note: 'Ending with “ba” (吧) turns a statement into a gentle, friendly suggestion.',
  },
  {
    id: 'cheers',
    hanzi: '干杯！祝我们旅途愉快！',
    pinyin: 'Gānbēi! Zhù wǒmen lǚtú yúkuài!',
    rebus: '🍻 · ✨ · 👫 · ✈️ · 😊',
    meaning: 'Cheers! Wishing us a wonderful journey!',
    context: 'Celebration',
    level: 'HSK 3',
    note: '“Gānbēi” literally means “dry cup” — save this for our first night in Chongqing.',
  },
];

export const REGIONAL_SCENES: RegionalScene[] = [
  {
    id: 'hero',
    label: 'Hongyadong & Qiansimen Bridge',
    location: 'Yuzhong District · Jialing River Confluence',
    image: '/src/assets/images/hero_chongqing_hongyadong_1796849327734.jpg',
    alt: 'Illuminated Hongyadong stilted wooden pavilions at twilight above the Jialing River in Chongqing',
  },
  {
    id: 'countdown',
    label: 'Yangtze River Cableway',
    location: 'Yangtze River · Yuzhong ↔ Nan’an',
    image: '/src/assets/images/bg_yangtze_cableway_1796849328301.jpg',
    alt: 'Red Yangtze River Cableway cabin crossing misty skyscrapers and riverbanks in Chongqing',
  },
  {
    id: 'facts',
    label: 'Liziba Monorail',
    location: 'Line 2 · Yuzhong Hillside',
    image: '/src/assets/images/bg_liziba_monorail_1796849329381.jpg',
    alt: 'Elevated monorail train gliding straight through a residential hillside building in Liziba',
  },
  {
    id: 'activities',
    label: 'Wulong Three Natural Bridges',
    location: 'Wulong Karst UNESCO Geopark · Chongqing Municipality',
    image: '/src/assets/images/bg_wulong_karst_1796849329140.jpg',
    alt: 'Towering natural limestone arches and emerald cliffs wrapped in morning mist at Wulong Karst',
  },
];

export const ACTIVITY_COVER_PRESETS: Array<{ label: string; image: string }> = [
  { label: 'Typographic card (no photo)', image: '' },
  {
    label: 'Hongyadong at night',
    image: '/src/assets/images/hero_chongqing_hongyadong_1796849327734.jpg',
  },
  {
    label: 'Chongqing Hotpot',
    image: '/src/assets/images/activity_hotpot_chongqing_1796849328954.jpg',
  },
  {
    label: 'Wulong Karst Canyon',
    image: '/src/assets/images/bg_wulong_karst_1796849329140.jpg',
  },
  {
    label: 'Yangtze River Cableway',
    image: '/src/assets/images/bg_yangtze_cableway_1796849328301.jpg',
  },
  {
    label: 'Liziba Monorail',
    image: '/src/assets/images/bg_liziba_monorail_1796849329381.jpg',
  },
  {
    label: 'Dazu Rock Carvings',
    image: '/src/assets/images/activity_dazu_rock_carvings_1796849330339.jpg',
  },
];

export const CURATED_FACTS: TripFact[] = [
  // China in general
  {
    id: 'china-timezone',
    title: 'One single time zone for the entire country',
    body: 'Although China spans roughly five geographical time zones from east to west, the whole country officially runs on Beijing Time (UTC+8). In Chongqing, the sun rises and sets noticeably later than in Shanghai.',
    category: 'china',
    authorName: 'Travel Journal',
  },
  {
    id: 'china-highspeed-rail',
    title: 'The world’s largest high-speed rail network',
    body: 'China operates over 45,000 kilometers of high-speed rail lines. From Chongqing, you can reach Chengdu in roughly 60 to 90 minutes cruising above 300 km/h.',
    category: 'china',
    authorName: 'Travel Journal',
  },
  {
    id: 'china-cashless',
    title: 'Almost everything is paid via QR code',
    body: 'Even tiny street-food stalls and corner teahouses use Alipay and WeChat Pay. International travelers can now link Visa or Mastercard directly inside both apps.',
    category: 'china',
    authorName: 'Travel Journal',
  },
  {
    id: 'china-tea',
    title: 'A centuries-old outdoor teahouse culture',
    body: 'Across southwest China, settling into a riverside or courtyard teahouse for hours over jasmine or green tea is an everyday ritual — no rush, just conversation and refills.',
    category: 'china',
    authorName: 'Travel Journal',
  },
  {
    id: 'china-spring',
    title: 'Mid-March brings soft spring weather',
    body: 'In mid-March around Chongqing and the Sichuan basin, daytime temperatures typically range from 12 °C to 20 °C, with misty river mornings and early cherry blossoms.',
    category: 'china',
    authorName: 'Travel Journal',
  },
  {
    id: 'china-numerals',
    title: 'The hidden meaning behind lucky numbers',
    body: 'In Mandarin, certain numbers sound like auspicious words: 8 (bā) echoes prosperity, and 6 (liù) suggests smoothness. By contrast, floor 4 is frequently skipped in elevators.',
    category: 'china',
    authorName: 'Travel Journal',
  },

  // Chongqing specifically
  {
    id: 'cq-3d-city',
    title: 'A 3D city where the 22nd floor opens onto a street',
    body: 'Built across steep mountain ridges where the Yangtze and Jialing rivers meet, Chongqing’s vertical terrain means a ground-level plaza can actually sit on top of a 20-story building below.',
    category: 'chongqing',
    authorName: 'Travel Journal',
  },
  {
    id: 'cq-liziba-train',
    title: 'A monorail that runs straight through an apartment block',
    body: 'At Liziba Station, Line 2 trains glide directly through floors 6 to 8 of a 19-story residential building, engineered with noise-dampening supports so residents barely hear it pass.',
    category: 'chongqing',
    authorName: 'Travel Journal',
  },
  {
    id: 'cq-hotpot-capital',
    title: 'The spicy Mala hotpot capital of the world',
    body: 'Chongqing is home to more than 30,000 hotpot restaurants. Its signature broth pairs dried red chilies with numbing Sichuan peppercorns (“má là”) simmering in tallow oil.',
    category: 'chongqing',
    authorName: 'Travel Journal',
  },
  {
    id: 'cq-fog-city',
    title: 'Known across China as the “City of Fog”',
    body: 'Surrounded by mountains and two major rivers, Chongqing sees over 100 foggy days each year, wrapping its suspension bridges and skyscrapers in cinematic mist.',
    category: 'chongqing',
    authorName: 'Travel Journal',
  },
  {
    id: 'cq-size',
    title: 'A municipality roughly the size of Austria',
    body: 'Chongqing’s administrative municipality spans over 82,400 km² and more than 32 million residents — explaining why it holds both a neon megacity core and wild karst canyons.',
    category: 'chongqing',
    authorName: 'Travel Journal',
  },
  {
    id: 'cq-deepest-metro',
    title: 'China’s deepest underground metro station',
    body: 'Hongyancun Station plunges 116 meters underground — roughly the height of a 40-story skyscraper — connected to the street by a dramatic cascade of long escalators.',
    category: 'chongqing',
    authorName: 'Travel Journal',
  },
];

export const CURATED_ACTIVITIES: TripActivity[] = [
  {
    key: 'hotpot-ruelle',
    title: 'Eat authentic alleyway Chongqing Hotpot',
    subtitle: 'Nine-grid brass pot and lively local courtyard vibes',
    category: 'gastronomie',
    district: 'Yuzhong District',
    duration: '2h – 3h',
    bestMoment: 'Evening',
    description:
      'Gather around a bubbling pot infused with Sichuan peppercorns and dried red chilies, dipping fresh meats and greens into cool sesame-garlic oil bowls to tame the heat.',
    insiderTip:
      'Ask for a half-spicy, half-clear “Yuanyang” broth on night one so we can ease into the spice level comfortably.',
    image: '/src/assets/images/activity_hotpot_chongqing_1796849328954.jpg',
    imageAlt: 'Traditional Chongqing nine-grid spicy hotpot simmering on a wooden courtyard table',
  },
  {
    key: 'wulong-karst',
    title: 'Hike Wulong Three Natural Bridges',
    subtitle: 'Monumental UNESCO limestone canyon & waterfalls',
    category: 'nature',
    district: 'Wulong (~2.5h from downtown)',
    duration: 'Full day',
    bestMoment: 'Early morning departure',
    description:
      'Descend by cliffside glass elevator into a misty emerald gorge and walk beneath three colossal natural stone arches linked by stone footpaths and waterfalls.',
    insiderTip:
      'Catch the morning train from Chongqing North to Wulong and pair it with the nearby Longshuixia Gorge.',
    image: '/src/assets/images/bg_wulong_karst_1796849329140.jpg',
    imageAlt: 'Towering natural stone bridges surrounded by misty green cliffs at Wulong Karst',
  },
  {
    key: 'yangtze-cableway',
    title: 'Ride the Yangtze River Cableway at dusk',
    subtitle: 'Aerial crossing above the river and vertical skyline',
    category: 'ville',
    district: 'Xinhua Road ↔ Shangxin Street',
    duration: '45 min (with views)',
    bestMoment: 'Just before sunset',
    description:
      'Step aboard the iconic red aerial tramway linking the Yuzhong peninsula with the southern bank of Nan’an as the city lights flicker awake through the river mist.',
    insiderTip:
      'Book a timed entry slot ahead of time or ride from the Nan’an south station back toward Yuzhong, where queues are often shorter.',
    image: '/src/assets/images/bg_yangtze_cableway_1796849328301.jpg',
    imageAlt: 'Red Yangtze River Cableway cabin gliding across the misty river at dusk',
  },
  {
    key: 'liziba-monorail',
    title: 'Watch the monorail pass through Liziba',
    subtitle: 'Line 2 gliding straight through a residential tower',
    category: 'insolite',
    district: 'Liziba Station · Line 2',
    duration: '1h',
    bestMoment: 'Late afternoon',
    description:
      'Stand on the riverside viewing deck to see green monorail trains vanish silently into the sixth floor of an apartment block, then hop on board along the Jialing River.',
    insiderTip:
      'Head up the hillside afterward to Eling Park and Testbed 2 for sweeping 360-degree views of both rivers.',
    image: '/src/assets/images/bg_liziba_monorail_1796849329381.jpg',
    imageAlt: 'Chongqing Line 2 monorail emerging from a riverside residential building at Liziba',
  },
  {
    key: 'dazu-carvings',
    title: 'Explore the Dazu Rock Carvings',
    subtitle: 'UNESCO Song-dynasty cliffside sculptures',
    category: 'nature',
    district: 'Dazu District (~1.5h away)',
    duration: 'Half or full day',
    bestMoment: 'Quiet morning',
    description:
      'Wander past more than 50,000 ancient stone figures and intricate reliefs carved directly into mossy bamboo-shaded cliffs between the 9th and 13th centuries.',
    insiderTip:
      'Prioritize the Baodingshan grottoes to see the monumental 31-meter reclining Buddha in person.',
    image: '/src/assets/images/activity_dazu_rock_carvings_1796849330339.jpg',
    imageAlt: 'Ancient stone Buddhist reliefs carved into cliff walls framed by bamboo at Dazu',
  },
  {
    key: 'hongyadong-nuit',
    title: 'Night walk at Hongyadong & Raffles City',
    subtitle: 'Lantern-lit stilted pavilions & Qiansimen Bridge',
    category: 'ville',
    district: 'Yuzhong Peninsula',
    duration: '2h',
    bestMoment: '7:30 PM – 10:00 PM',
    description:
      'Cross Qiansimen Bridge on foot for the best wide-angle view of Hongyadong’s eleven glowing timber tiers, then stroll to the Chaotianmen confluence tip.',
    insiderTip:
      'The lantern facade lights up around 7:00 PM and turns off near 11:00 PM — arrive just before twilight to watch the skyline shift.',
    image: '/src/assets/images/hero_chongqing_hongyadong_1796849327734.jpg',
    imageAlt: 'Hongyadong timber pavilions glowing with warm lanterns at night in Chongqing',
  },
  {
    key: 'ciqikou-village',
    title: 'Wander through Ciqikou Old Town',
    subtitle: 'Cobblestone lanes, teahouses & Chongqing Xiaomian',
    category: 'gastronomie',
    district: 'Shapingba District',
    duration: '2h 30m',
    bestMoment: 'Weekday morning',
    description:
      'An ancient porcelain river port along the Jialing where quiet side alleys hide traditional tiled courtyards, street snacks, and unhurried tea rooms.',
    insiderTip:
      'Step off the main tourist lane onto the steeper upper backstreets to find calm rooftop cafés and local craftsmen.',
    accentMetric: '998 AD',
  },
  {
    key: 'huangguan-escalator',
    title: 'Ride the Huangguan Crown Escalator',
    subtitle: '112 meters of steep vertical transit underground',
    category: 'insolite',
    district: 'Lianglukou · Lines 1 & 3',
    duration: '30 min',
    bestMoment: 'Part of a daily transit hop',
    description:
      'One of Asia’s longest single-slope escalators: in Chongqing, massive subterranean escalators are ordinary public transit linking upper ridges to river valleys.',
    insiderTip:
      'Pair it with nearby Kuixinglou Square, where you step off an elevator onto a street-level plaza on the 22nd floor.',
    accentMetric: '112 m · 30°',
  },
];
