export type CategoryKind = "account" | "song" | "album" | "mv" | "artist";

export interface AwardCategory {
  id: string;
  num: string;
  title: string;
  description: string;
  iconName: string;
  kind: CategoryKind;
}

export const NOIR_STAN_CATEGORIES: AwardCategory[] = [
  {
    id: "best-fanbase",
    num: "01",
    title: "Best Fanbase Account",
    description: "Honoring the most dedicated, community-unifying, and impactful fanbase accounts across all stantwt fandoms.",
    iconName: "Users",
    kind: "account",
  },
  {
    id: "best-update",
    num: "02",
    title: "Best Update Account",
    description: "The fastest, cleanest, and most reliable timeline update accounts breaking real-time news.",
    iconName: "Bell",
    kind: "account",
  },
  {
    id: "best-voting-streaming",
    num: "03",
    title: "Best Voting & Streaming Account",
    description: "Strategic coordinators powering stream drives, digital voting tutorials, and timeline mobilization.",
    iconName: "TrendingUp",
    kind: "account",
  },
  {
    id: "best-charts",
    num: "04",
    title: "Best Charts Account",
    description: "Accurate, beautiful data trackers archiving streaming records, Billboard stats, and chart achievements.",
    iconName: "BarChart3",
    kind: "account",
  },
  {
    id: "best-graphics-designer",
    num: "05",
    title: "Best Graphics Designer",
    description: "Visual maestros designing stunning banners, comeback layouts, headers, and creative assets.",
    iconName: "Palette",
    kind: "account",
  },
  {
    id: "best-video-editor",
    num: "06",
    title: "Best Video Editor",
    description: "Cinephiles and montage virtuosos crafting breathtaking timeline edits, fancams, and cinematic reels.",
    iconName: "Film",
    kind: "account",
  },
  {
    id: "funniest-stan",
    num: "07",
    title: "Funniest Stan Account",
    description: "The timeline legends whose viral quotes, humor, reaction clips, and unhinged memes fuel stantwt laughter.",
    iconName: "Laugh",
    kind: "account",
  },
  {
    id: "best-new-account",
    num: "08",
    title: "Best New Account",
    description: "Breakout timeline voices established within the past year who rapidly redefined stan discourse.",
    iconName: "Sparkles",
    kind: "account",
  },
  {
    id: "most-iconic-account",
    num: "09",
    title: "Most Iconic Account",
    description: "Pillars of stan culture whose historical tweets, viral moments, and longevity shaped Twitter folklore.",
    iconName: "Crown",
    kind: "account",
  },
  {
    id: "peoples-choice",
    num: "10",
    title: "People's Choice Award",
    description: "The ultimate fan-voted supreme accolade honoring Stan Twitter's undisputed MVP.",
    iconName: "Flame",
    kind: "account",
  },
  {
    id: "best-blink-blackpink-fan-account",
    num: "11",
    title: "Best BLINK (BLACKPINK FAN) Account",
    description: "Honoring standout BLINK fanbase and stan accounts on the timeline.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "best-khia-account",
    num: "12",
    title: "BEST KHIA ACCOUNT",
    description: "A FLOP",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "best-bts-ender-account",
    num: "13",
    title: "Best BTS Ender Account",
    description: "BEST BTS ENDER",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "best-female-k-pop-group",
    num: "14",
    title: "Best Female K-pop group",
    description: "Celebrating the top female K-pop group of the year.",
    iconName: "Mic",
    kind: "artist",
  },
  {
    id: "best-stay-stray-kids-fan-acc",
    num: "15",
    title: "Best STAY (Stray Kids Fan) Acc",
    description: "Honoring standout STAY fanbase and stan accounts on the timeline.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "flop-of-the-year",
    num: "16",
    title: "Flop of the Year",
    description: "The most infamous timeline flop moment or account of the year.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "best-monstiez-babymonster-fan-acc",
    num: "17",
    title: "Best Monstiez (BABYMONSTER Fan) Acc",
    description: "Honoring standout Monstiez fanbase and stan accounts on the timeline.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "album-of-the-year",
    num: "18",
    title: "Album of the Year",
    description: "The defining full album era of the year.",
    iconName: "Disc3",
    kind: "album",
  },
  {
    id: "best-once-twice-fan-acc",
    num: "19",
    title: "Best ONCE (Twice Fan) Acc",
    description: "Honoring standout ONCE fanbase and stan accounts on the timeline.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "best-my-spa-fan-acc",
    num: "20",
    title: "Best MY (æspa fan) Acc",
    description: "Honoring standout MY fanbase and stan accounts on the timeline.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "best-midzy-itzy-fan-acc",
    num: "21",
    title: "Best MIDZY(Itzy Fan) Acc",
    description: "Honoring standout MIDZY fanbase and stan accounts on the timeline.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "song-of-the-year",
    num: "22",
    title: "Song of the Year",
    description: "The biggest, most replayed hit song of the year.",
    iconName: "Music",
    kind: "song",
  },
  {
    id: "best-bunnie-newjeans-fan-acc",
    num: "23",
    title: "Best BUNNIE (Newjeans fan) Acc",
    description: "Honoring standout BUNNIE fanbase and stan accounts on the timeline.",
    iconName: "Trophy",
    kind: "account",
  },
  {
    id: "music-video-of-the-year",
    num: "24",
    title: "Music Video of the Year",
    description: "The most iconic choreography, styling, and visual storytelling of 2027.",
    iconName: "Video",
    kind: "mv",
  },
  {
    id: "artist-of-the-year",
    num: "25",
    title: "Artist of the Year",
    description: "The biggest pop star who dominated charts, tours, and culture all year.",
    iconName: "Mic",
    kind: "artist",
  },
  {
    id: "record-of-the-year",
    num: "26",
    title: "Record of the Year",
    description: "Pure production, vocal performance, and pop perfection.",
    iconName: "Disc3",
    kind: "song",
  },
  {
    id: "tiktok-viral-song",
    num: "27",
    title: "TikTok & X Viral Song",
    description: "The pop sound and clip that took over every feed and fancam.",
    iconName: "Flame",
    kind: "song",
  },
  {
    id: "best-collaboration",
    num: "28",
    title: "Best Collaboration",
    description: "The dream duo or feature track that broke the internet.",
    iconName: "Sparkles",
    kind: "song",
  },
];

export function getFormConfig(kind: CategoryKind) {
  switch (kind) {
    case "song":
      return {
        badge: "SONG NOMINATION",
        firstLabel: "2. Song Title",
        firstPlaceholder: "e.g. Met My Match / Melatonin / SaWaDiKa",
        secondLabel: "3. Artist Name",
        secondPlaceholder: "e.g. Say Now / Tinashe / LISA",
        photoLabel: "4. Single Cover Art",
        submitText: "SUBMIT SONG TO BALLOT",
        showAt: false,
      };
    case "album":
      return {
        badge: "ALBUM NOMINATION",
        firstLabel: "2. Album Title",
        firstPlaceholder: "e.g. Ruby / Alter Ego / Popstar",
        secondLabel: "3. Artist / Group Name",
        secondPlaceholder: "e.g. JENNIE / LISA / Tinashe",
        photoLabel: "4. Album Cover Art",
        submitText: "SUBMIT ALBUM TO BALLOT",
        showAt: false,
      };
    case "mv":
      return {
        badge: "MUSIC VIDEO NOMINATION",
        firstLabel: "2. Music Video Title",
        firstPlaceholder: "e.g. Right Back! / SaWaDiKa (Official Video)",
        secondLabel: "3. Artist / Director",
        secondPlaceholder: "e.g. KARLEE GIRL / LISA",
        photoLabel: "4. MV Thumbnail / Still",
        submitText: "SUBMIT MUSIC VIDEO TO BALLOT",
        showAt: false,
      };
    case "artist":
      return {
        badge: "ARTIST / GROUP NOMINATION",
        firstLabel: "2. Artist or Group Name",
        firstPlaceholder: "e.g. BLACKPINK / aespa / Sabrina Carpenter",
        secondLabel: "3. Official @ Handle or Era",
        secondPlaceholder: "e.g. @BLACKPINK / 2027 World Tour",
        photoLabel: "4. Artist / Group Photo",
        submitText: "SUBMIT ARTIST TO BALLOT",
        showAt: false,
      };
    default:
      return {
        badge: "STAN ACCOUNT NOMINATION",
        firstLabel: "2. X (Twitter) Username",
        firstPlaceholder: "e.g. chartdata",
        secondLabel: "3. Nominee Display Name",
        secondPlaceholder: "e.g. Pop Base",
        photoLabel: "4. Profile Photo",
        submitText: "SUBMIT NOMINEE TO BALLOT",
        showAt: true,
      };
  }
}
