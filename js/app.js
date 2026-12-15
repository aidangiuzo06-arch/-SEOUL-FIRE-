/* ==========================================================================
   SEOUL FIRE 불맛 — Pure Vanilla JavaScript Single Page Application
   Zero TypeScript, Zero Frameworks, GitHub Pages Static Ready
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_TRAY_KEY = 'seoul_fire_tasting_tray_v1';
  var STORAGE_BOOKING_KEY = 'seoul_fire_saved_booking_v1';
  var STORAGE_COUPON_KEY = 'seoul_fire_lucky_coupon_v1';

  /** @type {Record<string, {temp: string, gauge: number, smoke: string, heading: string, desc: string, specs: Array<{label: string, value: string}>}>} */
  var CRAFT_STAGES = {
    ignite: {
      temp: '680°C',
      gauge: 94,
      smoke: '清冽橡木果香 · 低煙純淨',
      heading: '青岡櫟白炭點火：均勻穿透厚切肌理',
      desc: '使用江原道傳統窯燒青岡櫟白炭，無雜味且具極高遠紅外線輻射率。在開烤前先將特製鑄鐵網預熱至 260°C，確保肉品下網瞬間即能聽見清脆滋響，避免黏網與水分流失。',
      specs: [
        { label: '烤網材質', value: '3mm 實心不鏽鋼 / 鑄鐵雙網替換' },
        { label: '建議切厚', value: '2.2 cm – 2.8 cm 厚切' },
        { label: '佐料搭配', value: '新安天日海鹽 · 炭烤蒜仁' }
      ]
    },
    sear: {
      temp: '420°C',
      gauge: 72,
      smoke: '高溫梅納焦香 · 불맛靈魂層',
      heading: '直火梅納炙燒：三秒回附油脂炭煙',
      desc: '當大理石油花在高溫下滲出並滴落紅炭，瞬間氣化升騰的木質芳香分子會包覆肉表，形成酥脆微焦的琥珀色外殼。這正是首爾燒肉靈魂「불맛（火味）」最迷人的核心。',
      specs: [
        { label: '翻面節奏', value: '單面 40 秒鎖汁翻烤' },
        { label: '中心熟度', value: '54°C 五分熟最佳嫩度' },
        { label: '佐酒推薦', value: '冰鎮覆盆子酒 / 生馬格利' }
      ]
    },
    rest: {
      temp: '180°C',
      gauge: 38,
      smoke: '柔緩餘溫 · 肉汁重分配',
      heading: '炭緣低溫醒肉：保留切面飽滿粉嫩',
      desc: '離火移至烤爐外圈 180°C 餘燼區靜置 90 秒，讓受熱緊縮的肌纖維舒張並將肉汁均勻回吸。最後以主廚斜刀分切，入口外微脆、內裡溫潤化口。',
      specs: [
        { label: '靜置時間', value: '90 秒至 120 秒' },
        { label: '推薦包葉', value: '新鮮紫蘇葉 · 醃漬山蒜苗' },
        { label: '風味收尾', value: '微量山葵泥平衡豐厚油脂' }
      ]
    }
  };

  var DONENESS_PROFILES = {
    rare: {
      nameZh: '三分熟（極致鮮嫩）',
      nameKr: '레어',
      seconds: '80 秒',
      coreTemp: '50°C',
      juiciness: 98,
      char: 54,
      advice: '表層經高溫瞬間鎖汁，中心呈深寶石紅並保留豐沛生鮮肉汁。推薦第一口直接單吃原味，第二口佐微粒海鹽感受韓牛最純淨的甜度。'
    },
    medium: {
      nameZh: '五分熟（主廚首推）',
      nameKr: '미디엄',
      seconds: '110 秒',
      coreTemp: '56°C',
      juiciness: 92,
      char: 78,
      advice: '中心呈玫瑰粉嫩並帶有微彈口感，油花剛巧融化於肌理。第一口單沾新安天日海鹽，第二口搭配炭烤整顆大蒜與微辣山葵泥最能襯托乳脂香氣。'
    },
    'medium-well': {
      nameZh: '七分熟（濃厚焦香）',
      nameKr: '미디엄 웰',
      seconds: '145 秒',
      coreTemp: '63°C',
      juiciness: 74,
      char: 90,
      advice: '油脂完全逼出並與炭煙深度融合，咬感緊實富有嚼勁。最適合搭配鮮脆紫蘇葉、陳年泡菜或蘸取煮沸的濟州鹹鮮鯷魚醬平衡風味。'
    },
    well: {
      nameZh: '焦脆全熟（傳統脆殼）',
      nameKr: '웰던',
      seconds: '180 秒',
      coreTemp: '71°C',
      juiciness: 52,
      char: 98,
      advice: '雙面形成明顯琥珀焦糖脆殼與濃郁炭火氣息，適合喜愛乾香口感的賓客。推薦佐以甜鹹特製烤肉沾醬與青陽辣椒蒜片一同包食。'
    }
  };

  var SLOT_AVAILABILITY = {
    '17:30': '早鳥時段 17:30 尚餘充裕席位 · 適合從容品飲佐餐酒',
    '18:30': '晚間 18:30 黃金時段席次熱烈預約中 · 建議提前預選主廚推薦肉品',
    '19:30': '晚間 19:30 主餐尖峰時段 · 觀火吧檯區僅餘最後 2 席',
    '20:30': '晚間 20:30 舒適夜宴時段 · 適合多人聚會或私廚包廂',
    '21:30': '深夜 21:30 炭火微醺時段 · 限量熟成肉品供應至 22:15'
  };

  var MENU_ITEMS = [
    {
      id: 'hanwoo-ribeye',
      category: 'grill',
      categoryLabel: '炭火燒肉',
      title: '1++ 熟成韓牛肋眼',
      hangul: '꽃등심',
      spice: 0,
      spiceLabel: '原味炭香',
      weight: '280g · 熟成 28 日',
      price: 1680,
      image: './images/menu/hanwoo-ribeye.jpg',
      alt: '炭烤厚切 1++ 熟成韓牛肋眼，搭配天日海鹽與焦香烤蒜仁',
      shortDesc: '大理石紋脂香濃郁，經 28 日濕式熟成後以白炭高溫鎖汁，佐新安海鹽品嘗原始甘甜。',
      detailDesc: '嚴選韓國最高等級 1++ 肋眼上蓋與核心部位，厚切 2.5 公分確保直火炙燒後依然保有豐沛肉汁。專人桌邊以兩段火候代烤至五分熟，搭配微焦整顆大蒜與天然粗海鹽享用。',
      pairing: '慶州法酒 / 單寧圓潤的黑皮諾紅酒',
      technique: '680°C 白炭快炙雙面後移至餘燼靜置 90 秒'
    },
    {
      id: 'fire-bulgogi',
      category: 'wok',
      categoryLabel: '直火熱炒',
      title: '炭火直烤辣醬豬肉',
      hangul: '직화 제육불고기',
      spice: 2,
      spiceLabel: '辛香勁辣',
      weight: '320g · 秘製淳昌辣醬',
      price: 620,
      image: './images/menu/fire-bulgogi.jpg',
      alt: '炭火直烤辣醬豬肉盛於黑陶盤，表面帶有焦香炙痕並灑上白芝麻與蔥絲',
      shortDesc: '以傳統麥芽糖與陳年淳昌辣椒醬醃製 12 小時，置於鏤空鐵網直接接觸炭焰激發焦香。',
      detailDesc: '拒絕平底鍋悶炒，主廚將醃漬入味的國產黑毛豬梅花薄片夾入雙面鐵網，直接在明火炭床上快速甩烤，讓醬汁焦糖化並吸附濃厚木炭煙燻氣息，上桌撒滿脆口青蔥絲與現烘白芝麻。',
      pairing: '冰鎮 Cass 生啤酒 / 氣泡柚子燒酒',
      technique: '雙面炭網直火甩烤 70 秒焦糖化'
    },
    {
      id: 'aged-kimchi-stew',
      category: 'stew',
      categoryLabel: '鍋物與小菜',
      title: '陳年泡菜豚肉陶鍋',
      hangul: '묵은지 김치찌개',
      spice: 1,
      spiceLabel: '微辣醬燒',
      weight: '雙人份 · 附紫米釜飯',
      price: 540,
      image: './images/menu/aged-kimchi-stew.jpg',
      alt: '冒著熱氣的黑陶鍋陳年泡菜燉豬五花與板豆腐，搭配紫米飯與小菜',
      shortDesc: '窖藏兩年的天然發酵酸白菜泡菜，與帶皮黑豚五花、手作板豆腐慢火滾煮至湯頭醇厚。',
      detailDesc: '使用大骨與昆布高湯為底，加入自家熟成 24 個月的整顆陳年泡菜與厚切豚五花肉塊。上桌時黑陶鍋（뚝배기）仍持續滾沸，酸香開胃且能中和燒肉油脂，隨鍋附上現煮雜糧紫米飯。',
      pairing: '原味生馬格利米酒',
      technique: '高溫黑陶鍋蓄熱慢燉 40 分鐘'
    },
    {
      id: 'seoul-banchan-spread',
      category: 'stew',
      categoryLabel: '鍋物與小菜',
      title: '首爾御膳八品小菜與雲朵蒸蛋',
      hangul: '한상 반찬 & 계란찜',
      spice: 0,
      spiceLabel: '原味炭香',
      weight: '8 品入 · 每日手作',
      price: 420,
      image: './images/menu/seoul-banchan-spread.jpg',
      alt: '青瓷與黑陶碟盛裝的韓式八品小菜：白菜泡菜、醬漬紫蘇葉、蘿蔔片、燉蓮藕與蓬鬆蒸蛋',
      shortDesc: '醬油紫蘇葉、蜜汁燉蓮藕、柚香漬蘿蔔與高湯蓬鬆陶鍋蒸蛋，襯托炭燒料理的多層次節奏。',
      detailDesc: '每一道小菜皆遵循傳統季節醃漬法每日現拌，包含三週熟成的脆口白菜泡菜、麻油醬香紫蘇葉、爽脆甘甜白蘿蔔片以及淋上焦化芝麻油的現炊雲朵蒸蛋，點購任兩道燒肉即享小菜免費續加乙次。',
      pairing: '冷泡烘培大麥茶',
      technique: '青瓷低溫醃漬與陶鍋瞬蒸技法'
    },
    {
      id: 'charcoal-moksal',
      category: 'grill',
      categoryLabel: '炭火燒肉',
      title: '備長炭厚切豬梅花',
      hangul: '숯불 숙성 목살',
      spice: 0,
      spiceLabel: '原味炭香',
      weight: '300g · 3cm 極厚切',
      price: 580,
      image: null,
      graphicCode: 'CUT 05 · PORK SHOULDER',
      graphicNote: '30mm 厚切黃金油瘦比 · 專屬鯷魚辣醬佐食',
      svgIcon: 'cut',
      shortDesc: '精修台灣究好豬肩胛梅花心，3 公分厚切保留彈牙咬感，搭配煮沸濟州鯷魚醬沾食。',
      detailDesc: '梅花心部位油脂分布均勻而不膩口，經 7 日乾式風乾後表層水分微收，在鑄鐵網上高溫煎烤出金黃脆殼，內部仍如舒肥般柔嫩多汁。建議沾取加熱後的濟州島鹹鮮鯷魚醬（멜젓）提味。',
      pairing: '乾爽型傳統燒酒 / 麥香艾爾啤酒',
      technique: '高溫定型鎖汁後轉中溫細烤至中心 65°C'
    },
    {
      id: 'yuzu-makgeolli-dessert',
      category: 'stew',
      categoryLabel: '鍋物與小菜',
      title: '焦糖炙燒柚子米酒凍與烤年糕',
      hangul: '유자 막걸리 푸딩 & 인절미',
      spice: 0,
      spiceLabel: '原味炭香',
      weight: '單人收尾甜品',
      price: 260,
      image: null,
      graphicCode: 'FINALE 06 · DESSERT',
      graphicNote: '炭爐餘火炙燒黃豆粉年糕 · 全羅南道高興柚子凍',
      svgIcon: 'ember',
      shortDesc: '以餐後餘炭微烤至外酥內牽絲的韓式切年糕，佐冰涼微醺的柚子馬格利布丁收尾。',
      detailDesc: '將手作艾草與白米年糕放上餘溫炭網輕烤 25 秒，外皮微焦膨起後滾上現炒黃豆粉與黑糖蜜；旁佐無酒精還原風味的高興柚子米酒奶凍，清爽解膩。',
      pairing: '熱韓國傳統肉桂生薑茶（수정과）',
      technique: '餐末 160°C 炭爐餘溫輕烘'
    },
    {
      id: 'smoked-plum-highball',
      category: 'drinks',
      categoryLabel: '煙燻特調與傳統馬格利酒',
      title: '炭燒梅子酒',
      hangul: '숯불 매실 하이볼',
      spice: 0,
      spiceLabel: '原味炭香',
      weight: '320ml · 10% Alc.',
      price: 380,
      image: null,
      graphicCode: 'ELIXIR 07 · SMOKED PLUM',
      graphicNote: '光陽五年甕釀青梅 · 400°C 白炭直燻松木香',
      svgIcon: 'cocktail',
      shortDesc: '嚴選五年甕釀青梅原酒，上桌前以炙紅白炭直接燻香杯壁與迷迭香，酸甜果韻襯托韓牛脂香。',
      detailDesc: '以韓國全羅南道光陽青梅釀造的陳年梅實酒為基底，搭配手鑿透明方冰與細緻氣泡水，上桌時於賓客面前以 400°C 青岡櫟白炭瞬燻杯口，溫潤酸甜中帶著迷人木質煙韻。',
      pairing: '1++ 熟成韓牛肋眼 / 備長炭厚切豬梅花',
      technique: '桌邊白炭直燻醒香 · 手切大冰塊低稀釋'
    },
    {
      id: 'raw-rice-makgeolli',
      category: 'drinks',
      categoryLabel: '煙燻特調與傳統馬格利酒',
      title: '生米發酵馬格利',
      hangul: '전통 생막걸리',
      spice: 0,
      spiceLabel: '原味炭香',
      weight: '750ml 銅壺 · 6% Alc.',
      price: 480,
      image: null,
      graphicCode: 'BREW 08 · RAW MAKGEOLLI',
      graphicNote: '抱川有機生米低溫活酵 · 傳統黃銅壺冰鎮呈現',
      svgIcon: 'kettle',
      shortDesc: '未經高溫殺菌的天然活酵母生米酒，呈現細緻乳白微氣泡與米麴甘甜，以傳統黃銅壺盛裝。',
      detailDesc: '遵循韓國傳統三段釀造古法，以抱川有機粳米與天然小麥麴低溫發酵 21 日。未經濾清與高溫殺菌，保留鮮活微氣泡與如絲綢般的溫潤米香，搭佐辛辣炭烤料理尤為合拍。',
      pairing: '炭火直烤辣醬豬肉 / 陳年泡菜豚肉陶鍋',
      technique: '4°C 低溫活酵保存 · 傳統黃銅壺與陶碗分飲'
    }
  ];

  var LUCKY_PRIZES = [
    {
      code: 'SF-PORK14',
      title: '免費招待 14 日熟成豬五花一份',
      desc: '到店出示訂位備註代碼，由侍肉師現場免費加烤 14 日熟成厚切豬五花乙份。'
    },
    {
      code: 'SF-RAW750',
      title: '首爾生米瑪格利酒一壺',
      desc: '到店立即招待抱川活酵母生米發酵馬格利 750ml 黃銅壺乙組，搭餐微醺首選。'
    },
    {
      code: 'SF-A5UP',
      title: 'A5 和牛肋眼份量升級券',
      desc: '點購任一款和牛主餐即享主廚現場免費升級加量 30%，盡享炭燒豐沛油花。'
    },
    {
      code: 'SF-PLUM2',
      title: '炭燒梅子酒特調雙杯組',
      desc: '入席即贈桌邊白炭直燻青梅高球特調兩杯，果酸與松木煙韻完美醒胃。'
    }
  ];

  var SSAM_LABELS = {
    leaf: { perilla: '芝麻葉', lettuce: '水耕生菜' },
    meat: { wagyu: 'A5 和牛', pork: '厚切豬五花' },
    topping: { garlic: '炭烤蒜片', kimchi: '陳年泡菜', walnut: '核桃包肉醬' }
  };

  var SSAM_COMBINATIONS = {
    perilla_wagyu_garlic: {
      score: '9.8 / 10',
      tag: '脂香平衡 · 辛香解膩',
      desc: '芝麻葉獨特的清冽草本辛香切開 A5 和牛豐腴油花，炭烤蒜片釋放焦糖化甜味，形成層次分明卻毫不厚重的首爾經典一捲。'
    },
    perilla_wagyu_kimchi: {
      score: '9.6 / 10',
      tag: '酸韻提鮮 · 濃郁開胃',
      desc: '兩年窖藏陳年泡菜的醇厚乳酸酸香與和牛脂甜交織，芝麻葉包覆後在尾韻留下一抹俐落草木清香。'
    },
    perilla_wagyu_walnut: {
      score: '9.5 / 10',
      tag: '堅果醇厚 · 雙重溫潤',
      desc: '烘焙核桃與大醬研磨的包肉醬放大了和牛焦化外殼的堅果香氣，適合喜愛厚實醬香與濃郁口感的饕客。'
    },
    perilla_pork_garlic: {
      score: '9.7 / 10',
      tag: '脆皮彈牙 · 經典韓式',
      desc: '厚切豬五花烤至邊緣金黃微脆，搭佐炙烤鬆軟蒜片與芝麻葉辛芳，每一口都能感受油脂與葉香的立體碰撞。'
    },
    perilla_pork_kimchi: {
      score: '9.9 / 10',
      tag: '主廚最高推崇 · 完美黃金比',
      desc: '首爾燒肉餐桌的不敗真理！芝麻葉的清新、豬五花的炭脆焦脂與微酸陳年泡菜在口中達到極致和諧，連續享用三捲也不覺膩口。'
    },
    perilla_pork_walnut: {
      score: '9.6 / 10',
      tag: '鹹香回甘 · 口感層次',
      desc: '核桃碎粒為柔嫩豚五花增添酥脆嚼感，味噌醬底與芝麻葉的微辣芳香相輔相成，越嚼越有甘甜尾韻。'
    },
    lettuce_wagyu_garlic: {
      score: '9.5 / 10',
      tag: '爽脆多汁 · 純淨襯肉',
      desc: '水耕生菜水分充沛且味甘無澀感，能完整保留 A5 和牛的純淨乳脂甜味，搭配烤蒜片呈現俐落明快的奢華口感。'
    },
    lettuce_wagyu_kimchi: {
      score: '9.4 / 10',
      tag: '清爽輕盈 · 酸甜脆口',
      desc: '生菜清脆水分搭配陳年泡菜的爽酸微辣，大幅提升和牛油脂的輕盈感，是晚間聚餐最耐吃的清爽組合。'
    },
    lettuce_wagyu_walnut: {
      score: '9.7 / 10',
      tag: '高雅平衡 · 脆潤交融',
      desc: '柔和不搶味的生菜完美托起核桃包肉醬與和牛的雙重濃郁，入口既有堅果脆度又有炭火肉汁爆發感。'
    },
    lettuce_pork_garlic: {
      score: '9.4 / 10',
      tag: '清甜爽口 · 入門首選',
      desc: '甜脆生菜包入微焦厚切五花與烤蒜片，單純直接地展現白炭直火「불맛」最純粹的炭煙與肉甜。'
    },
    lettuce_pork_kimchi: {
      score: '9.6 / 10',
      tag: '雙重脆感 · 暢快開胃',
      desc: '水耕生菜與老泡菜形成雙重脆口節奏，中和五花肉豐富油脂，是搭配生米發酵馬格利的絕佳下酒組合。'
    },
    lettuce_pork_walnut: {
      score: '9.8 / 10',
      tag: '醬香包覆 · 濃淡相宜',
      desc: '核桃包肉醬賦予溫潤大醬鹹香，搭配清甜生菜與厚切炭烤五花，兼具韓國傳統家常溫度與細緻料理層次。'
    }
  };

  var ROUTE_META = {
    home: { title: 'SEOUL FIRE 불맛｜首爾直火炭燒料理' },
    craft: { title: '火候哲學｜SEOUL FIRE 불맛' },
    menu: { title: '直火菜單｜SEOUL FIRE 불맛' },
    experiences: { title: '體驗活動｜SEOUL FIRE 불맛' },
    space: { title: '空間席位｜SEOUL FIRE 불맛' },
    reserve: { title: '線上訂位｜SEOUL FIRE 불맛' }
  };

  var state = {
    route: 'home',
    category: 'all',
    spice: 'all',
    query: '',
    tray: loadJson(STORAGE_TRAY_KEY, []),
    savedBooking: loadJson(STORAGE_BOOKING_KEY, null),
    luckyCoupon: loadJson(STORAGE_COUPON_KEY, null),
    ssam: { leaf: 'perilla', meat: 'wagyu', topping: 'garlic' },
    guests: 2,
    selectedTime: '18:30'
  };

  var toastTimer = null;

  function loadJson(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) {
        return fallback;
      }
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // 忽略私密瀏覽或儲存空間限制
    }
  }

  function formatCurrency(num) {
    return 'NT$ ' + Number(num).toLocaleString('zh-TW');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, showTrayAction) {
    var toast = document.getElementById('toast');
    var toastText = document.getElementById('toast-text');
    var toastAction = document.getElementById('toast-action-btn');
    if (!toast || !toastText) {
      return;
    }
    toastText.textContent = message;
    if (toastAction) {
      toastAction.hidden = !showTrayAction;
    }
    toast.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3200);
  }

  /* ========================================================================
     SPA Hash Router
     ======================================================================== */

  function parseRouteFromHash() {
    var hash = window.location.hash || '#/home';
    var cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
    if (!cleaned || !ROUTE_META[cleaned]) {
      return 'home';
    }
    return cleaned;
  }

  function applyRoute(route, shouldScrollTop) {
    state.route = ROUTE_META[route] ? route : 'home';

    document.title = ROUTE_META[state.route].title;

    var sections = document.querySelectorAll('.spa-section');
    sections.forEach(function (sec) {
      var viewsAttr = sec.getAttribute('data-views') || '';
      var views = viewsAttr.split(/\s+/);
      var visible = views.indexOf(state.route) !== -1;
      sec.hidden = !visible;
    });

    var navLinks = document.querySelectorAll('[data-route]');
    navLinks.forEach(function (link) {
      var target = link.getAttribute('data-route');
      if (link.classList.contains('nav-link') || link.classList.contains('mobile-nav-link')) {
        link.classList.toggle('is-active', target === state.route);
      }
    });

    closeMobileMenu();
    refreshRevealVisibility();

    if (state.route === 'home' || state.route === 'craft') {
      window.requestAnimationFrame(function () {
        window.dispatchEvent(new Event('resize'));
      });
    }

    if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function navigateTo(route) {
    var targetHash = '#/' + route;
    if (window.location.hash === targetHash) {
      applyRoute(route, true);
    } else {
      window.location.hash = targetHash;
    }
  }

  function setupRouting() {
    window.addEventListener('hashchange', function () {
      applyRoute(parseRouteFromHash(), true);
    });

    document.addEventListener('click', function (evt) {
      var target = evt.target;
      if (!(target instanceof Element)) {
        return;
      }
      var routeLink = target.closest('[data-route]');
      if (!routeLink) {
        return;
      }
      var route = routeLink.getAttribute('data-route');
      if (route) {
        evt.preventDefault();
        if (routeLink.id === 'tray-to-reserve-btn') {
          closeTrayDrawer();
        }
        navigateTo(route);
      }
    });

    applyRoute(parseRouteFromHash(), false);
  }

  /* ========================================================================
     Mobile Menu
     ======================================================================== */

  function closeMobileMenu() {
    var toggle = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-nav-drawer');
    if (toggle && drawer) {
      toggle.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    }
  }

  function setupMobileMenu() {
    var toggle = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-nav-drawer');
    if (!toggle || !drawer) {
      return;
    }
    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      drawer.hidden = isOpen;
    });
  }

  /* ========================================================================
     Image Error Fallback Handling
     ======================================================================== */

  function bindImageFallbacks(root) {
    var scope = root || document;
    var imgs = scope.querySelectorAll('.image-frame img');
    imgs.forEach(function (img) {
      if (img.dataset.fallbackBound === 'true') {
        return;
      }
      img.dataset.fallbackBound = 'true';
      img.addEventListener('error', function () {
        var frame = img.closest('.image-frame');
        if (frame) {
          frame.classList.add('is-broken');
        }
      });
    });
  }

  /* ========================================================================
     Craft Three-Stage Interactive Console
     ======================================================================== */

  function renderCraftStage(stageKey) {
    var data = CRAFT_STAGES[stageKey];
    if (!data) {
      return;
    }

    var tabs = document.querySelectorAll('.craft-tab');
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-stage') === stageKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    var tempEl = document.getElementById('craft-temp');
    var gaugeEl = document.getElementById('craft-gauge-fill');
    var smokeEl = document.getElementById('craft-smoke');
    var headingEl = document.getElementById('craft-heading');
    var descEl = document.getElementById('craft-desc');
    var specsEl = document.getElementById('craft-specs');

    if (tempEl) tempEl.textContent = data.temp;
    if (gaugeEl) gaugeEl.style.width = data.gauge + '%';
    if (smokeEl) smokeEl.textContent = data.smoke;
    if (headingEl) headingEl.textContent = data.heading;
    if (descEl) descEl.textContent = data.desc;

    if (specsEl) {
      specsEl.innerHTML = data.specs
        .map(function (spec) {
          return (
            '<div class="craft-spec-item">' +
            '<dt>' + escapeHtml(spec.label) + '</dt>' +
            '<dd>' + escapeHtml(spec.value) + '</dd>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  function setupCraftConsole() {
    var tabs = document.querySelectorAll('.craft-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var stage = tab.getAttribute('data-stage');
        if (stage) {
          renderCraftStage(stage);
        }
      });
    });
  }

  /* ========================================================================
     Interactive Doneness & Sear Simulator
     ======================================================================== */

  function renderDoneness(level) {
    var profile = DONENESS_PROFILES[level];
    if (!profile) {
      return;
    }

    var buttons = document.querySelectorAll('.doneness-btn');
    buttons.forEach(function (btn) {
      var active = btn.getAttribute('data-doneness') === level;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    var visualBox = document.getElementById('steak-visual-box');
    if (visualBox) {
      visualBox.setAttribute('data-level', level);
    }

    var nameZh = document.getElementById('doneness-name-zh');
    var nameKr = document.getElementById('doneness-name-kr');
    var secondsEl = document.getElementById('doneness-seconds');
    var tempEl = document.getElementById('doneness-core-temp');
    var juiceEl = document.getElementById('doneness-juiciness');
    var charEl = document.getElementById('doneness-char');
    var juiceBar = document.getElementById('doneness-juice-bar');
    var charBar = document.getElementById('doneness-char-bar');
    var adviceEl = document.getElementById('doneness-advice-text');

    if (nameZh) nameZh.textContent = profile.nameZh;
    if (nameKr) nameKr.textContent = profile.nameKr;
    if (secondsEl) secondsEl.textContent = profile.seconds;
    if (tempEl) tempEl.textContent = profile.coreTemp;
    if (juiceEl) juiceEl.textContent = profile.juiciness + '%';
    if (charEl) charEl.textContent = profile.char + '%';
    if (juiceBar) juiceBar.style.width = profile.juiciness + '%';
    if (charBar) charBar.style.width = profile.char + '%';
    if (adviceEl) adviceEl.textContent = profile.advice;
  }

  function setupDonenessSimulator() {
    var buttons = document.querySelectorAll('.doneness-btn');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var level = btn.getAttribute('data-doneness');
        if (level) {
          renderDoneness(level);
        }
      });
    });
    renderDoneness('medium');
  }

  /* ========================================================================
     Menu Rendering, Filtering & Dish Detail Modal
     ======================================================================== */

  function renderGraphicSvg(svgType) {
    if (svgType === 'cut') {
      return (
        '<svg class="dish-graphic-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
        '<path d="M12 36c0-11 9-20 22-20 11 0 18 6 18 15 0 10-8 17-20 17-12 0-20-5-20-12Z"/>' +
        '<path d="M22 28c6-3 14-3 20 1M18 37c9 3 19 2 27-3"/>' +
        '<circle cx="40" cy="24" r="2.2" fill="currentColor"/>' +
        '</svg>'
      );
    }
    if (svgType === 'cocktail') {
      return (
        '<svg class="dish-graphic-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
        '<path d="M18 22h28l-3 28a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3l-3-28Z"/>' +
        '<path d="M20 35h24"/>' +
        '<circle cx="34" cy="43" r="4"/>' +
        '<path d="M28 16c0-3 3-4 2-7M36 17c0-3 3-4 2-8"/>' +
        '</svg>'
      );
    }
    if (svgType === 'kettle') {
      return (
        '<svg class="dish-graphic-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
        '<path d="M18 28h20v17a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V28Z"/>' +
        '<path d="M21 28v-4h14v4M25 24c0-5 6-5 6 0"/>' +
        '<path d="M38 32h7a4 4 0 0 1 0 8h-7M18 34l-7-4"/>' +
        '<path d="M43 49h12c0 4-2.5 6-6 6s-6-2-6-6Z"/>' +
        '</svg>'
      );
    }
    return (
      '<svg class="dish-graphic-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
      '<path d="M32 10c4 8-3 13 0 21 2 6 9 8 9 15a9 9 0 1 1-18 0c0-6 4-10 6-15"/>' +
      '<path d="M16 52h32"/>' +
      '</svg>'
    );
  }

  function getFilteredMenu() {
    var q = state.query.trim().toLowerCase();
    return MENU_ITEMS.filter(function (item) {
      var matchCat = state.category === 'all' || item.category === state.category;
      var matchSpice = state.spice === 'all' || String(item.spice) === state.spice;
      var matchQuery =
        !q ||
        item.title.toLowerCase().indexOf(q) !== -1 ||
        item.hangul.toLowerCase().indexOf(q) !== -1 ||
        item.shortDesc.toLowerCase().indexOf(q) !== -1 ||
        item.categoryLabel.toLowerCase().indexOf(q) !== -1;
      return matchCat && matchSpice && matchQuery;
    });
  }

  function renderMenuGrid() {
    var grid = document.getElementById('menu-grid');
    var emptyEl = document.getElementById('menu-empty-state');
    if (!grid || !emptyEl) {
      return;
    }

    var list = getFilteredMenu();
    if (list.length === 0) {
      grid.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    grid.innerHTML = list
      .map(function (item, idx) {
        var mediaHtml = item.image
          ? '<div class="image-frame ratio-4-3" data-fallback-title="' + escapeHtml(item.title) + '">' +
            '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.alt) + '" referrerpolicy="no-referrer" loading="lazy" />' +
            '</div>'
          : '<div class="dish-graphic-panel" data-theme="' + escapeHtml(item.category) + '">' +
            '<span class="dish-graphic-code">' + escapeHtml(item.graphicCode) + '</span>' +
            renderGraphicSvg(item.svgIcon) +
            '<span class="dish-graphic-note">' + escapeHtml(item.graphicNote) + '</span>' +
            '</div>';

        var delayMs = Math.min(idx * 60, 240);

        return (
          '<article class="dish-card" data-reveal style="transition-delay: ' + delayMs + 'ms;">' +
          mediaHtml +
          '<div class="dish-card-body">' +
          '<div class="dish-meta-line">' +
          '<span>' + escapeHtml(item.categoryLabel) + '</span>' +
          '<span aria-hidden="true">·</span>' +
          '<span>' + escapeHtml(item.spiceLabel) + '</span>' +
          '<span aria-hidden="true">·</span>' +
          '<span class="tabular-nums">' + escapeHtml(item.weight) + '</span>' +
          '</div>' +
          '<div class="dish-title-row">' +
          '<h3 class="dish-title">' + escapeHtml(item.title) + '</h3>' +
          '<span class="dish-hangul" lang="ko">' + escapeHtml(item.hangul) + '</span>' +
          '</div>' +
          '<p class="dish-desc">' + escapeHtml(item.shortDesc) + '</p>' +
          '<div class="dish-footer">' +
          '<span class="dish-price tabular-nums">' + formatCurrency(item.price) + '</span>' +
          '<div class="dish-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="detail" data-id="' + escapeHtml(item.id) + '">細節</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="add" data-id="' + escapeHtml(item.id) + '">加入清單</button>' +
          '</div>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    bindImageFallbacks(grid);
    refreshRevealVisibility();
  }

  function openDishModal(dishId) {
    var item = MENU_ITEMS.find(function (d) {
      return d.id === dishId;
    });
    var modal = document.getElementById('dish-modal');
    var body = document.getElementById('modal-dish-body');
    if (!item || !modal || !body) {
      return;
    }

    var imgBlock = item.image
      ? '<div class="image-frame ratio-4-3" style="margin-bottom: 18px;" data-fallback-title="' + escapeHtml(item.title) + '">' +
        '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.alt) + '" referrerpolicy="no-referrer" />' +
        '</div>'
      : '';

    body.innerHTML =
      imgBlock +
      '<div class="modal-dish-header">' +
      '<div class="dish-meta-line">' +
      '<span>' + escapeHtml(item.categoryLabel) + '</span>' +
      '<span aria-hidden="true">·</span>' +
      '<span>' + escapeHtml(item.spiceLabel) + '</span>' +
      '<span aria-hidden="true">·</span>' +
      '<span class="tabular-nums">' + escapeHtml(item.weight) + '</span>' +
      '</div>' +
      '<h3 id="modal-dish-title" class="modal-dish-title">' + escapeHtml(item.title) + ' <span class="dish-hangul" lang="ko">' + escapeHtml(item.hangul) + '</span></h3>' +
      '</div>' +
      '<p style="color: var(--text-secondary); margin: 0 0 16px;">' + escapeHtml(item.detailDesc) + '</p>' +
      '<div class="modal-dish-specs">' +
      '<div><div class="modal-spec-label">炭火技法</div><div class="modal-spec-val">' + escapeHtml(item.technique) + '</div></div>' +
      '<div><div class="modal-spec-label">侍酒與佐飲建議</div><div class="modal-spec-val">' + escapeHtml(item.pairing) + '</div></div>' +
      '</div>' +
      '<div style="display: flex; align-items: center; justify-content: space-between; gap: 16px;">' +
      '<strong class="tabular-nums" style="font-size: 1.25rem;">' + formatCurrency(item.price) + '</strong>' +
      '<button type="button" class="btn btn-primary" id="modal-add-btn" data-id="' + escapeHtml(item.id) + '">加入預選清單</button>' +
      '</div>';

    bindImageFallbacks(body);
    modal.hidden = false;

    var modalAddBtn = document.getElementById('modal-add-btn');
    if (modalAddBtn) {
      modalAddBtn.addEventListener('click', function () {
        addToTray(item.id, modalAddBtn);
        closeDishModal();
      });
    }
  }

  function closeDishModal() {
    var modal = document.getElementById('dish-modal');
    if (modal) {
      modal.hidden = true;
    }
  }

  function setupMenuInteractions() {
    var filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.category = btn.getAttribute('data-category') || 'all';
        filterButtons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderMenuGrid();
      });
    });

    var spiceSelect = document.getElementById('spice-select');
    if (spiceSelect) {
      spiceSelect.addEventListener('change', function () {
        state.spice = spiceSelect.value;
        renderMenuGrid();
      });
    }

    var searchInput = document.getElementById('menu-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        renderMenuGrid();
      });
    }

    var resetBtn = document.getElementById('reset-menu-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.category = 'all';
        state.spice = 'all';
        state.query = '';
        filterButtons.forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-category') === 'all');
        });
        if (spiceSelect) spiceSelect.value = 'all';
        if (searchInput) searchInput.value = '';
        renderMenuGrid();
      });
    }

    var menuGrid = document.getElementById('menu-grid');
    if (menuGrid) {
      menuGrid.addEventListener('click', function (evt) {
        var target = evt.target;
        if (!(target instanceof Element)) {
          return;
        }
        var actionBtn = target.closest('[data-action]');
        if (!actionBtn) {
          return;
        }
        var action = actionBtn.getAttribute('data-action');
        var id = actionBtn.getAttribute('data-id');
        if (!id) {
          return;
        }
        if (action === 'detail') {
          openDishModal(id);
        } else if (action === 'add') {
          addToTray(id, actionBtn);
        }
      });
    }

    var modal = document.getElementById('dish-modal');
    var modalCloseBtn = document.getElementById('modal-close-btn');
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeDishModal);
    }
    if (modal) {
      modal.addEventListener('click', function (evt) {
        if (evt.target === modal) {
          closeDishModal();
        }
      });
    }
  }

  /* ========================================================================
     Tasting Tray (Pre-Order Drawer & Persistent State)
     ======================================================================== */

  function animateEmberToHeaderTray(sourceEl) {
    var headerTrayBtn = document.getElementById('header-tray-btn');
    if (!headerTrayBtn) {
      return;
    }

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sourceEl) {
      triggerHeaderTrayBounce(headerTrayBtn);
      return;
    }

    var startRect = sourceEl.getBoundingClientRect();
    var endRect = headerTrayBtn.getBoundingClientRect();

    if (endRect.width === 0 || endRect.height === 0) {
      triggerHeaderTrayBounce(headerTrayBtn);
      return;
    }

    var chip = document.createElement('span');
    chip.className = 'flying-ember-chip';
    chip.style.left = startRect.left + startRect.width / 2 - 7 + 'px';
    chip.style.top = startRect.top + startRect.height / 2 - 7 + 'px';
    document.body.appendChild(chip);

    var dx = endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2);
    var dy = endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2);

    window.requestAnimationFrame(function () {
      chip.style.transform = 'translate3d(' + dx + 'px, ' + dy + 'px, 0) scale(0.45)';
      chip.style.opacity = '0.25';
    });

    window.setTimeout(function () {
      if (chip.parentNode) {
        chip.parentNode.removeChild(chip);
      }
      triggerHeaderTrayBounce(headerTrayBtn);
    }, 470);
  }

  function triggerHeaderTrayBounce(headerTrayBtn) {
    headerTrayBtn.classList.remove('is-bouncing');
    void headerTrayBtn.offsetWidth;
    headerTrayBtn.classList.add('is-bouncing');
  }

  function addToTray(dishId, sourceEl) {
    var item = MENU_ITEMS.find(function (d) {
      return d.id === dishId;
    });
    if (!item) {
      return;
    }

    var existing = state.tray.find(function (entry) {
      return entry.id === dishId;
    });
    if (existing) {
      existing.qty += 1;
    } else {
      state.tray.push({
        id: item.id,
        title: item.title,
        price: item.price,
        qty: 1
      });
    }

    saveJson(STORAGE_TRAY_KEY, state.tray);
    renderTray();
    animateEmberToHeaderTray(sourceEl);
    showToast('已加入預選清單：' + item.title, true);
  }

  function updateTrayQty(dishId, delta) {
    state.tray = state.tray
      .map(function (entry) {
        if (entry.id !== dishId) {
          return entry;
        }
        return {
          id: entry.id,
          title: entry.title,
          price: entry.price,
          qty: entry.qty + delta
        };
      })
      .filter(function (entry) {
        return entry.qty > 0;
      });

    saveJson(STORAGE_TRAY_KEY, state.tray);
    renderTray();
  }

  function renderTray() {
    var totalCount = state.tray.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
    var totalAmount = state.tray.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);

    var countEl = document.getElementById('tray-count');
    var headerCountEl = document.getElementById('header-tray-count');
    var drawerItemsEl = document.getElementById('drawer-total-items');
    var formCountEl = document.getElementById('form-tray-count');
    var subtotalEl = document.getElementById('tray-subtotal');
    var containerEl = document.getElementById('tray-items-container');

    if (countEl) countEl.textContent = String(totalCount);
    if (headerCountEl) headerCountEl.textContent = String(totalCount);
    if (drawerItemsEl) drawerItemsEl.textContent = String(totalCount);
    if (formCountEl) formCountEl.textContent = String(totalCount);
    if (subtotalEl) subtotalEl.textContent = formatCurrency(totalAmount);

    if (!containerEl) {
      return;
    }

    if (state.tray.length === 0) {
      containerEl.innerHTML =
        '<p style="color: var(--text-muted); text-align: center; padding: 48px 12px;">' +
        '目前尚未加入任何直火料理或酒水。<br>可於菜單點擊「加入清單」為訂位預留品項。' +
        '</p>';
      return;
    }

    containerEl.innerHTML = state.tray
      .map(function (entry) {
        return (
          '<div class="tray-item">' +
          '<div>' +
          '<p class="tray-item-name">' + escapeHtml(entry.title) + '</p>' +
          '<span class="tray-item-price tabular-nums">' + formatCurrency(entry.price) + ' × ' + entry.qty + ' ＝ ' + formatCurrency(entry.price * entry.qty) + '</span>' +
          '</div>' +
          '<div class="tray-qty-controls">' +
          '<button type="button" class="qty-btn" data-tray-delta="-1" data-id="' + escapeHtml(entry.id) + '" aria-label="減少數量">−</button>' +
          '<span class="tabular-nums" style="min-width: 20px; text-align: center;">' + entry.qty + '</span>' +
          '<button type="button" class="qty-btn" data-tray-delta="1" data-id="' + escapeHtml(entry.id) + '" aria-label="增加數量">+</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function openTrayDrawer() {
    var drawer = document.getElementById('tray-drawer');
    if (drawer) {
      drawer.hidden = false;
    }
  }

  function closeTrayDrawer() {
    var drawer = document.getElementById('tray-drawer');
    if (drawer) {
      drawer.hidden = true;
    }
  }

  function setupTrayDrawer() {
    var openBtn = document.getElementById('open-tray-btn');
    var headerOpenBtn = document.getElementById('header-tray-btn');
    var toastActionBtn = document.getElementById('toast-action-btn');
    var closeBtn = document.getElementById('tray-close-btn');
    var clearBtn = document.getElementById('clear-tray-btn');
    var drawer = document.getElementById('tray-drawer');
    var containerEl = document.getElementById('tray-items-container');

    if (openBtn) openBtn.addEventListener('click', openTrayDrawer);
    if (headerOpenBtn) headerOpenBtn.addEventListener('click', openTrayDrawer);
    if (toastActionBtn) {
      toastActionBtn.addEventListener('click', function () {
        var toast = document.getElementById('toast');
        if (toast) toast.hidden = true;
        openTrayDrawer();
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeTrayDrawer);
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.tray = [];
        saveJson(STORAGE_TRAY_KEY, state.tray);
        renderTray();
        showToast('已清空預選點餐清單', false);
      });
    }
    if (drawer) {
      drawer.addEventListener('click', function (evt) {
        if (evt.target === drawer) {
          closeTrayDrawer();
        }
      });
    }
    if (containerEl) {
      containerEl.addEventListener('click', function (evt) {
        var target = evt.target;
        if (!(target instanceof Element)) {
          return;
        }
        var btn = target.closest('[data-tray-delta]');
        if (!btn) {
          return;
        }
        var id = btn.getAttribute('data-id');
        var delta = Number(btn.getAttribute('data-tray-delta'));
        if (id && !Number.isNaN(delta)) {
          updateTrayQty(id, delta);
        }
      });
    }
  }

  /* ========================================================================
     Reservation Form & Persistent Confirmation Card
     ======================================================================== */

  function getDefaultOpenIsoDate() {
    var now = new Date();
    if (now.getDay() === 1) {
      now.setDate(now.getDate() + 1);
    }
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function getTodayIsoDate() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function renderSavedBooking() {
    var card = document.getElementById('saved-booking-card');
    var summary = document.getElementById('saved-booking-summary');
    if (!card || !summary) {
      return;
    }

    if (!state.savedBooking) {
      card.hidden = true;
      return;
    }

    var b = state.savedBooking;
    var dishSummary =
      b.dishes && b.dishes.length > 0
        ? '<br>預選料理：' +
          b.dishes
            .map(function (d) {
              return escapeHtml(d.title) + ' × ' + d.qty;
            })
            .join('、')
        : '';

    summary.innerHTML =
      '訂位編號：<strong class="tabular-nums" style="color: var(--text-primary);">' +
      escapeHtml(b.code) +
      '</strong><br>' +
      '預約時間：<span class="tabular-nums">' +
      escapeHtml(b.date) +
      ' ' +
      escapeHtml(b.time) +
      '</span>（' +
      escapeHtml(String(b.guests)) +
      ' 位）<br>' +
      '貴賓／席位：' +
      escapeHtml(b.name) +
      ' · ' +
      escapeHtml(b.zone) +
      dishSummary;

    card.hidden = false;
  }

  function setupReservationForm() {
    var dateInput = document.getElementById('res-date');
    var guestMinus = document.getElementById('guest-minus');
    var guestPlus = document.getElementById('guest-plus');
    var guestDisplay = document.getElementById('guest-count-display');
    var guestHidden = document.getElementById('res-guests');
    var timeHidden = document.getElementById('res-time');
    var slotGrid = document.getElementById('time-slot-grid');
    var form = document.getElementById('reservation-form');
    var cancelSavedBtn = document.getElementById('cancel-saved-booking');

    if (dateInput) {
      dateInput.min = getTodayIsoDate();
      if (!dateInput.value) {
        dateInput.value = getDefaultOpenIsoDate();
      }
    }

    function syncGuestCount(nextVal) {
      state.guests = Math.max(1, Math.min(12, nextVal));
      if (guestDisplay) guestDisplay.textContent = state.guests + ' 位';
      if (guestHidden) guestHidden.value = String(state.guests);
    }

    if (guestMinus) {
      guestMinus.addEventListener('click', function () {
        syncGuestCount(state.guests - 1);
      });
    }
    if (guestPlus) {
      guestPlus.addEventListener('click', function () {
        syncGuestCount(state.guests + 1);
      });
    }

    if (slotGrid) {
      slotGrid.addEventListener('click', function (evt) {
        var target = evt.target;
        if (!(target instanceof Element)) {
          return;
        }
        var btn = target.closest('.slot-btn');
        if (!btn) {
          return;
        }
        var timeVal = btn.getAttribute('data-time');
        if (!timeVal) {
          return;
        }
        state.selectedTime = timeVal;
        if (timeHidden) timeHidden.value = timeVal;
        slotGrid.querySelectorAll('.slot-btn').forEach(function (b) {
          b.classList.toggle('is-selected', b === btn);
        });
        var hintEl = document.getElementById('reserve-live-hint');
        if (hintEl && SLOT_AVAILABILITY[timeVal]) {
          hintEl.textContent = SLOT_AVAILABILITY[timeVal];
        }
      });
    }

    if (cancelSavedBtn) {
      cancelSavedBtn.addEventListener('click', function () {
        state.savedBooking = null;
        saveJson(STORAGE_BOOKING_KEY, null);
        renderSavedBooking();
        showToast('已清除裝置上的訂位紀錄', false);
      });
    }

    if (form) {
      form.addEventListener('submit', function (evt) {
        evt.preventDefault();

        var errDate = document.getElementById('err-date');
        var errName = document.getElementById('err-name');
        var errPhone = document.getElementById('err-phone');
        var feedback = document.getElementById('reservation-feedback');

        var nameInput = document.getElementById('res-name');
        var phoneInput = document.getElementById('res-phone');
        var zoneInput = document.getElementById('res-zone');
        var noteInput = document.getElementById('res-note');
        var includeTray = document.getElementById('res-include-tray');

        if (errDate) errDate.textContent = '';
        if (errName) errName.textContent = '';
        if (errPhone) errPhone.textContent = '';
        if (feedback) {
          feedback.textContent = '';
          feedback.className = 'form-feedback';
        }

        var dateVal = dateInput ? dateInput.value.trim() : '';
        var nameVal = nameInput ? nameInput.value.trim() : '';
        var phoneVal = phoneInput ? phoneInput.value.trim() : '';
        var phoneDigits = phoneVal.replace(/\D/g, '');
        var hasError = false;

        if (!dateVal) {
          if (errDate) errDate.textContent = '請選擇用餐日期';
          hasError = true;
        } else {
          var chosen = new Date(dateVal + 'T00:00:00');
          if (chosen.getDay() === 1) {
            if (errDate) errDate.textContent = '週一為炭爐養護公休日，請改選週二至週日';
            hasError = true;
          }
        }

        if (nameVal.length < 2) {
          if (errName) errName.textContent = '請輸入至少兩個字的訂位大名';
          hasError = true;
        }

        if (phoneDigits.length < 8) {
          if (errPhone) errPhone.textContent = '請輸入有效的聯絡電話（至少 8 碼數字）';
          hasError = true;
        }

        if (hasError) {
          if (feedback) {
            feedback.textContent = '請修正上方標示欄位後再送出。';
            feedback.classList.add('is-error');
          }
          return;
        }

        var randomCode = 'SF-' + Math.floor(1000 + Math.random() * 9000);
        var attachedDishes =
          includeTray && includeTray.checked
            ? state.tray.map(function (d) {
                return { id: d.id, title: d.title, qty: d.qty };
              })
            : [];

        state.savedBooking = {
          code: randomCode,
          date: dateVal,
          time: state.selectedTime,
          guests: state.guests,
          zone: zoneInput ? zoneInput.value : '玄武岩主餐區',
          name: nameVal,
          phone: phoneVal,
          note: noteInput ? noteInput.value.trim() : '',
          dishes: attachedDishes
        };

        saveJson(STORAGE_BOOKING_KEY, state.savedBooking);
        renderSavedBooking();

        if (feedback) {
          feedback.textContent = '訂位已確認！編號 ' + randomCode + '，期待您蒞臨 SEOUL FIRE 불맛。';
          feedback.classList.add('is-success');
        }
        showToast('訂位成功：' + randomCode, false);
      });
    }
  }

  /* ========================================================================
     Floating Charcoal Embers Canvas Engine
     ======================================================================== */

  function setupEmbersCanvas() {
    var canvas = document.getElementById('embers-canvas');
    if (!canvas) {
      return;
    }
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    var particles = [];
    var width = 0;
    var height = 0;
    var PARTICLE_COUNT = 34;

    function createParticle(startAtBottom) {
      var isGold = Math.random() > 0.45;
      return {
        x: Math.random() * width,
        y: startAtBottom ? height + Math.random() * 40 : Math.random() * height,
        radius: 1.1 + Math.random() * 2.2,
        speedY: 0.35 + Math.random() * 0.75,
        swayAmp: 0.25 + Math.random() * 0.55,
        swayFreq: 0.01 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.55,
        color: isGold ? '234, 178, 98' : '226, 82, 48'
      };
    }

    function resizeCanvas() {
      var parent = canvas.parentElement;
      if (!parent) {
        return;
      }
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth || window.innerWidth;
      height = parent.clientHeight || 520;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        for (var i = 0; i < PARTICLE_COUNT; i++) {
          particles.push(createParticle(false));
        }
      }
    }

    function tickEmbers() {
      if (state.route === 'home') {
        ctx.clearRect(0, 0, width, height);
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.y -= p.speedY;
          p.phase += p.swayFreq;
          p.x += Math.sin(p.phase) * p.swayAmp;

          var fadeZone = Math.min(1, p.y / (height * 0.25));
          var currentAlpha = p.alpha * fadeZone;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + p.color + ', ' + currentAlpha.toFixed(3) + ')';
          ctx.shadowBlur = 10;
          ctx.shadowColor = 'rgba(' + p.color + ', 0.75)';
          ctx.fill();

          if (p.y < -12 || p.x < -20 || p.x > width + 20) {
            particles[i] = createParticle(true);
          }
        }
      }
      window.requestAnimationFrame(tickEmbers);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.requestAnimationFrame(tickEmbers);
  }

  /* ========================================================================
     Scroll Reveal Observer & Subtle Hero Parallax
     ======================================================================== */

  var revealObserver = null;

  function refreshRevealVisibility() {
    var targets = document.querySelectorAll('[data-reveal]');
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
      );
    }

    targets.forEach(function (el) {
      var section = el.closest('.spa-section');
      if (section && section.hidden) {
        return;
      }
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-revealed');
      } else if (!el.classList.contains('is-revealed')) {
        revealObserver.observe(el);
      }
    });
  }

  function setupHeroParallax() {
    var img = document.getElementById('hero-parallax-img');
    if (!img) {
      return;
    }
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    var ticking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (ticking || state.route !== 'home') {
          return;
        }
        ticking = true;
        window.requestAnimationFrame(function () {
          var scrollY = window.scrollY || window.pageYOffset || 0;
          var shift = Math.min(Math.max(scrollY * 0.06, -12), 26);
          img.style.transform = 'scale(1.05) translate3d(0, ' + shift.toFixed(1) + 'px, 0)';
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ========================================================================
     Experiences & Events: Lucky Draw, Ssam Builder & Event Quick-Reserve
     ======================================================================== */

  function applyNoteToReservation(noteToken, preferredTime) {
    var noteInput = document.getElementById('res-note');
    if (noteInput) {
      var current = noteInput.value.trim();
      if (current.indexOf(noteToken) === -1) {
        noteInput.value = current ? current + '；' + noteToken : noteToken;
      }
      noteInput.classList.remove('is-highlighted');
      void noteInput.offsetWidth;
      noteInput.classList.add('is-highlighted');
    }

    if (preferredTime) {
      var slotBtn = document.querySelector('#time-slot-grid .slot-btn[data-time="' + preferredTime + '"]');
      if (slotBtn instanceof HTMLElement) {
        slotBtn.click();
      }
    }

    if (state.route === 'home') {
      var reserveSec = document.getElementById('reserve-section');
      if (reserveSec) {
        reserveSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      navigateTo('reserve');
    }
  }

  function renderLuckyCouponState(animateFlip) {
    var card = document.getElementById('lucky-card');
    var drawBtn = document.getElementById('draw-lucky-btn');
    var applyBtn = document.getElementById('apply-lucky-btn');
    var titleEl = document.getElementById('lucky-prize-title');
    var descEl = document.getElementById('lucky-prize-desc');
    var codeEl = document.getElementById('lucky-prize-code');
    if (!card || !drawBtn || !applyBtn) {
      return;
    }

    if (!state.luckyCoupon) {
      card.classList.remove('is-flipped');
      drawBtn.textContent = '抽取今日專屬禮遇';
      applyBtn.hidden = true;
      return;
    }

    if (titleEl) titleEl.textContent = state.luckyCoupon.title;
    if (descEl) descEl.textContent = state.luckyCoupon.desc;
    if (codeEl) codeEl.textContent = state.luckyCoupon.code;

    if (animateFlip) {
      card.classList.remove('is-flipped');
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          card.classList.add('is-flipped');
        });
      });
    } else {
      card.classList.add('is-flipped');
    }

    drawBtn.textContent = '再抽一次手氣';
    applyBtn.hidden = false;
  }

  function setupLuckyDraw() {
    var drawBtn = document.getElementById('draw-lucky-btn');
    var applyBtn = document.getElementById('apply-lucky-btn');

    if (drawBtn) {
      drawBtn.addEventListener('click', function () {
        var pool = LUCKY_PRIZES.filter(function (p) {
          return !state.luckyCoupon || p.code !== state.luckyCoupon.code;
        });
        var pick = pool[Math.floor(Math.random() * pool.length)] || LUCKY_PRIZES[0];
        state.luckyCoupon = pick;
        saveJson(STORAGE_COUPON_KEY, pick);
        renderLuckyCouponState(true);
        showToast('已解鎖今日禮遇：' + pick.title, false);
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        if (!state.luckyCoupon) {
          return;
        }
        var token = '【炭火禮遇券 ' + state.luckyCoupon.code + '｜' + state.luckyCoupon.title + '】';
        applyNoteToReservation(token, null);
        showToast('已將禮遇代碼帶入訂位備註欄', false);
      });
    }

    renderLuckyCouponState(false);
  }

  function renderSsamResult() {
    var key = state.ssam.leaf + '_' + state.ssam.meat + '_' + state.ssam.topping;
    var data = SSAM_COMBINATIONS[key];
    if (!data) {
      return;
    }

    var tagEl = document.getElementById('ssam-combo-tag');
    var titleEl = document.getElementById('ssam-combo-title');
    var scoreEl = document.getElementById('ssam-score');
    var descEl = document.getElementById('ssam-result-desc');

    var comboText =
      SSAM_LABELS.leaf[state.ssam.leaf] +
      ' × ' +
      SSAM_LABELS.meat[state.ssam.meat] +
      ' × ' +
      SSAM_LABELS.topping[state.ssam.topping];

    if (tagEl) tagEl.textContent = data.tag;
    if (titleEl) titleEl.textContent = comboText;
    if (scoreEl) scoreEl.textContent = data.score;
    if (descEl) descEl.textContent = data.desc;
  }

  function setupSsamBuilder() {
    var buttons = document.querySelectorAll('[data-ssam-group]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.getAttribute('data-ssam-group');
        var val = btn.getAttribute('data-value');
        if (!group || !val) {
          return;
        }
        state.ssam[group] = val;

        document.querySelectorAll('[data-ssam-group="' + group + '"]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });

        renderSsamResult();
      });
    });

    renderSsamResult();
  }

  function setupEventReservationLinks() {
    var buttons = document.querySelectorAll('[data-event-reserve]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var noteText = btn.getAttribute('data-event-reserve');
        var preferredTime = btn.getAttribute('data-event-time');
        if (noteText) {
          applyNoteToReservation(noteText, preferredTime);
          showToast('已帶入限定活動資訊至訂位表單', false);
        }
      });
    });
  }

  /* ========================================================================
     Video Showcase: MP4 Detection + Fallback Charcoal Canvas + Web Audio Sizzle
     ======================================================================== */

  function setupVideoShowcase() {
    var videoEl = document.getElementById('bbq-showcase-video');
    var canvas = document.getElementById('bbq-fallback-canvas');
    var modeLabel = document.getElementById('cinema-mode-label');
    var playBtn = document.getElementById('video-toggle-play');
    var audioBtn = document.getElementById('video-toggle-audio');

    if (!canvas || !playBtn || !audioBtn) {
      return;
    }

    var ctx = canvas.getContext('2d');
    var usingRealVideo = false;
    var isPlaying = true;
    var isAudioOn = false;

    // Web Audio API sizzling synthesizer state
    var audioCtx = null;
    var masterGain = null;
    var crackleTimer = null;

    function createNoiseBuffer(context) {
      var bufferSize = context.sampleRate * 2;
      var buffer = context.createBuffer(1, bufferSize, context.sampleRate);
      var data = buffer.getChannelData(0);
      var b0 = 0;
      var b1 = 0;
      var b2 = 0;
      for (var i = 0; i < bufferSize; i++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
      }
      return buffer;
    }

    function spawnCracklePop() {
      if (!audioCtx || !masterGain || !isAudioOn || !isPlaying) {
        return;
      }
      var now = audioCtx.currentTime;
      var osc = audioCtx.createBufferSource();
      var buffer = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.045), audioCtx.sampleRate);
      var ch = buffer.getChannelData(0);
      for (var i = 0; i < ch.length; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ch.length * 0.22));
      }
      osc.buffer = buffer;

      var filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2200 + Math.random() * 2600;
      filter.Q.value = 1.6;

      var popGain = audioCtx.createGain();
      popGain.gain.setValueAtTime(0.08 + Math.random() * 0.14, now);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      osc.connect(filter);
      filter.connect(popGain);
      popGain.connect(masterGain);
      osc.start(now);
    }

    function startSizzleAudio() {
      var AudioCtor = window.AudioContext || window['webkitAudioContext'];
      if (!AudioCtor) {
        showToast('您的瀏覽器不支援即時音效合成', false);
        return;
      }
      if (!audioCtx) {
        audioCtx = new AudioCtor();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.001;
        masterGain.connect(audioCtx.destination);

        var source = audioCtx.createBufferSource();
        source.buffer = createNoiseBuffer(audioCtx);
        source.loop = true;

        var hp = audioCtx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1450;

        var bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 3400;
        bp.Q.value = 0.7;

        // Subtle organic LFO modulating fat-sizzle intensity
        var lfo = audioCtx.createOscillator();
        var lfoGain = audioCtx.createGain();
        lfo.frequency.value = 0.45;
        lfoGain.gain.value = 450;
        lfo.connect(lfoGain);
        lfoGain.connect(bp.frequency);

        source.connect(hp);
        hp.connect(bp);
        bp.connect(masterGain);

        source.start(0);
        lfo.start(0);
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      masterGain.gain.setTargetAtTime(0.28, audioCtx.currentTime, 0.12);

      if (!crackleTimer) {
        crackleTimer = window.setInterval(function () {
          if (Math.random() > 0.35) {
            spawnCracklePop();
          }
        }, 140);
      }
    }

    function stopSizzleAudio() {
      if (audioCtx && masterGain) {
        masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
      }
      if (crackleTimer) {
        window.clearInterval(crackleTimer);
        crackleTimer = null;
      }
    }

    function syncAudioState() {
      if (usingRealVideo && videoEl) {
        videoEl.muted = !isAudioOn;
      }
      if (isAudioOn && isPlaying) {
        if (!usingRealVideo) {
          startSizzleAudio();
        } else {
          // 實景影片若無音軌或作為環境襯底，維持乾淨控制
          stopSizzleAudio();
        }
      } else {
        stopSizzleAudio();
      }

      audioBtn.setAttribute('aria-pressed', String(isAudioOn));
      audioBtn.textContent = isAudioOn ? '烤肉滋滋聲效：開啟' : '烤肉滋滋聲效：關閉';
    }

    function syncPlayState() {
      if (usingRealVideo && videoEl) {
        if (isPlaying) {
          videoEl.play().catch(function () {
            // 忽略瀏覽器播放限制
          });
        } else {
          videoEl.pause();
        }
      }
      playBtn.setAttribute('aria-pressed', String(!isPlaying));
      playBtn.textContent = isPlaying ? '暫停畫面' : '播放畫面';
      syncAudioState();
    }

    function activateRealVideo() {
      usingRealVideo = true;
      if (videoEl) {
        videoEl.hidden = false;
      }
      canvas.hidden = true;
      if (modeLabel) {
        modeLabel.textContent = '實景影片播放中 · 4K 炭火紀錄';
      }
    }

    function activateFallbackCanvas() {
      usingRealVideo = false;
      if (videoEl) {
        videoEl.hidden = true;
      }
      canvas.hidden = false;
      if (modeLabel) {
        modeLabel.textContent = '炭火實況模擬影像 · 即時運算';
      }
    }

    // 自動偵測本地 ./videos/bbq-showcase.mp4 是否存在且可播放
    activateFallbackCanvas();
    if (videoEl) {
      videoEl.addEventListener('loadeddata', function () {
        if (videoEl.videoWidth > 0) {
          activateRealVideo();
        }
      });
      videoEl.addEventListener('error', activateFallbackCanvas);

      fetch('./videos/bbq-showcase.mp4', { method: 'HEAD' })
        .then(function (res) {
          var ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && ct.indexOf('video') !== -1) {
            videoEl.load();
          } else {
            activateFallbackCanvas();
          }
        })
        .catch(function () {
          activateFallbackCanvas();
        });
    }

    playBtn.addEventListener('click', function () {
      isPlaying = !isPlaying;
      syncPlayState();
    });

    audioBtn.addEventListener('click', function () {
      isAudioOn = !isAudioOn;
      syncAudioState();
      showToast(isAudioOn ? '已開啟炭火烤肉滋滋聲效' : '已關閉炭火音效', false);
    });

    // High-Craft Charcoal Grill Fallback Canvas Simulation
    if (!ctx) {
      return;
    }

    var cw = 960;
    var ch = 540;
    var embers = [];
    var smokes = [];
    var flashes = [];
    var timeTick = 0;

    function initSimulationEntities() {
      embers = [];
      smokes = [];
      for (var i = 0; i < 48; i++) {
        embers.push({
          x: Math.random() * cw,
          y: ch * 0.55 + Math.random() * ch * 0.45,
          r: 1.2 + Math.random() * 2.8,
          vy: 0.45 + Math.random() * 1.1,
          sway: 0.4 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.35 + Math.random() * 0.65,
          gold: Math.random() > 0.42
        });
      }
      for (var j = 0; j < 18; j++) {
        smokes.push({
          x: cw * 0.15 + Math.random() * cw * 0.7,
          y: ch * 0.4 + Math.random() * ch * 0.5,
          r: 48 + Math.random() * 90,
          vy: 0.25 + Math.random() * 0.35,
          vx: (Math.random() - 0.5) * 0.28,
          alpha: 0.025 + Math.random() * 0.045
        });
      }
    }

    function resizeShowcaseCanvas() {
      var parent = canvas.parentElement;
      if (!parent) {
        return;
      }
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = parent.clientWidth || 960;
      ch = parent.clientHeight || 540;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawCharcoalFrame() {
      ctx.clearRect(0, 0, cw, ch);

      // 1. Deep obsidian studio backdrop
      var bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
      bgGrad.addColorStop(0, '#09090b');
      bgGrad.addColorStop(0.55, '#120d0c');
      bgGrad.addColorStop(1, '#1d0d08');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cw, ch);

      // 2. Pulsing oak binchotan charcoal ember bed
      var pulse = 0.82 + Math.sin(timeTick * 0.03) * 0.18;
      var coalBed = ctx.createRadialGradient(cw * 0.5, ch * 0.88, ch * 0.05, cw * 0.5, ch * 0.88, cw * 0.58);
      coalBed.addColorStop(0, 'rgba(255, 136, 64, ' + (0.58 * pulse).toFixed(3) + ')');
      coalBed.addColorStop(0.38, 'rgba(217, 72, 43, ' + (0.42 * pulse).toFixed(3) + ')');
      coalBed.addColorStop(0.72, 'rgba(130, 32, 16, 0.18)');
      coalBed.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = coalBed;
      ctx.fillRect(0, ch * 0.35, cw, ch * 0.65);

      // Individual glowing charcoal blocks
      for (var c = 0; c < 9; c++) {
        var cx = cw * (0.14 + c * 0.09) + Math.sin(c * 2.1) * 14;
        var cy = ch * 0.86 + Math.cos(c * 1.7) * 12;
        var cPulse = 0.65 + Math.sin(timeTick * 0.04 + c) * 0.3;
        var cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 54);
        cg.addColorStop(0, 'rgba(255, 196, 118, ' + (0.52 * cPulse).toFixed(3) + ')');
        cg.addColorStop(0.45, 'rgba(217, 72, 43, ' + (0.36 * cPulse).toFixed(3) + ')');
        cg.addColorStop(1, 'rgba(20, 10, 8, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, 54, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Cast-iron grill grate bars with warm amber rim reflection
      var grateY = ch * 0.68;
      ctx.strokeStyle = 'rgba(226, 194, 117, 0.16)';
      ctx.lineWidth = 2;
      for (var g = -4; g <= 10; g++) {
        var xStart = cw * (g * 0.11);
        var xEnd = xStart + cw * 0.22;
        ctx.beginPath();
        ctx.moveTo(xStart, ch * 0.96);
        ctx.lineTo(xEnd, grateY);
        ctx.stroke();
      }

      // Horizontal sear rack highlight
      ctx.strokeStyle = 'rgba(255, 160, 96, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cw * 0.08, grateY);
      ctx.lineTo(cw * 0.92, grateY);
      ctx.stroke();

      // 4. Aged Wagyu cut silhouette resting on the sear grate
      ctx.save();
      ctx.translate(cw * 0.5, grateY - 8);
      var meatGrad = ctx.createLinearGradient(-150, -34, 150, 24);
      meatGrad.addColorStop(0, '#2a1612');
      meatGrad.addColorStop(0.5, '#46221b');
      meatGrad.addColorStop(1, '#261410');
      ctx.fillStyle = meatGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(cw * 0.18, 170), Math.min(ch * 0.09, 44), -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(226, 194, 117, 0.34)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Occasional fat-drip flare flash on hot charcoal
      if (isPlaying && Math.random() > 0.955) {
        flashes.push({
          x: cw * (0.34 + Math.random() * 0.32),
          y: ch * (0.76 + Math.random() * 0.1),
          life: 1
        });
      }
      for (var f = flashes.length - 1; f >= 0; f--) {
        var fl = flashes[f];
        var fg = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, 46);
        fg.addColorStop(0, 'rgba(255, 224, 160, ' + (0.7 * fl.life).toFixed(3) + ')');
        fg.addColorStop(0.5, 'rgba(234, 90, 61, ' + (0.35 * fl.life).toFixed(3) + ')');
        fg.addColorStop(1, 'rgba(217, 72, 43, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 46, 0, Math.PI * 2);
        ctx.fill();
        if (isPlaying) {
          fl.life -= 0.06;
          if (fl.life <= 0) {
            flashes.splice(f, 1);
          }
        }
      }

      // 5. Drifting rising smoke wisps
      for (var s = 0; s < smokes.length; s++) {
        var sm = smokes[s];
        if (isPlaying) {
          sm.y -= sm.vy;
          sm.x += sm.vx + Math.sin(timeTick * 0.015 + s) * 0.2;
          if (sm.y < -sm.r) {
            sm.y = ch * 0.85;
            sm.x = cw * 0.2 + Math.random() * cw * 0.6;
          }
        }
        var sg = ctx.createRadialGradient(sm.x, sm.y, 4, sm.x, sm.y, sm.r);
        sg.addColorStop(0, 'rgba(244, 239, 234, ' + sm.alpha.toFixed(3) + ')');
        sg.addColorStop(0.55, 'rgba(226, 194, 117, ' + (sm.alpha * 0.45).toFixed(3) + ')');
        sg.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Floating hot ember sparks
      for (var k = 0; k < embers.length; k++) {
        var em = embers[k];
        if (isPlaying) {
          em.y -= em.vy;
          em.phase += 0.025;
          em.x += Math.sin(em.phase) * em.sway;
          if (em.y < -12) {
            em.y = ch * 0.92 + Math.random() * 24;
            em.x = cw * 0.15 + Math.random() * cw * 0.7;
          }
        }
        var fadeTop = Math.min(1, em.y / (ch * 0.28));
        var rgb = em.gold ? '226, 194, 117' : '234, 90, 61';
        ctx.beginPath();
        ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ', ' + (em.alpha * fadeTop).toFixed(3) + ')';
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(' + rgb + ', 0.8)';
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    function renderLoop() {
      var visible = state.route === 'home' || state.route === 'craft';
      if (!usingRealVideo && visible) {
        if (isPlaying) {
          timeTick += 1;
        }
        drawCharcoalFrame();
      }
      window.requestAnimationFrame(renderLoop);
    }

    initSimulationEntities();
    resizeShowcaseCanvas();
    window.addEventListener('resize', resizeShowcaseCanvas);
    window.requestAnimationFrame(renderLoop);
  }

  /* ========================================================================
     Global Keyboard Support (Escape closes modal/drawer)
     ======================================================================== */

  function setupGlobalKeys() {
    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape') {
        closeDishModal();
        closeTrayDrawer();
        closeMobileMenu();
      }
    });
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */

  document.addEventListener('DOMContentLoaded', function () {
    bindImageFallbacks(document);
    setupRouting();
    setupMobileMenu();
    setupCraftConsole();
    setupDonenessSimulator();
    setupMenuInteractions();
    setupLuckyDraw();
    setupSsamBuilder();
    setupEventReservationLinks();
    setupTrayDrawer();
    setupReservationForm();
    setupGlobalKeys();
    setupEmbersCanvas();
    setupVideoShowcase();
    setupHeroParallax();

    renderCraftStage('ignite');
    renderMenuGrid();
    renderTray();
    renderSavedBooking();
    refreshRevealVisibility();
  });
})();
