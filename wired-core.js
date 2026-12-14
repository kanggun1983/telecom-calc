/* 🧮 통신 3사 인터넷 · TV 위약금 — 상품표 · 산식 (계산기와 강CRM이 같이 써요)
   · 계산기: <script src="wired-core.js"> · 강CRM: /telecom-calc/wired-core.js (같은 사이트)
   · 상품 · 가격이 바뀌면 여기만 고치면 둘 다 바뀌어요 */
(function (g) {
  'use strict';
  const CARRIER_DATA = {
      SK: {
        name: 'SKT',
        color: '#ea580c',
        thresholdDays: 240, 
        baseDenominatorDays: 855, 
        tv2FullPlan: true,   // 📺 2026-12 SK 해지 조회: 2번째 TV · 셋톱 요금은 반값이어도 반환금은 1대분 정상 할인으로 · TV 결합 반환금은 1대분만
        vatExNet: true,   // 💸 SK 해지 문자 확인 (2026-11): 인터넷 · 와이파이(공유기) 반환금은 부가세 뺀 할인액으로 계산 · TV · 셋톱은 부가세 포함
        btnActive: 'border-orange-500 bg-orange-50 text-orange-600 shadow-sm',
        tvTitle: '📺 Btv & 셋톱박스 선택 (3년 약정)',
        bundleTitle: '📱 SK 결합할인 선택 (3년 약정)',
        bundles: [
          { id: 'sk_wire_only', group: 'current', noWirePenalty: true, name: '무선결합 미적용 (요즘우리집결합)', wireDisc: { 100: 2200, 500: 5500, 1000: 5500, 2500: 5500, 5000: 5500 }, mobileDisc: 0, desc: '인터넷(최대 -5,500원) + TV(-2,200원) 유선 결합할인 적용', default: true },
          { id: 'sk_family', group: 'current', name: '요즘 가족 결합 (유무선 결합)', noWirePenalty: true, wireDisc: { 100: 4400, 500: 11000, 1000: 13200, 2500: 13200, 5000: 13200 }, tvBundleDisc: 1100, mobileDisc: 0, mobileByLines: { 100: [3500, 7000, 18000, 18000, 18000], 500: [3500, 7000, 18000, 24000, 24000], 1000: [3500, 7000, 18000, 24000, 24000] }, desc: '인터넷 할인 (100M 4,400 · 500M 11,000 · 1G 13,200) + TV 있으면 1,100 · 휴대폰 할인은 결합 회선 수로 (휴대폰 요금에서)' },   // 2026-11-25 SK 청약 화면: 100M · 1G 인터넷 할인 · 휴대폰 회선 수별 합계 (500M 2회선 이상은 1G와 같다고 봄)   // 📺 2026-11 SK 청약 화면 확인 (500M): 인터넷 −11,000 · TV −1,100 · 모바일(라이트39) −3,500 — 100M · 1G 나눔은 예전 합계(4,400 · 13,200)에서 TV 1,100을 뺀 추정
          { id: 'sk_on_30', group: 'current', name: 'T끼리 온가족할인 (30년 이상 / 50%)', isRate: true, rate: 0.5, isPenaltyWaived: true, desc: '3년 약정 기준가의 50% 감면 (★결합할인 위약금 전액 면제)' },
          { id: 'sk_on_20', group: 'current', name: 'T끼리 온가족할인 (20~30년 / 30%)', isRate: true, rate: 0.3, isPenaltyWaived: true, desc: '3년 약정 기준가의 30% 감면 (★결합할인 위약금 전액 면제)' },
          { id: 'sk_on_10', group: 'current', name: 'T끼리 온가족할인 (10~20년 / 10%)', isRate: true, rate: 0.1, isPenaltyWaived: true, desc: '3년 약정 기준가의 10% 감면 (★결합할인 위약금 전액 면제)' },
          { id: 'sk_legacy_plan', group: 'legacy', name: '[구] 온가족플랜 (2회선 이상)', wireDisc: { 100: 5500, 500: 11110, 1000: 11110, 2500: 11110, 5000: 11110 }, mobileDisc: 0, desc: '인터넷 요금 정액 감면 (100M: -5,500원 / 500M·1G: -11,110원)' },
          { id: 'sk_legacy_free', group: 'legacy', name: '[구] 온가족프리 (1~4회선)', wireDisc: { 100: 3300, 500: 4400, 1000: 5500, 2500: 5500, 5000: 5500 }, mobileDisc: 3300, hasMobilePenalty: true, desc: '인터넷 할인(-3,300~5,500원) + 모바일 회선당 할인' },
          { id: 'sk_legacy_single', group: 'legacy', name: '[구] 한가족할인 (모바일 1회선)', wireDisc: { 100: 8800, 500: 13200, 1000: 13200, 2500: 13200, 5000: 13200 }, mobileDisc: 0, desc: '인터넷 요금 할인 (100M: -8,800원 / 500M: -13,200원)' },
          { id: 'sk_legacy_allfree', group: 'legacy', name: '[구] 온가족무료 (3회선 인터넷 무료)', wireDisc: { 100: 22000, 500: 22000, 1000: 22000, 2500: 22000, 5000: 22000 }, mobileDisc: 0, desc: '100M 인터넷 기본료 전액 감면 (-22,000원/월)' }
        ],
        tabs: [{ id: 'wifi', name: 'WIFI 결합형' }, { id: 'basic', name: '기본 인터넷' }],
        internet: {
          wifi: [
            { id: 'sk_w500m', name: '기가라이트인터넷 와이파이 (500M)', price: 34100, noContract: 59400, speed: 500, default: true },
            { id: 'sk_w100m', name: '광랜인터넷 와이파이 (100M)', price: 23100, noContract: 46200, speed: 100 },
            { id: 'sk_w1g', name: '기가인터넷 와이파이 (1G)', price: 39600, noContract: 64900, speed: 1000 },
            { id: 'sk_x2.5g', name: '기가프리미엄 X2.5', price: 44000, noContract: 71500, speed: 2500 },
            { id: 'sk_x5g', name: '기가프리미엄 X5', price: 55000, noContract: 77000, speed: 5000 }
          ],
          basic: [
            { id: 'sk_500m', name: '기가라이트 500M', price: 33000, noContract: 49500, speed: 500, default: true },
            { id: 'sk_100m', name: '광랜인터넷 100M', price: 22000, noContract: 36300, speed: 100 },
            { id: 'sk_1g', name: '기가인터넷 1G', price: 38500, noContract: 55000, speed: 1000 }
          ]
        },
        wifiHw: {
          wifi: [
            { id: 'band_giga', name: 'Giga WiFi (기본포함)', price: 0, noContract: 3300, default: true },
            { id: 'wifi7', name: 'Giga WiFi 7 (업그레이드)', price: 1100, noContract: 4400 },   // 📶 무약정 4,400 → 3년 약정 3,300 할인 = 1,100 (SK 가입 화면)
            { id: 'sk_old_giga_free', name: '[구] 기가 와이파이 (기본포함)', price: 0, noContract: 0 },
            { id: 'none', name: '공유기 미적용', price: 0, noContract: 0 }
          ],
          basic: [
            { id: 'band_giga', name: 'band Giga WiFi', price: 1100, noContract: 4400, default: true },
            { id: 'wifi7', name: 'Giga WiFi 7', price: 3300, noContract: 7700 },
            { id: 'sk_old_wifi', name: '[구] 일반 와이파이 (100M)', price: 1100, noContract: 3300 },
            { id: 'sk_old_giga', name: '[구] 기가 와이파이 (Giga)', price: 2200, noContract: 5500 },
            { id: 'sk_old_prem', name: '[구] 기가 와이파이 프리미엄', price: 5500, noContract: 13200 },
            { id: 'none', name: '공유기 미적용', price: 0, noContract: 0 }
          ]
        },
        tv: [
          { id: 'std', name: 'Btv 스탠다드 (235ch)', price: 15400, discountPrice: 13200, noContract: 22000, discount: 2200, default: true },
          { id: 'eco', name: 'Btv 이코노미 (183ch)', price: 12100, discountPrice: 9900, noContract: 18700, discount: 2200 },
          { id: 'all', name: 'Btv ALL (257ch)', price: 18700, discountPrice: 16500, noContract: 25300, discount: 2200 },
          { id: 'all_plus', name: 'B tv All + (257ch)', price: 24200, discountPrice: 22000, noContract: 31900, discount: 2200 },
          { id: 'none', name: 'Btv 미적용', price: 0, discountPrice: 0, noContract: 0, discount: 0 }
        ],
        stb: [
          { id: 'smart3', name: '스마트3 셋톱', price: 4400, noContract: 9900, default: true },
          { id: 'smart3_mini', name: 'Smart 3 mini', price: 4400, noContract: 8800 },
          { id: 'ai5', name: 'AI 5 셋톱', price: 7700, noContract: 12100 },
          { id: 'ai4_vision', name: 'AI 4 Vision', price: 8800, noContract: 13200 },
          { id: 'apple_tv', name: 'Apple TV 4K', price: 6600, noContract: 13200 },
          { id: 'uhd3', name: '[구] UHD3 셋톱', price: 4400, noContract: 8800 },
          { id: 'none', name: '셋톱 미적용', price: 0, noContract: 0 }
        ]
      },
      KT: {
        name: 'KT',
        color: '#dc2626',
        thresholdDays: 180, 
        baseDenominatorDays: 915, 
        btnActive: 'border-red-500 bg-red-50 text-red-600 shadow-sm',
        tvTitle: '📺 지니TV & 기가지니 셋톱 선택 (3년 약정)',
        bundleTitle: '📱 KT 결합할인 선택 (3년 약정)',
        bundles: [
          { id: 'kt_wire_only', group: 'current', name: '무선결합 미적용 (인터넷+TV 유선결합)', wireDisc: { 100: 5500, 500: 5500, 1000: 5500, 2500: 5500 }, mobileDisc: 0, desc: '인터넷 -5,500원 + TV 결합할인 적용', default: true },
          { id: 'kt_total', group: 'current', name: '총액 결합할인 (모바일 결합)', wireDisc: { 100: 8800, 500: 11000, 1000: 11000, 2500: 11000 }, noWirePenalty: true, mobileDisc: 0, desc: '인터넷 결합할인 (인터넷 요금에서): 슬림 8,800 · 베이직 · 에센스 · 프리미엄 11,000 (총액표 인터넷 할인 + 추가 결합 5,500) · 휴대폰 할인은 가족 월정액 합계로 따로' },   // 🩹 2026-12 product.kt.com 총액 결합할인 표: 인터넷 할인 5,500 (슬림 3,300 · 가족 합계 64,900원 이상이면 5,500) + 인터넷+모바일 추가 결합 5,500 · 모바일 할인은 가족 월정액 합계 구간 (5,500 · 16,610 · 22,110 · 27,610) — 예전엔 인터넷 할인 일부를 휴대폰 할인 칸에 넣었어요   // 🩹 2026-12 KT 결합서비스 이용약관(2025.7.1 시행) 할인반환금: '나. 유무선 결합'의 총액 결합 할인반환금 없음 · 2017.6.30 이후 유무선 결합은 모바일 결합 기간의 인터넷 결합할인도 반환금 없음 (TV 결합할인은 그대로)
          { id: 'kt_single', group: 'current', name: '프리미엄 싱글결합 (모바일 25% 전용)', wireDisc: { 100: 5500, 500: 5500, 1000: 5500, 2500: 5500 }, noWirePenalty: true, mobileDisc: 0, desc: '인터넷 유선 -5,500원 (모바일 청구서에서 월 25% 추가할인)' },   // 🩹 2026-12 KT 결합 약관(2025.7.1): 2017.6.30 이후 '유무선 결합'은 모바일이 결합된 기간의 인터넷 결합할인 반환금 없음 (프리미엄 싱글결합 = 유무선 결합 ④) · TV 결합할인 반환금은 그대로
          { id: 'kt_family_50', group: 'current', name: '패밀리 결합 (모회선 50% 할인)', isRate: true, rate: 0.5, isPenaltyWaived: true, desc: '3년 약정 기준가의 50% 감면 (★결합할인 위약금 면제)' },
          { id: 'kt_legacy_olleh', group: 'legacy', name: '[구] 인터넷 뭉치면올레 (2회선 이상)', wireDisc: { 100: 22000, 500: 27500, 1000: 27500, 2500: 27500 }, mobileDisc: 0, desc: '100M 인터넷 무료(-22,000원) / 500M(-27,500원 할인)' },
          { id: 'kt_legacy_lte', group: 'legacy', name: '[구] LTE 뭉치면올레', wireDisc: { 100: 5500, 500: 5500, 1000: 5500, 2500: 5500 }, mobileDisc: 5500, hasMobilePenalty: true, desc: '인터넷 -5,500원 + 모바일 요금제별 할인' },
          { id: 'kt_legacy_fam_wire', group: 'legacy', name: '[구] 우리가족무선결합 (모바일할인 전용)', wireDisc: { 100: 5500, 500: 5500, 1000: 5500, 2500: 5500 }, mobileDisc: 0, desc: '인터넷 유선결합 -5,500원 (모바일 청구서에서 정액할인)' }
        ],
        tabs: [{ id: 'kt_giga_wi', name: '기가 Wi 결합' }, { id: 'kt_safe_pkg', name: '안심인터넷 패키지' }, { id: 'kt_basic', name: '기본 인터넷' }],
        internet: {
          kt_giga_wi: [
            { id: 'kt_basic_wi', name: '인터넷 베이직 와이파이 (500M)', price: 34100, noContract: 55000, speed: 500, default: true },
            { id: 'kt_slim_wi', name: '인터넷 슬림 와이파이 (100M)', price: 23100, noContract: 48400, speed: 100 },
            { id: 'kt_ess_wi', name: '인터넷 에센스 와이파이 (1G)', price: 38500, noContract: 63800, speed: 1000 },
            { id: 'kt_prem_wi', name: '인터넷 프리미엄 와이파이 (2.5G)', price: 44000, noContract: 66000, speed: 2500 }
          ],
          kt_safe_pkg: [
            { id: 'kt_basic_s', name: '인터넷 베이직팩S (500M)', price: 34650, noContract: 49500, speed: 500, default: true },
            { id: 'kt_slim_s', name: '인터넷 슬림팩S (100M)', price: 23650, noContract: 42900, speed: 100 },
            { id: 'kt_ess_s', name: '인터넷 에센스팩S (1G)', price: 40150, noContract: 60500, speed: 1000 }
          ],
          kt_basic: [
            { id: 'kt_b_basic', name: '인터넷 베이직 (500M)', price: 33000, noContract: 46200, speed: 500, default: true },
            { id: 'kt_b_slim', name: '인터넷 슬림 (100M)', price: 22000, noContract: 39600, speed: 100 },
            { id: 'kt_b_ess', name: '인터넷 에센스 (1G)', price: 38500, noContract: 55000, speed: 1000 },
            { id: 'kt_b_slimplus', name: '인터넷 슬림플러스 (200M)', price: 30250, noContract: 41800, speed: 200 },
            { id: 'kt_b_prem', name: '인터넷 프리미엄 (2.5G)', price: 44000, noContract: 60500, speed: 2500 },
            { id: 'kt_b_premplus', name: '인터넷 프리미엄플러스 (5G)', price: 60500, noContract: 82500, speed: 5000 },
          ]
        },
        wifiHw: {
          kt_giga_wi: [
            { id: 'kt_ax', name: '기가 와이파이 홈 ax (기본포함)', price: 0, noContract: 4400, default: true },
            { id: 'kt_wifi7d', name: 'KT WiFi 7D (업그레이드)', price: 1100, noContract: 6600 },
            { id: 'kt_old_giga_free', name: '[구] 기가 와이파이 홈 (기본포함)', price: 0, noContract: 0 },
            { id: 'none', name: '공유기 미적용', price: 0, noContract: 0 }
          ],
          kt_safe_pkg: [
            { id: 'kt_ax', name: '기가 와이파이 홈 ax (기본포함)', price: 0, noContract: 4400, default: true },
            { id: 'kt_wifi7d', name: 'KT WiFi 7D (업그레이드)', price: 1100, noContract: 6600 },
            { id: 'none', name: '공유기 미적용', price: 0, noContract: 0 }
          ],
          kt_basic: [
            { id: 'kt_ax', name: '기가 와이파이 홈 ax', price: 2200, noContract: 4400, default: true },
            { id: 'kt_wifi7d', name: 'KT WiFi 7D', price: 3850, noContract: 6600 },
            { id: 'kt_old_wifi', name: '[구] 홈 와이파이 (100M)', price: 1100, noContract: 3300 },
            { id: 'kt_old_giga', name: '[구] 기가 와이파이 홈', price: 3300, noContract: 5500 },
            { id: 'kt_old_prem', name: '[구] 기가 와이파이 프리미엄', price: 5500, noContract: 11000 },
            { id: 'none', name: '공유기 미적용', price: 0, noContract: 0 }
          ]
        },
        tv: [
          { id: 'kt_disney_all_g', name: '지니 TV 디즈니+ 모든G (255ch/디즈니+)', price: 28100, discountPrice: 21500, noContract: 36630, discount: 6600 },
          { id: 'kt_all_g', name: '지니 TV 모든G (255ch/25만편VOD)', price: 23540, discountPrice: 19800, noContract: 28930, discount: 3740 },
          { id: 'kt_ess', name: '지니 TV 에센스 (268ch)', price: 20240, discountPrice: 16500, noContract: 25300, discount: 3740 },
          { id: 'kt_lite', name: '지니 TV 라이트 (242ch)', price: 15840, discountPrice: 13200, noContract: 19800, discount: 2640, default: true },
          { id: 'kt_basic', name: '지니 TV 베이직 (238ch)', price: 14740, discountPrice: 12100, noContract: 18150, discount: 2640 },
          { id: 'none', name: '미적용', price: 0, discountPrice: 0, noContract: 0, discount: 0 }
        ],
        stb: [
          { id: 'kt_g4', name: '기가지니4 셋톱', price: 6600, noContract: 11000, default: true },
          { id: 'kt_g3', name: '기가지니3 셋톱', price: 4400, noContract: 8800 },
          { id: 'kt_ga', name: '기가지니A 셋톱', price: 3300, noContract: 6600 },
          { id: 'kt_soundbar', name: '지니TV 사운드바', price: 8800, noContract: 13200 },
          { id: 'kt_uhd4', name: '일반 UHD4 셋톱', price: 4400, noContract: 8800 },
          { id: 'kt_g2', name: '[구] 기가지니2', price: 4400, noContract: 8800 },
          { id: 'none', name: '셋톱 미적용', price: 0, noContract: 0 }
        ]
      },
      LG: {
        name: 'LGU+',
        color: '#e11d48',
        thresholdDays: 240,
        baseDenominatorDays: 855,
        btnActive: 'border-rose-500 bg-rose-50 text-rose-600 shadow-sm',
        tvTitle: '📺 U+tv & 셋톱박스 선택 (3년 약정)',
        tv2NoDisc: true,
        tv2FullPlan: true,   // 📺 2026-11 할인상세내역 확인: 2번째 TV · 셋톱도 약정할인 · 셋톱 임대료 할인은 1대분 그대로 (50%는 '추가 할인'으로 따로) → 반환금은 1대분 할인으로   // 📺 2026-11 청구서 확인: 2번째 TV는 TV 결합할인(-2,200)이 없음 (1대분만)
        bundleTitle: '📱 LG 결합할인 선택 (3년 약정)',
        bundles: [
          { id: 'lg_wire_only', group: 'current', noWirePenalty: true, name: '무선결합 미적용 (인터넷+TV 유선결합)', wireDisc: { 100: 0, 200: 0, 500: 5500, 1000: 5500, 2500: 5500 }, mobileDisc: 0, desc: '인터넷 -5,500원 (500M 이상) + TV -2,200원 유선결합 할인 적용', default: true },
          { id: 'lg_cham', group: 'current', noWirePenalty: true, name: '참 쉬운 가족결합 (유무선 결합)', wireDisc: { 100: 5500, 200: 5500, 500: 9900, 1000: 13200, 2500: 13200 }, tvBundleDisc: 5500, tvBundleMinSpeed: 500, tvBundleName: 'TV 결합 인터넷 할인', mobileDisc: 0, desc: '인터넷 결합할인 100M · 200M 5,500 · 500M 9,900 · 1G 13,200 + TV 있으면 5,500 더 (500M 이상) (인터넷 요금에서) · 휴대폰 할인은 회선 수 · 요금제마다 달라서 따로' },   // 🩹 2026-12 LG 가입 화면: 인터넷 결합 할인액 9,900 (500M) · 모바일 결합 할인액 6,600 (2회선 지정할인) — 예전엔 9,900을 휴대폰 할인으로 넣었어요   // 🩹 2026-12-12 LG 청약 안내서: 인터넷 33,000 − 참쉬운 9,900 − TV 결합 시 5,500 = 17,600 (반환금엔 안 넣음 · LG 해지 조회 기준)
          { id: 'lg_together', group: 'current', noWirePenalty: true, name: 'U+투게더 결합', wireDisc: { 100: 0, 200: 0, 500: 11000, 1000: 11000, 2500: 11000 }, tvBundleDisc: 5500, tvBundleMinSpeed: 500, tvBundleName: 'TV 결합 인터넷 할인', mobileDisc: 0, desc: '인터넷 결합할인 500M 이상 11,000 + TV 있으면 5,500 더 (인터넷 요금에서) · 100M · 200M은 인터넷 할인 없음 · 휴대폰 할인은 인원 · 요금제마다 따로' },   // 🩹 2026-12 LG 가입 화면: 인터넷 결합 할인액 11,000 (500M 이상만) · 모바일 20,000 (2인 균등 10,000씩) — 예전엔 11,000을 휴대폰 할인으로 넣었어요   // 🩹 2026-12-14 LG 가입 화면 (프리미엄 안심 500M + 기본형 TV + UHD4): 인터넷 37,400 − TV 결합 5,500 − 투게더 11,000 = 20,900 · 결합 후 39,600 (반환금엔 안 넣음)
          { id: 'lg_legacy_home', group: 'legacy', name: '[구] 한방에Home (한방에홈 1/2)', wireDisc: { 100: 8800, 200: 8800, 500: 11000, 1000: 11000, 2500: 11000 }, mobileDisc: 0, desc: '인터넷 정액 감면 (100M: -8,800원 / 500M·1G: -11,000원)' },
          { id: 'lg_legacy_love', group: 'legacy', name: '[구] 가족무한사랑 (유무선 결합)', wireDisc: { 100: 5500, 200: 5500, 500: 5500, 1000: 5500, 2500: 5500 }, mobileDisc: 5500, hasMobilePenalty: true, desc: '인터넷 -5,500원 + 모바일 총액구간별 할인' },
          { id: 'lg_legacy_yo', group: 'legacy', name: '[구] 한방에yo (한방에YO)', wireDisc: { 100: 5500, 200: 5500, 500: 5500, 1000: 5500, 2500: 5500 }, mobileDisc: 0, desc: '인터넷 기본할인 유지 (모바일 청구서에서 회선당 할인)' }
        ],
        tabs: [
          { id: 'lg_basic', name: '기본상품' }, 
          { id: 'lg_prem_comp', name: '프리미엄 안심 보상' }, 
          { id: 'lg_prem_safe', name: '프리미엄 안심' }, 
          { id: 'lg_smart_giga', name: '스마트기가' }
        ],
        internet: {
          lg_basic: [
            { id: 'lg_b_500', name: '와이파이기본 기가 Slim안심 500M', price: 33000, noContract: 56100, speed: 500, default: true },
            { id: 'lg_b_100', name: '와이파이기본 광랜 안심 100M', price: 22000, noContract: 42900, speed: 100 },   // 2026-11 청구서 확인: 기본료 42,900 · 약정할인 -20,900
            { id: 'lg_b_200', name: '와이파이기본 안심 200M', price: 25300, noContract: 46200, speed: 200 },
            { id: 'lg_b_1g', name: '와이파이기본 기가 안심 1G', price: 38500, noContract: 64900, speed: 1000 },
            { id: 'lg_b_2_5g', name: '와이파이기본 2.5기가', price: 44000, noContract: 69300, speed: 2500 },
            { id: 'lg_b_2_5g_s', name: '와이파이기본 2.5기가 안심', price: 45100, noContract: 72600, speed: 2500 },
            { id: 'lg_b_5g', name: '와이파이기본 5기가', price: 58300, noContract: 80300, speed: 5000 },
          ],
          lg_prem_comp: [
            { id: 'lg_pc_500', name: '프리미엄 안심 보상 500M', price: 39600, noContract: 74800, speed: 500, default: true },
            { id: 'lg_pc_100', name: '프리미엄 안심 보상 100M', price: 27500, noContract: 51700, speed: 100 },
            { id: 'lg_pc_200', name: '프리미엄 안심 보상 200M', price: 30800, noContract: 63800, speed: 200 },   // 무약정 2026-11 매장 시스템 기본료 (예전 58300)
            { id: 'lg_pc_1g', name: '프리미엄 안심 보상 1G', price: 45100, noContract: 82500, speed: 1000 }   // 무약정 2026-11 매장 시스템 기본료 (예전 85800)
          ],
          lg_prem_safe: [
            { id: 'lg_ps_500', name: '프리미엄 안심 500M', price: 37400, noContract: 68200, speed: 500, default: true },   // 2026-11 청구서 확인: 기본료 68,200
            { id: 'lg_ps_100', name: '프리미엄 안심 100M', price: 25300, noContract: 56100, speed: 100 },   // 무약정 2026-11 매장 시스템 기본료 (예전 47300)
            { id: 'lg_ps_200', name: '프리미엄 안심 200M', price: 28600, noContract: 59400, speed: 200 },   // 무약정 2026-11 매장 시스템 기본료 (예전 53900)
            { id: 'lg_ps_1g', name: '프리미엄 안심 1기가', price: 42900, noContract: 78100, speed: 1000 }   // 무약정 2026-11 매장 시스템 기본료 (예전 81400)
          ],
          lg_smart_giga: [
            { id: 'lg_sg_500', name: '스마트기가 최대 500M', price: 35200, noContract: 63800, speed: 500, default: true },   // 무약정 2026-11 매장 시스템 기본료 (예전 58300)
            { id: 'lg_sg_1g', name: '스마트기가 최대 1G', price: 40700, noContract: 73700, speed: 1000 },   // 무약정 2026-11 매장 시스템 기본료 (예전 67100)
            { id: 'lg_sg_2_5g', name: '스마트기가 최대 2.5G', price: 47300, noContract: 81400, speed: 2500 }   // 무약정 2026-11 매장 시스템 기본료 (예전 75900)
          ]
        },
        wifiHw: {
          default: [
            { id: 'lg_wifi6_1', name: '기가WiFi6 1대 (기본제공)', price: 0, noContract: 3300, default: true },
            { id: 'lg_wifi_giga', name: '기가WiFi (기본제공)', price: 0, noContract: 3300 },
            { id: 'lg_wifi7_1', name: '기가WiFi7 (기본제공)', price: 0, noContract: 3300 },
            { id: 'lg_wifi6_2', name: '기가WiFi6 2대 (기본제공)', price: 0, noContract: 0 },
            { id: 'lg_wifi_spk', name: '기가WiFi + 스마트홈 스피커 (기본제공)', price: 0, noContract: 0 },
            { id: 'lg_wifi6_spk', name: '기가WiFi6 + 스마트홈 스피커 (기본제공)', price: 0, noContract: 0 },
            { id: 'lg_wifi_prem', name: '기가WiFi 프리미엄', price: 5500, noContract: 11000 },
            { id: 'lg_old_giga_free', name: '[구] 기가 와이파이 (무료)', price: 0, noContract: 0 },
            { id: 'lg_old_wifi', name: '[구] 일반 와이파이 (100M)', price: 1100, noContract: 4400 },
            { id: 'lg_old_giga', name: '[구] 기가 와이파이 (유료)', price: 2200, noContract: 5500 },
            { id: 'none', name: '공유기 미적용', price: 0, noContract: 0 }
          ]
        },
        tv: [
          { id: 'lg_prem', name: '프리미엄 TV (257ch)', price: 18700, discountPrice: 16500, noContract: 22000, discount: 2200, default: true },
          { id: 'lg_pass_prem', name: '프리미엄 방송패스 (257ch)', price: 24200, discountPrice: 22000, noContract: 27500, discount: 2200 },   // 📺 2026-12 LG 가입 화면 (3년 24,200 · 지상파 · JTBC 다시보기 무제한) · 무약정은 프리미엄과 같은 차이(3,300)로 추정
          { id: 'lg_pass_basic', name: '기본형 방송패스 (222ch)', price: 22000, discountPrice: 19800, noContract: 25300, discount: 2200 },   // 📺 2026-12 LG 가입 화면 (3년 22,000) · 무약정 추정
          { id: 'lg_adv', name: '고급형 TV (235ch)', price: 17600, discountPrice: 15400, noContract: 20900, discount: 2200 },
          { id: 'lg_basic', name: '기본형 TV (222ch)', price: 16500, discountPrice: 14300, noContract: 23100, discount: 2200 },   // 무약정 2026-11 매장 시스템 기본료 (예전 20900)
          { id: 'lg_tv_basic211', name: '베이직 TV (211ch)', price: 14300, discountPrice: 12100, noContract: 17600, discount: 2200 },
          { id: 'lg_eco', name: '실속형 TV (216ch)', price: 15400, discountPrice: 13200, noContract: 22000, discount: 2200 },   // 무약정 2026-11 매장 시스템 기본료 (예전 19800)
          { id: 'lg_old_std', name: '[구] 일반형 TV', price: 13090, discountPrice: 10890, noContract: 16390, discount: 2200 },
          { id: 'lg_old_basic', name: '[구] 보급형 TV', price: 10890, discountPrice: 8690, noContract: 14190, discount: 2200 },
          { id: 'none', name: 'U+tv 미적용', price: 0, discountPrice: 0, noContract: 0, discount: 0 }
        ],
        stb: [
          { id: 'lg_uhd4', name: '4K UHD4 셋톱', price: 4400, noContract: 9900, default: true },
          { id: 'lg_snd2', name: 'U+ TV 사운드바2', price: 8800, noContract: 14300 },
          { id: 'lg_snd_blk2', name: '사운드바 블랙2', price: 8800, noContract: 29700 },   // 2026-11 청구서 셋톱 2대 무약정 39,600 − UHD3 9,900 (약정 8,800은 LG 발표)
          { id: 'lg_snd_blk', name: '사운드바 블랙', price: 6600, noContract: 12100, alias: ['U+tv 사운드바'] },   // 매장 시스템 이름 'U+tv 사운드바 (6,600원)'
          { id: 'lg_uhd3', name: '[구] UHD3 셋톱', price: 4400, noContract: 9900 },
          { id: 'none', name: '셋톱 미적용', price: 0, noContract: 0 }
        ]
      }
    };
  const DAY_M = 30.4167;
  const OLD_RATE_TABLE = {
    LG: [[9, .85], [12, .80], [18, .30], [21, .25], [24, 0], [28, -.10], [32, -.25], [34, -.85], [36, -1.70]],
    KT: [[6, 1], [12, .70], [16, .35], [20, .25], [24, 0], [28, -.10], [32, -.25], [34, -.70], [36, -1.80]],
    SK: [[8, 1], [12, .90], [16, .35], [20, .10], [24, 0], [28, -.15], [32, -.50], [34, -.80], [36, -1.70]]
  };
  // 위약금5 ('23.9~11 개편 이후): 받은 할인 누적 · 기준일 지나면 남은 기간 비율
  function pen5(m, days, ck) {
    if (days <= 0 || m <= 0 || days >= 1095) return 0;
    const c = CARRIER_DATA[ck];
    const acc = (m / DAY_M) * days;
    return days <= c.thresholdDays ? acc : acc * (Math.max(0, 1095 - days) / c.baseDenominatorDays);
  }
  // 위약금4 ('16.04.01 ~ 개편 전): 구간별 할인액 × 반환율의 합
  function pen4(m, days, ck) {
    if (days <= 0 || m <= 0 || days >= 1095) return 0;
    const dd = m / DAY_M, tbl = OLD_RATE_TABLE[ck];
    let p = 0;
    for (let d = 1; d <= days; d++) {
      const mo = Math.ceil(d / DAY_M);
      p += dd * (tbl.find(([upTo]) => mo <= upTo) || tbl[tbl.length - 1])[1];
    }
    return Math.max(0, p);
  }
  // 위약금3 ('16.03.31 이전)
  function pen3(m, days, ck) {
    if (days <= 0 || m <= 0 || days >= 1095) return 0;
    const dd = m / DAY_M;
    if (ck === 'LG') return dd * days;
    if (days <= 365) return days * dd;
    if (days <= 730) return 365 * dd + (days - 365) * dd * 0.5;
    return 365 * dd + 365 * dd * 0.5;
  }
  function penalty(ptype, m, d, ck) { return ptype === '5' ? pen5(m, d, ck) : (ptype === '4' ? pen4(m, d, ck) : pen3(m, d, ck)); }
  const REFORM = { KT: '2023-09-08', SK: '2023-09-27', LG: '2023-11-01' };
  function autoPtype(ck, start) { const s = String(start || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; return s < '2016-04-01' ? '3' : (s < REFORM[ck] ? '4' : '5'); }
  function bundleDiscounts(bundle, intObj) {
    if (bundle.isRate && bundle.rate) return { wire: 0, mobile: Math.round(intObj.price * bundle.rate) };
    const sp = intObj.speed || 500;
    const wire = bundle.wireDisc ? (sp in bundle.wireDisc ? bundle.wireDisc[sp] : (bundle.wireDisc[500] || 0)) : 0;
    const mobile = bundle.mobileDiscSpeed ? (sp in bundle.mobileDiscSpeed ? bundle.mobileDiscSpeed[sp] : (bundle.mobileDiscSpeed[500] || 0)) : (bundle.mobileDisc || 0);   // 0원도 그대로 (예전엔 0이면 500M 값으로 바뀜)
    return { wire, mobile };
  }
  // 📺 결합에서 주는 TV 할인 (SK 요즘가족 1,100 · LG TV 결합 인터넷 할인 5,500은 500M 이상만 — 2026-12 LG 가입 화면 100M · 200M 0원)
  function tvBundleOf(bundle, intObj) {
    if (!bundle || !bundle.tvBundleDisc) return 0;
    if (bundle.tvBundleMinSpeed && (intObj && intObj.speed || 500) < bundle.tvBundleMinSpeed) return 0;
    return bundle.tvBundleDisc;
  }
  const dflt = (list) => (list || []).find(x => x.default) || (list || [])[0];
  const pd = (v) => { const [y, m, d] = String(v).split('-').map(Number); return new Date(y, m - 1, d); };
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  /* 강CRM 고객의 상품 이름(인터넷 · TV · 결합)으로 계산기 상품 고르기 — 못 찾으면 계산기 기본값 (matched로 알려줌) */
  function guess(ck, o) {
    const c = CARRIER_DATA[ck]; if (!c) return null;
    const it = String((o && o.internet) || ''), tvt = String((o && o.tv) || ''), cb = String((o && o.combo) || '');
    const sp = /2\.5\s*G|X2\.5/i.test(it) ? 2500 : (/5\s*G|X5|5기가/i.test(it) ? 5000 : (/1\s*G|1기가|기가인터넷|에센스|\b1000\s*M/i.test(it) && !/기가\s*라이트|기가\s*slim|500/i.test(it) ? 1000 : (/200\s*M/i.test(it) ? 200 : (/100\s*M|광랜|슬림/i.test(it) ? 100 : (/500|기가\s*라이트|베이직|slim/i.test(it) ? 500 : 0)))));
    const wantWifi = /와이파이|wi-?fi|wifi|\bWi\b/i.test(it);
    let tab = c.tabs[0].id;
    if (ck === 'LG') { if (/스마트\s*기가/.test(it)) tab = 'lg_smart_giga'; else if (/보상/.test(it)) tab = 'lg_prem_comp'; else if (/프리미엄/.test(it)) tab = 'lg_prem_safe'; else tab = 'lg_basic'; }
    else if (ck === 'KT') tab = /팩\s*S|안심/i.test(it) ? 'kt_safe_pkg' : (wantWifi || !it ? 'kt_giga_wi' : 'kt_basic');
    else tab = wantWifi || !it ? 'wifi' : 'basic';
    if (!c.internet[tab]) tab = c.tabs[0].id;
    const ilist = c.internet[tab];
    const ihit = sp ? ilist.find(x => x.speed === sp) : null, intObj = ihit || dflt(ilist);
    const wlist = c.wifiHw[tab] || c.wifiHw.default || c.wifiHw[Object.keys(c.wifiHw)[0]];
    const norm = (s) => String(s).replace(/\(.*?\)|\s|tv|TV|B\s*tv|지니|U\+|\[구\]/gi, '').toLowerCase();
    const tvs = c.tv.filter(x => x.id !== 'none');
    let tvObj = !tvt.trim() || /^(없음|-|해당없음|미적용)$/.test(tvt.trim()) ? (c.tv.find(x => x.id === 'none') || c.tv[0]) : null, tvHit = !!tvObj;
    /* 글에 나온 순서대로 (먼저 나온 게 주 TV · 다음이 추가 TV) — 이름이 긴 것 먼저 (사운드바 블랙2 ⊃ 사운드바 블랙) */
    const hitsIn = (t, list, nm) => { const out = []; let rest = t; list.map(x => ({ x, n: nm(x.name) })).filter(o => o.n).sort((a, b) => b.n.length - a.n.length).forEach(o => { let i = rest.indexOf(o.n); while (i >= 0) { out.push({ x: o.x, i }); rest = rest.slice(0, i) + '\u0000'.repeat(o.n.length) + rest.slice(i + o.n.length); i = rest.indexOf(o.n); } }); return out.sort((a, b) => a.i - b.i).map(o => o.x); };
    let tv2Obj = null;   // 괄호 안도 봐요: "프리미엄 (추가 베이직)"
    if (!tvObj) { const t = norm(tvt), th = hitsIn(norm(tvt.replace(/[()]/g, ' ')), tvs, norm); tvObj = th[0] || tvs.find(x => { const n = norm(x.name); return n && n.includes(t); }) || null; tvHit = !!tvObj; tv2Obj = th[1] || null; if (!tvObj) tvObj = dflt(c.tv); }
    const snorm = (s) => norm(s).replace(/셋톱(박스)?|셋탑(박스)?|4k/gi, '');
    const sh = tvObj.id === 'none' ? [] : hitsIn(snorm(tvt.replace(/[()]/g, ' ')), c.stb.filter(x => x.id !== 'none').flatMap(x => [x, ...(x.alias || []).map(a => ({ name: a, ref: x }))]), snorm).map(x => x.ref || x);   // alias: 다른 이름으로 적어도
    const stbObj = tvObj.id === 'none' ? (c.stb.find(x => x.id === 'none') || dflt(c.stb)) : (sh[0] || dflt(c.stb));
    const tvCount = /추가|2대|\+\s*1|두\s*대/.test(tvt) ? 2 : 1;   // 2대는 '추가 · 2대'라고 적었을 때만 ("실속형 → 프리미엄 변경"은 1대)
    if (tvCount === 1) tv2Obj = null; else if (!tv2Obj) tv2Obj = tvObj;
    const stb2Obj = tvCount === 2 ? (sh[1] || stbObj) : null;
    const KEYS = [[/요즘\s*가족/, 'sk_family'], [/온가족\s*할인|T끼리/, 'sk_on_10'], [/온가족\s*플랜/, 'sk_legacy_plan'], [/온가족\s*프리/, 'sk_legacy_free'], [/한가족/, 'sk_legacy_single'], [/온가족\s*무료/, 'sk_legacy_allfree'],
      [/총액/, 'kt_total'], [/싱글/, 'kt_single'], [/패밀리/, 'kt_family_50'], [/LTE\s*뭉치/, 'kt_legacy_lte'], [/뭉치면/, 'kt_legacy_olleh'], [/우리가족/, 'kt_legacy_fam_wire'],
      [/참\s*쉬운/, 'lg_cham'], [/투게더/, 'lg_together'], [/한방에\s*yo/i, 'lg_legacy_yo'], [/한방에/, 'lg_legacy_home'], [/가족\s*무한/, 'lg_legacy_love']];
    const k = KEYS.find(([re, id]) => re.test(cb) && c.bundles.some(b => b.id === id));
    const bundleObj = k ? c.bundles.find(b => b.id === k[1]) : dflt(c.bundles);
    return { carrier: ck, tab, intId: intObj.id, wifiId: (dflt(wlist) || {}).id, tvId: tvObj.id, stbId: stbObj.id, tvCount, tv2Id: tv2Obj ? tv2Obj.id : '', stb2Id: stb2Obj ? stb2Obj.id : '', bundleId: bundleObj.id,
      names: { internet: intObj.name, tv: tvObj.id === 'none' ? '' : tvObj.name + (tvCount === 2 && tv2Obj ? ` + 추가 ${tv2Obj.name}` : ''), stb: tvObj.id === 'none' ? '' : stbObj.name + (stb2Obj ? ` + 추가 ${stb2Obj.name}` : ''), bundle: bundleObj.name }, matched: { internet: !!ihit, tv: tvHit, stb: sh.length > 0, bundle: !!k } };
  }
  /* 위약금 대략값 — 계산기 화면 compute()와 같은 식 (해지 전체 · 사은품 · 직접입력 없음) */
  function estimate(o) {
    const ck = o.carrier, c = CARRIER_DATA[ck]; if (!c || !o.start) return null;
    const end = o.end || ymd(new Date());
    const diff = Math.round((pd(end) - pd(o.start)) / 86400000);
    const days = Math.max(1, Math.min(1095, diff));
    const tab = c.internet[o.tab] ? o.tab : c.tabs[0].id;
    const intObj = (c.internet[tab] || []).find(x => x.id === o.intId) || dflt(c.internet[tab]);
    const wl = c.wifiHw[tab] || c.wifiHw.default || c.wifiHw[Object.keys(c.wifiHw)[0]];
    const wifiObj = wl.find(x => x.id === o.wifiId) || dflt(wl);
    const tvObj = c.tv.find(x => x.id === o.tvId) || c.tv[0], stbObj = c.stb.find(x => x.id === o.stbId) || c.stb[0];
    const two = o.tvCount === 2;
    const t2 = c.tv.find(x => x.id === o.tv2Id) || tvObj, s2 = c.stb.find(x => x.id === o.stb2Id) || stbObj;   // 📺 추가 TV · 셋톱을 따로 (없으면 주 TV와 같은 것)
    const tv2 = { price: Math.round(t2.price * .5), noContract: Math.round(t2.noContract * .5), discount: c.tv2NoDisc ? 0 : Math.round((t2.discount || 0) * .5) }, stb2 = { price: Math.round(s2.price * .5), noContract: Math.round(s2.noContract * .5) };
    if (c.tv2FullPlan) { tv2.noContract = tv2.price + Math.max(0, t2.noContract - t2.price); stb2.noContract = stb2.price + Math.max(0, s2.noContract - s2.price); }
    const bundleObj = c.bundles.find(b => b.id === o.bundleId) || dflt(c.bundles);
    let base = intObj.price + wifiObj.price + tvObj.price + stbObj.price; if (two) base += tv2.price + stb2.price;
    let tvDisc = (tvObj.price > 0 && intObj.price > 0) ? (tvObj.discount || 0) : 0; if (two && tv2.price > 0) tvDisc += tv2.discount;
    const { wire, mobile } = bundleDiscounts(bundleObj, intObj);
    const tvB = (tvObj.price > 0 && intObj.price > 0) ? tvBundleOf(bundleObj, intObj) : 0;   // 📺 결합에서 주는 TV 할인 (SK 요즘가족 1,100 · 반환금엔 안 넣음)
    const monthly = Math.max(0, base - tvDisc - tvB - wire - mobile);
    const vx = c.vatExNet ? 1 / 1.1 : 1;   // 💸 SK: 인터넷 · 와이파이는 부가세 빼고
    const mIntPlan = Math.max(0, intObj.noContract - intObj.price) * vx;
    let mTvPlan = Math.max(0, tvObj.noContract - tvObj.price); if (two) mTvPlan += Math.max(0, tv2.noContract - tv2.price);
    const wPen = bundleObj.wirePen ? (bundleObj.wirePen[intObj.speed] ?? bundleObj.wirePen[500] ?? wire) : wire;   // 🩹 KT 총액: 반환금은 예전처럼 5,500 기준 (할인 칸만 옮김 · 반환금 확인 전)
    let mIntBund = (bundleObj.isPenaltyWaived || bundleObj.noWirePenalty) ? 0 : wPen; if (bundleObj.hasMobilePenalty) mIntBund += mobile;   // 2026-11 LG 해지 조회 2건: 인터넷 결합할인(-5,500)은 반환금에 없음
    const mTvBund = bundleObj.isPenaltyWaived ? 0 : (c.tv2FullPlan && two && tv2.price > 0 ? tvDisc - tv2.discount : tvDisc);   // 📺 SK 해지 조회: TV 결합 반환금은 1대분만
    const mWifi = Math.max(0, wifiObj.noContract - wifiObj.price) * vx; let mStb = Math.max(0, stbObj.noContract - stbObj.price); if (two) mStb += Math.max(0, stb2.noContract - stb2.price);
    const ptype = o.ptype || autoPtype(ck, o.start) || '5';
    // 📺 TV 약정 시작일이 따로면 (o.tvStart) TV 요금 · TV 결합 · 셋톱은 그 날짜로
    const tvDays = o.tvStart && /^\d{4}-\d{2}-\d{2}$/.test(o.tvStart) ? Math.max(1, Math.min(1095, Math.round((pd(end) - pd(o.tvStart)) / 86400000))) : days;
    const P = (m) => Math.round(penalty(ptype, m, days, ck)), PT = (m) => Math.round(penalty(ptype, m, tvDays, ck));
    const p = { internet: P(mIntPlan), tv: PT(mTvPlan), bundle: P(mIntBund) + PT(mTvBund), equip: P(mWifi) + PT(mStb) };
    const total = p.internet + p.tv + p.bundle + p.equip;
    const endD = pd(o.start); endD.setFullYear(endD.getFullYear() + 3);
    const usedM = Math.min(36, Math.round(days / DAY_M));
    return { carrier: ck, carrierName: c.name, ptype, days, tvDays, diff, usedM, remainM: Math.max(0, 36 - usedM), contractEnd: ymd(endD), monthly, p, total, badDate: diff < 0 };
  }
  /* ✏️ 매장에서 고친 상품 (강CRM 설정 → 유선 상품) — 기본표는 그대로 두고 고친 것 · 추가한 것만 덮어씀
     cfg = { items: { SK: { 'internet.wifi': [{ id, name, price, noContract, speed, hide }], 'wifiHw.wifi': [...], tv: [{ ..., discount }], stb: [...] } } } */
  const BASE = JSON.parse(JSON.stringify(CARRIER_DATA));
  const LIST_KEYS = ['internet', 'wifiHw', 'tv', 'stb'];
  function listOf(c, path) { const [a, t] = String(path || '').split('.'); if (!LIST_KEYS.includes(a)) return null; const L = t ? (c[a] && c[a][t]) : c[a]; return Array.isArray(L) ? L : null; }
  function applyCustom(cfg) {
    Object.keys(BASE).forEach(ck => { const c = CARRIER_DATA[ck], b = JSON.parse(JSON.stringify(BASE[ck])); LIST_KEYS.forEach(k => { c[k] = b[k]; }); });   // 늘 기본표에서 다시
    const items = (cfg && cfg.items) || {}, num = (v) => Math.max(0, Math.round(Number(v) || 0));
    Object.keys(items).forEach(ck => { const c = CARRIER_DATA[ck]; if (!c) return;
      Object.keys(items[ck] || {}).forEach(path => { const L = listOf(c, path), kind = String(path).split('.')[0]; if (!L) return;
        (items[ck][path] || []).forEach(x => { if (!x || !x.id) return; const i = L.findIndex(y => y.id === x.id);
          if (x.hide) { if (i >= 0 && L[i].id !== 'none' && L.length > 2) { const wasDefault = L[i].default; L.splice(i, 1); if (wasDefault && L[0]) L[0].default = true; } return; }
          const v = { name: String(x.name || (i >= 0 ? L[i].name : '') || '상품').slice(0, 60), price: num(x.price), noContract: num(x.noContract), custom: true };
          if (kind === 'tv') { v.discount = num(x.discount); v.discountPrice = Math.max(0, v.price - v.discount); }
          if (kind === 'internet') v.speed = Number(x.speed) > 0 ? Number(x.speed) : (i >= 0 ? L[i].speed : 500);
          if (i >= 0) Object.assign(L[i], v);
          else { const n = { id: String(x.id).slice(0, 40), ...v }, ni = L.findIndex(y => y.id === 'none'); if (ni >= 0) L.splice(ni, 0, n); else L.push(n); }
        });
      });
    });
    return CARRIER_DATA;
  }
  g.WiredCalc = { ver: '2026-12-14d', CARRIER_DATA, BASE, DAY_M, OLD_RATE_TABLE, penalty, autoPtype, bundleDiscounts, tvBundleOf, guess, estimate, applyCustom, listOf };
})(typeof window !== 'undefined' ? window : globalThis);
