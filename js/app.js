/* ==========================================================================
   SEOUL FIRE 불맛 — Pure Vanilla JavaScript Single Page Application
   Zero TypeScript, Zero Frameworks, GitHub Pages Static Ready
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_TRAY_KEY = 'seoul_fire_tasting_tray_v1';
  var STORAGE_BOOKING_KEY = 'seoul_fire_saved_booking_v1';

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
    }
  ];

  var ROUTE_META = {
    home: { title: 'SEOUL FIRE 불맛｜首爾直火炭燒料理' },
    craft: { title: '火候哲學｜SEOUL FIRE 불맛' },
    menu: { title: '直火菜單｜SEOUL FIRE 불맛' },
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

  function showToast(message) {
    var toast = document.getElementById('toast');
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2600);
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
      .map(function (item) {
        var mediaHtml = item.image
          ? '<div class="image-frame ratio-4-3" data-fallback-title="' + escapeHtml(item.title) + '">' +
            '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.alt) + '" referrerpolicy="no-referrer" loading="lazy" />' +
            '</div>'
          : '<div class="dish-graphic-panel">' +
            '<span class="dish-graphic-code">' + escapeHtml(item.graphicCode) + '</span>' +
            renderGraphicSvg(item.svgIcon) +
            '<span class="dish-graphic-note">' + escapeHtml(item.graphicNote) + '</span>' +
            '</div>';

        return (
          '<article class="dish-card">' +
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
        addToTray(item.id);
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
          addToTray(id);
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

  function addToTray(dishId) {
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
    showToast('已加入預選清單：' + item.title);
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
    var formCountEl = document.getElementById('form-tray-count');
    var subtotalEl = document.getElementById('tray-subtotal');
    var containerEl = document.getElementById('tray-items-container');

    if (countEl) countEl.textContent = String(totalCount);
    if (formCountEl) formCountEl.textContent = String(totalCount);
    if (subtotalEl) subtotalEl.textContent = formatCurrency(totalAmount);

    if (!containerEl) {
      return;
    }

    if (state.tray.length === 0) {
      containerEl.innerHTML =
        '<p style="color: var(--text-muted); text-align: center; padding: 48px 12px;">' +
        '目前尚未加入任何直火料理。<br>可於菜單點擊「加入清單」為訂位預留食材。' +
        '</p>';
      return;
    }

    containerEl.innerHTML = state.tray
      .map(function (entry) {
        return (
          '<div class="tray-item">' +
          '<div>' +
          '<p class="tray-item-name">' + escapeHtml(entry.title) + '</p>' +
          '<span class="tray-item-price tabular-nums">' + formatCurrency(entry.price * entry.qty) + '</span>' +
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
    var closeBtn = document.getElementById('tray-close-btn');
    var clearBtn = document.getElementById('clear-tray-btn');
    var drawer = document.getElementById('tray-drawer');
    var containerEl = document.getElementById('tray-items-container');

    if (openBtn) openBtn.addEventListener('click', openTrayDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeTrayDrawer);
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.tray = [];
        saveJson(STORAGE_TRAY_KEY, state.tray);
        renderTray();
        showToast('已清空預選點餐清單');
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
      });
    }

    if (cancelSavedBtn) {
      cancelSavedBtn.addEventListener('click', function () {
        state.savedBooking = null;
        saveJson(STORAGE_BOOKING_KEY, null);
        renderSavedBooking();
        showToast('已清除裝置上的訂位紀錄');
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
        showToast('訂位成功：' + randomCode);
      });
    }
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
    setupMenuInteractions();
    setupTrayDrawer();
    setupReservationForm();
    setupGlobalKeys();

    renderCraftStage('ignite');
    renderMenuGrid();
    renderTray();
    renderSavedBooking();
  });
})();
