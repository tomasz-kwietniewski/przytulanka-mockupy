/**
 * Przytulaki Sezon — nastrojowe akcenty 4 pór roku w tle sekcji hero (z-index: 1).
 *  - Wiosna: wyrastające z dołu sekcji trawki, listki i delikatne kwiatki kołyszące się na wietrze
 *  - Lato:   ciepłe, delikatnie mrugające słoneczko w górnym rogu + unoszące się puszki dmuchawca
 *  - Jesień: powoli kołyszące się opadające kolorowe listki
 *  - Zima:   leciutkie 6-ramienne śnieżynki powoli opadające w tle
 */

(function (global) {
  const PARTICLES = {
    lato: {
      count: 6,
      direction: 'rise',
      svgs: [
        '<svg viewBox="0 0 32 32"><g stroke="#D99B26" stroke-width="1.35" stroke-linecap="round" opacity="0.82"><line x1="16" y1="26" x2="16" y2="12"/><line x1="16" y1="12" x2="9" y2="7"/><line x1="16" y1="12" x2="13" y2="5"/><line x1="16" y1="12" x2="16" y2="4"/><line x1="16" y1="12" x2="19" y2="5"/><line x1="16" y1="12" x2="23" y2="7"/></g><circle cx="16" cy="26" r="1.9" fill="#EF7F1A"/></svg>',
        '<svg viewBox="0 0 32 32"><g stroke="#C88D20" stroke-width="1.25" stroke-linecap="round" opacity="0.72"><line x1="16" y1="25" x2="16" y2="13"/><line x1="16" y1="13" x2="10" y2="9"/><line x1="16" y1="13" x2="14" y2="7"/><line x1="16" y1="13" x2="18" y2="7"/><line x1="16" y1="13" x2="22" y2="9"/></g><circle cx="16" cy="25" r="1.6" fill="#F4C400"/></svg>',
      ],
    },
    jesien: {
      count: 7,
      direction: 'fall',
      svgs: [
        '<svg viewBox="0 0 32 32"><path d="M5 12 Q21 4 27 21 Q11 29 5 12 Z" fill="#EF7F1A"/><path d="M7 13 L23 20" stroke="#9A4512" stroke-width="1.5" stroke-linecap="round"/></svg>',
        '<svg viewBox="0 0 32 32"><path d="M8 6 Q26 10 22 26 Q6 22 8 6 Z" fill="#F4C400"/><path d="M10 9 L20 23" stroke="#A76B00" stroke-width="1.4" stroke-linecap="round"/></svg>',
        '<svg viewBox="0 0 32 32"><path d="M6 16 Q18 3 27 16 Q16 28 6 16 Z" fill="#D95D39"/><path d="M8 16 L24 16" stroke="#7A2E1A" stroke-width="1.4" stroke-linecap="round"/></svg>',
      ],
    },
    zima: {
      count: 10,
      direction: 'fall',
      svgs: [
        '<svg viewBox="0 0 32 32"><g stroke="#85C7F2" stroke-width="1.8" stroke-linecap="round"><line x1="16" y1="3" x2="16" y2="29"/><line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/><line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/><line x1="13" y1="7" x2="16" y2="10"/><line x1="19" y1="7" x2="16" y2="10"/><line x1="13" y1="25" x2="16" y2="22"/><line x1="19" y1="25" x2="16" y2="22"/></g></svg>',
        '<svg viewBox="0 0 28 28"><g stroke="#AED9F7" stroke-width="1.7" stroke-linecap="round"><line x1="14" y1="4" x2="14" y2="24"/><line x1="4" y1="14" x2="24" y2="14"/><line x1="7" y1="7" x2="21" y2="21"/><line x1="21" y1="7" x2="7" y2="21"/></g></svg>',
      ],
    },
  };

  // Wiosna: wyrastające z ziemi kwiatki, kępki trawy i młode drzewka po bokach
  const SPRING_MEADOW_SVG = `
    <svg class="p-spring-garden" viewBox="0 0 1000 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <!-- Delikatny pas wiosennej zieleni przy dolnej krawędzi -->
      <path d="M0 180 L0 158 Q250 144 500 156 Q750 166 1000 150 L1000 180 Z" fill="#82B900" opacity="0.16"/>

      <!-- Młode wiosenne drzewko z lewej strony -->
      <g class="p-sprout p-sprout--1" style="transform-origin: 68px 175px;">
        <path d="M68 175 Q66 135 68 102" stroke="#8C5A3C" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M68 128 Q54 118 48 110" stroke="#8C5A3C" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="68" cy="86" r="24" fill="#9FD33B" opacity="0.88"/>
        <circle cx="48" cy="96" r="17" fill="#82B900" opacity="0.82"/>
        <circle cx="86" cy="98" r="16" fill="#B6E159" opacity="0.85"/>
        <circle cx="58" cy="80" r="3.5" fill="#F5A9CB"/>
        <circle cx="78" cy="90" r="3.5" fill="#FFED00"/>
        <circle cx="70" cy="72" r="3" fill="#FFFFFF"/>
      </g>

      <!-- Kępka trawy + różowy kwiatek po lewej -->
      <g class="p-sprout p-sprout--2" style="transform-origin: 155px 175px;">
        <path d="M155 175 Q148 152 140 144" stroke="#82B900" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M155 175 Q162 150 172 144" stroke="#9FD33B" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M155 175 Q154 146 157 128" stroke="#6FA300" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="157" cy="121" r="5" fill="#EA76AC"/>
        <circle cx="163" cy="126" r="5" fill="#F090BB"/>
        <circle cx="159" cy="132" r="5" fill="#EA76AC"/>
        <circle cx="151" cy="127" r="5" fill="#F090BB"/>
        <circle cx="157" cy="127" r="4" fill="#FFED00"/>
      </g>

      <!-- Delikatny żółty kwiatek między Kaczuszką a Zajączkiem -->
      <g class="p-sprout p-sprout--3" style="transform-origin: 355px 176px;">
        <path d="M355 176 Q351 154 354 138" stroke="#7CB305" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M353 160 Q342 154 340 148 Q350 149 353 160 Z" fill="#9FD33B"/>
        <circle cx="354" cy="132" r="4.5" fill="#FFED00"/>
        <circle cx="360" cy="136" r="4.5" fill="#FFE047"/>
        <circle cx="356" cy="141" r="4.5" fill="#FFED00"/>
        <circle cx="348" cy="137" r="4.5" fill="#FFE047"/>
        <circle cx="354" cy="137" r="3.2" fill="#EF7F1A"/>
      </g>

      <!-- Kępka trawy i fioletowy kwiatek między Zajączkiem a Misiem -->
      <g class="p-sprout p-sprout--4" style="transform-origin: 650px 176px;">
        <path d="M650 176 Q644 156 638 150" stroke="#82B900" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M650 176 Q654 152 652 135" stroke="#6FA300" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <circle cx="652" cy="129" r="4.5" fill="#B57EDC"/>
        <circle cx="658" cy="133" r="4.5" fill="#C99CEB"/>
        <circle cx="654" cy="138" r="4.5" fill="#B57EDC"/>
        <circle cx="647" cy="134" r="4.5" fill="#C99CEB"/>
        <circle cx="652" cy="134" r="3.2" fill="#FFED00"/>
      </g>

      <!-- Kwiatek i trawka po prawej -->
      <g class="p-sprout p-sprout--5" style="transform-origin: 842px 175px;">
        <path d="M842 175 Q836 152 828 146" stroke="#9FD33B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <path d="M842 175 Q845 144 841 126" stroke="#6FA300" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        <circle cx="841" cy="120" r="5" fill="#F090BB"/>
        <circle cx="847" cy="124" r="5" fill="#EA76AC"/>
        <circle cx="843" cy="130" r="5" fill="#F090BB"/>
        <circle cx="835" cy="125" r="5" fill="#EA76AC"/>
        <circle cx="841" cy="125" r="3.8" fill="#FFED00"/>
      </g>

      <!-- Młode wiosenne drzewko z prawej strony -->
      <g class="p-sprout p-sprout--6" style="transform-origin: 932px 175px;">
        <path d="M932 175 Q935 138 932 106" stroke="#8C5A3C" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M932 132 Q946 122 952 114" stroke="#8C5A3C" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="932" cy="90" r="23" fill="#9FD33B" opacity="0.88"/>
        <circle cx="914" cy="100" r="16" fill="#B6E159" opacity="0.84"/>
        <circle cx="950" cy="99" r="17" fill="#82B900" opacity="0.82"/>
        <circle cx="924" cy="84" r="3.5" fill="#FFED00"/>
        <circle cx="942" cy="92" r="3.5" fill="#F5A9CB"/>
      </g>
    </svg>
  `;

  // Lato: ciepłe, mrugające/uśmiechnięte słoneczko w prawym górnym rogu
  const SUMMER_SUN_SVG = `
    <svg class="p-summer-sun" viewBox="0 0 140 140" aria-hidden="true">
      <circle cx="70" cy="70" r="58" fill="#FFED00" opacity="0.16" class="p-sun-halo"/>
      <g class="p-sun-rays" stroke="#EF7F1A" stroke-width="4.5" stroke-linecap="round" opacity="0.72">
        <line x1="70" y1="12" x2="70" y2="24"/>
        <line x1="70" y1="116" x2="70" y2="128"/>
        <line x1="12" y1="70" x2="24" y2="70"/>
        <line x1="116" y1="70" x2="128" y2="70"/>
        <line x1="29" y1="29" x2="38" y2="38"/>
        <line x1="102" y1="102" x2="111" y2="111"/>
        <line x1="111" y1="29" x2="102" y2="38"/>
        <line x1="38" y1="102" x2="29" y2="111"/>
      </g>
      <circle cx="70" cy="70" r="34" fill="#FFED00" stroke="#EF7F1A" stroke-width="3.5"/>
      <!-- Delikatne mrugające oczka i ciepły uśmiech słoneczka -->
      <g class="p-sun-face">
        <g class="p-sun-eyes" fill="#23284C">
          <circle cx="59" cy="66" r="3.2"/>
          <circle cx="81" cy="66" r="3.2"/>
        </g>
        <path d="M59 77 Q70 86 81 77" fill="none" stroke="#23284C" stroke-width="2.8" stroke-linecap="round"/>
      </g>
    </svg>
  `;

  // Jesień: opadłe, leżące już listki wzdłuż dolnej krawędzi
  const AUTUMN_GROUND_SVG = `
    <svg class="p-season-ground" viewBox="0 0 1000 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 90 L0 74 Q260 64 520 75 Q780 84 1000 70 L1000 90 Z" fill="#EF7F1A" opacity="0.1"/>
      <g opacity="0.88">
        <g transform="translate(52 68) rotate(-18) scale(0.95)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#EF7F1A"/>
          <path d="M2 9 L18 12" stroke="#9A4512" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <g transform="translate(94 74) rotate(22) scale(0.78)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#F4C400"/>
          <path d="M2 9 L18 12" stroke="#A76B00" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <g transform="translate(182 72) rotate(-8) scale(0.85)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#D95D39"/>
          <path d="M2 9 L18 12" stroke="#7A2E1A" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <g transform="translate(310 76) rotate(14) scale(0.75)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#F4C400"/>
        </g>
        <g transform="translate(352 70) rotate(-24) scale(0.88)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#EF7F1A"/>
          <path d="M2 9 L18 12" stroke="#9A4512" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <g transform="translate(598 73) rotate(11) scale(0.82)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#D95D39"/>
          <path d="M2 9 L18 12" stroke="#7A2E1A" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <g transform="translate(652 76) rotate(-14) scale(0.72)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#F4C400"/>
        </g>
        <g transform="translate(808 71) rotate(19) scale(0.92)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#EF7F1A"/>
          <path d="M2 9 L18 12" stroke="#9A4512" stroke-width="1.3" stroke-linecap="round"/>
        </g>
        <g transform="translate(866 75) rotate(-12) scale(0.8)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#D95D39"/>
        </g>
        <g transform="translate(928 67) rotate(26) scale(0.9)">
          <path d="M0 8 Q14 0 22 12 Q8 20 0 8 Z" fill="#F4C400"/>
          <path d="M2 9 L18 12" stroke="#A76B00" stroke-width="1.3" stroke-linecap="round"/>
        </g>
      </g>
    </svg>
  `;

  // Zima: miękka, nieregularna pierzynka ze śnieżnego puchu wzdłuż dolnej krawędzi
  const WINTER_SNOWDRIFT_SVG = `
    <svg class="p-season-ground p-winter-snow" viewBox="0 0 1000 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <!-- Tylna, chłodna warstwa zaspy (daje głębię i jest widoczna także na białym tle!) -->
      <path d="M0 96 L0 64 Q115 38 245 58 Q390 80 540 52 Q695 26 840 56 Q935 74 1000 48 L1000 96 Z" fill="#D6ECFA" opacity="0.72"/>
      <!-- Główna puszysta biała pierzynka -->
      <path d="M0 96 L0 70 Q95 52 215 68 Q340 84 480 62 Q620 42 765 68 Q890 86 1000 60 L1000 96 Z" fill="#F7FCFF"/>
      <!-- Subtelny lodowy kontur górnej krawędzi puchu -->
      <path d="M0 70 Q95 52 215 68 Q340 84 480 62 Q620 42 765 68 Q890 86 1000 60" fill="none" stroke="#B7DFF7" stroke-width="2.2" opacity="0.75"/>
      <!-- Drobne błyski w śniegu -->
      <circle cx="148" cy="76" r="2.2" fill="#B7DFF7" opacity="0.8"/>
      <circle cx="462" cy="75" r="2.5" fill="#B7DFF7" opacity="0.75"/>
      <circle cx="725" cy="79" r="2.1" fill="#B7DFF7" opacity="0.8"/>
      <circle cx="912" cy="78" r="2.3" fill="#B7DFF7" opacity="0.7"/>
    </svg>
  `;

  function detectSeason(date = new Date()) {
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const md = m * 100 + d;
    if (md >= 321 && md <= 620) return 'wiosna';
    if (md >= 621 && md <= 922) return 'lato';
    if (md >= 923 && md <= 1221) return 'jesien';
    return 'zima';
  }

  let activeSeason = detectSeason();

  function buildParticles(season) {
    const cfg = PARTICLES[season];
    if (!cfg) return '';
    const items = [];
    for (let i = 0; i < cfg.count; i++) {
      const leftPct = Math.round(((i * 37 + 9) % 88) + 6);
      const sizePx = 16 + ((i * 7) % 12);
      const durSec = (13 + ((i * 3.3) % 8)).toFixed(1);
      const delaySec = (-((i * 2.9) % 14)).toFixed(1);
      const swayPx = (i % 2 === 0 ? 1 : -1) * (14 + ((i * 9) % 22));
      const rotDeg = (i % 2 === 0 ? 1 : -1) * (18 + ((i * 17) % 36));
      const svg = cfg.svgs[i % cfg.svgs.length];
      items.push(
        `<span class="p-season-particle p-season-particle--${cfg.direction}" style="left:${leftPct}%;width:${sizePx}px;height:${sizePx}px;--dur:${durSec}s;--delay:${delaySec}s;--sway:${swayPx}px;--rot:${rotDeg}deg;">${svg}</span>`
      );
    }
    return items.join('');
  }

  function buildLayer(season) {
    let inner = '';
    if (season === 'wiosna') {
      inner = SPRING_MEADOW_SVG;
    } else if (season === 'lato') {
      inner = SUMMER_SUN_SVG + buildParticles('lato');
    } else if (season === 'jesien') {
      inner = AUTUMN_GROUND_SVG + buildParticles('jesien');
    } else if (season === 'zima') {
      inner = WINTER_SNOWDRIFT_SVG + buildParticles('zima');
    } else {
      return '';
    }
    return `<div class="p-season-layer p-season-layer--${season}" aria-hidden="true">${inner}</div>`;
  }

  // Zimowe przyprószenie śniegiem na konturach samych Przytulaków
  // Wstrzykiwane do poruszających się grup SVG, więc śnieg rusza się razem z główką, uszkami i łapkami!
  const SNOW_OVERLAYS = {
    kaczuszka: [
      {
        selector: '.k-body',
        markup: `
          <g class="p-snow-dust" aria-hidden="true">
            <!-- Puszysta czapeczka śniegu na czubku głowy -->
            <path d="M5620 2640 C5950 2020 6620 1760 7320 1770 C8020 1780 8640 2040 8980 2560
                     C8740 2720 8420 2560 8120 2660 C7780 2780 7520 2520 7180 2640
                     C6820 2770 6520 2540 6180 2680 C5920 2780 5720 2760 5620 2640 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="110" stroke-linejoin="round"/>
            <path d="M6220 2260 Q7300 1980 8420 2260" fill="none" stroke="#E2F3FF" stroke-width="120" stroke-linecap="round"/>
            <!-- Delikatny płatek na ogonku -->
            <path d="M3320 6980 C3460 6680 3980 6760 4260 7040 C4020 7260 3560 7260 3320 6980 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="95" stroke-linejoin="round"/>
            <!-- Odrobina puchu na górze skrzydełka -->
            <path d="M5580 7360 C6060 7000 6880 6980 7420 7220 C7240 7540 6820 7420 6440 7560 C6060 7680 5760 7580 5580 7360 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="95" stroke-linejoin="round"/>
            <!-- Drobne białe płatki śniegu na Kaczuszce -->
            <circle cx="6340" cy="3160" r="145" fill="#FFFFFF" stroke="#9CCDF2" stroke-width="55"/>
            <circle cx="8540" cy="3060" r="115" fill="#FFFFFF" stroke="#9CCDF2" stroke-width="50"/>
            <circle cx="10120" cy="3580" r="140" fill="#FFFFFF" stroke="#9CCDF2" stroke-width="55"/>
          </g>
        `,
      },
    ],
    krolik: [
      {
        selector: '.r-ear-left',
        markup: `
          <g class="p-snow-dust" aria-hidden="true">
            <!-- Śnieżny puch na czubku lewego ucha -->
            <path d="M4540 4360 C4860 4160 5460 4560 6060 5260 C6340 5620 6380 5980 6120 6080
                     C5820 6160 5660 5840 5380 5740 C5040 5620 4860 5300 4680 4940 C4520 4640 4440 4440 4540 4360 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="150" stroke-linejoin="round"/>
            <circle cx="6720" cy="6560" r="190" fill="#FFFFFF" stroke="#9CCDF2" stroke-width="70"/>
          </g>
        `,
      },
      {
        selector: '.r-ear-right',
        markup: `
          <g class="p-snow-dust" aria-hidden="true">
            <!-- Śnieżny puch na czubku prawego ucha -->
            <path d="M12380 2880 C12680 3020 12640 3680 12360 4420 C12140 4960 11840 5020 11680 4780
                     C11540 4560 11640 4320 11420 4180 C11200 4040 11260 3680 11580 3320 C11900 2960 12180 2780 12380 2880 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="150" stroke-linejoin="round"/>
            <circle cx="11040" cy="5360" r="195" fill="#FFFFFF" stroke="#9CCDF2" stroke-width="70"/>
          </g>
        `,
      },
      {
        selector: '.r-head',
        markup: `
          <g class="p-snow-dust" aria-hidden="true">
            <!-- Śnieżek na czubku główki i noska -->
            <path d="M9020 10020 C9460 9620 10340 9640 10940 9960 C10780 10340 10340 10200 9940 10340 C9540 10460 9180 10340 9020 10020 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="135" stroke-linejoin="round"/>
            <circle cx="12220" cy="10960" r="175" fill="#FFFFFF" stroke="#9CCDF2" stroke-width="65"/>
          </g>
        `,
      },
    ],
    misio: [
      {
        selector: '.m-head',
        markup: `
          <g class="p-snow-dust" aria-hidden="true">
            <!-- Śnieg na lewym uszku -->
            <path d="M5980 4680 C6060 4060 6620 3880 7260 4260 C7120 4620 6760 4520 6480 4720 C6220 4880 6020 4860 5980 4680 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="135" stroke-linejoin="round"/>
            <!-- Śnieg na czubku głowy -->
            <path d="M7760 4160 C8520 3740 10240 3680 11260 4040 C11060 4440 10540 4260 10020 4440
                     C9520 4600 9080 4280 8540 4460 C8140 4580 7840 4440 7760 4160 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="140" stroke-linejoin="round"/>
            <path d="M8460 4040 Q9560 3860 10680 4040" fill="none" stroke="#E2F3FF" stroke-width="130" stroke-linecap="round"/>
            <!-- Śnieg na prawym uszku -->
            <path d="M11520 3980 C11860 3560 12460 3640 12680 4180 C12480 4480 12160 4340 11920 4440 C11660 4540 11480 4260 11520 3980 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="135" stroke-linejoin="round"/>
            <circle cx="10720" cy="4940" r="165" fill="#FFFFFF" stroke="#9CCDF2" stroke-width="65"/>
          </g>
        `,
      },
      {
        selector: '.m-arm-left',
        markup: `
          <g class="p-snow-dust" aria-hidden="true">
            <path d="M4380 9360 C4780 8920 5540 9080 6120 9620 C5840 9960 5380 9760 4960 9820 C4580 9860 4320 9640 4380 9360 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="125" stroke-linejoin="round"/>
          </g>
        `,
      },
      {
        selector: '.m-arm-right',
        markup: `
          <g class="p-snow-dust" aria-hidden="true">
            <path d="M13160 9720 C13680 9320 14460 9340 14920 9720 C14720 10040 14280 9880 13860 9980 C13480 10060 13200 9960 13160 9720 Z"
                  fill="#FFFFFF" stroke="#9CCDF2" stroke-width="125" stroke-linejoin="round"/>
          </g>
        `,
      },
    ],
  };

  function getMascotType(svg) {
    if (svg.classList.contains('przytulak--kaczuszka')) return 'kaczuszka';
    if (svg.classList.contains('przytulak--krolik')) return 'krolik';
    if (svg.classList.contains('przytulak--misio')) return 'misio';
    return null;
  }

  function applySnowOnMascots(stage, isWinter) {
    stage.querySelectorAll('svg.przytulak .p-snow-dust').forEach((el) => el.remove());
    if (!isWinter) return;
    stage.querySelectorAll('svg.przytulak').forEach((svg) => {
      const type = getMascotType(svg);
      const specs = type && SNOW_OVERLAYS[type];
      if (!specs) return;
      specs.forEach(({ selector, markup }) => {
        const target = svg.querySelector(selector);
        if (!target) return;
        target.insertAdjacentHTML('beforeend', markup);
      });
    });
  }

  function renderAll(root = document) {
    root.querySelectorAll('[data-przytulak-season-stage]').forEach((stage) => {
      const old = stage.querySelector('.p-season-layer');
      if (old) old.remove();
      const forced = stage.dataset.przytulakSeasonStage;
      const season = forced && ['wiosna', 'lato', 'jesien', 'zima'].includes(forced) ? forced : activeSeason;
      if (!season) {
        delete stage.dataset.activeSeason;
        applySnowOnMascots(stage, false);
        return;
      }
      stage.dataset.activeSeason = season;
      stage.insertAdjacentHTML('afterbegin', buildLayer(season));
      applySnowOnMascots(stage, season === 'zima');
    });
  }

  function setSeason(season) {
    activeSeason = season === 'auto' ? detectSeason() : season === 'off' ? null : season;
    renderAll();
    return activeSeason;
  }

  global.PrzytulakiSezon = {
    detect: detectSeason,
    set: setSeason,
    get: () => activeSeason,
    init: renderAll,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => renderAll());
  } else {
    renderAll();
  }
  document.addEventListener('astro:page-load', () => renderAll());
})(window);
