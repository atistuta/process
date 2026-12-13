// =====================================================================
//  ANKET TANIMI — sekiz soru, kapalı küme                   (PROcess / native)
// ---------------------------------------------------------------------
//  NE: açılıştaki yatırım profili anketinin soruları, seçenekleri ve
//  Türkçe metinleri. Ekran (`components/anket/AnketEkrani.tsx`) bu
//  diziyi GEZİYOR; kendi içinde soru metni tutmuyor.
//
//  NEDEN VERİ, KOD DEĞİL: soru eklemek/çıkarmak ekranı değiştirmesin.
//  Sıra bu dizideki sıradır; "soru 3 / 7" sayacı dizinin uzunluğundan
//  geliyor — elle yazılmış bir sayı YOK (yanlış sayaç en sık kaçan hata).
//
//  ANKET v2 (2026-12-13, kullanıcı isteği): yaş + hedef + düşüş tepkisi
//  + vade yanıtlarından bir PROFİL ÖZETİ (temkinli/dengeli/atak, tarz,
//  vade) çıkıyor. Bu özet HİSSE SKORUNA GİRMEZ; yalnız Keşfet'te hangi
//  tema kısayollarının ve hangi örnek sembollerin ÖNCE gösterileceğini
//  seçen bir KEŞİF MERCEĞİ. Ekranda "bilgi amaçlı süzgeç, tavsiye
//  değil" diye yazıyor; al/sat cümlesi kurulmuyor.
//
//  TEMA ÇİPLERİ NEDEN SERBEST METİN: tema araması (`/api/theme`) serbest
//  metin alıyor; çipler bir KISAYOL, kapalı küme değil. Kullanıcının
//  kendi yazdığı tema da aynı alana giriyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import type {
  Profil,
  ProfilBildirim,
  ProfilDeneyim,
  ProfilDusus,
  ProfilHedef,
  ProfilPazar,
  ProfilTakip,
  ProfilVade,
  ProfilYas,
} from '@/api/depo';

/** Tek seçenek: kayıttaki değer + ekranda görünen cümle. */
export type AnketSecenek<T extends string> = {
  deger: T;
  label: string;
  /** Seçeneğin ne DEĞİŞTİRDİĞİ — vaat değil, ayar. `null` = not yok. */
  not: string | null;
};

/**
 * Tek soru. `alan` kaydın hangi alanına yazılacağını söylüyor; `cok`
 * çoktan seçmeli mi (dizi alanları) belirtiyor.
 */
export type AnketSoru =
  | {
      alan: 'deneyim';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilDeneyim>[];
    }
  | {
      alan: 'vade';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilVade>[];
    }
  | {
      alan: 'yas';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilYas>[];
    }
  | {
      alan: 'hedef';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilHedef>[];
    }
  | {
      alan: 'dusus';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilDusus>[];
    }
  | {
      alan: 'takip';
      cok: false;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilTakip>[];
    }
  | {
      alan: 'pazarlar';
      cok: true;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilPazar>[];
    }
  | {
      alan: 'temalar';
      cok: true;
      baslik: string;
      altBaslik: string;
      /** Serbest metin çipleri — kapalı küme DEĞİL (bkz. başlık). */
      cipler: readonly string[];
    }
  | {
      alan: 'bildirimler';
      cok: true;
      baslik: string;
      altBaslik: string;
      secenekler: readonly AnketSecenek<ProfilBildirim>[];
    };

/** Tema kısayolları — ekranın alt satırındaki çipler. */
export const ANKET_TEMA_CIPLERI: readonly string[] = [
  'AI',
  'Defense',
  'Healthcare',
  'Energy',
  'Banking',
  'Semiconductors',
];

export const ANKET_SORULAR: readonly AnketSoru[] = [
  {
    alan: 'yas',
    cok: false,
    baslik: 'Which age group are you in?',
    altBaslik: 'Time in the market changes how much volatility a plan can absorb.',
    secenekler: [
      { deger: 'y18', label: '18 – 29', not: null },
      { deger: 'y30', label: '30 – 44', not: null },
      { deger: 'y45', label: '45 – 59', not: null },
      { deger: 'y60', label: '60 or older', not: null },
    ],
  },
  {
    alan: 'hedef',
    cok: false,
    baslik: 'What is your main goal with stocks?',
    altBaslik: 'Pick the one closest to you. This sets your investor style.',
    secenekler: [
      { deger: 'koru', label: 'Protect what I have', not: 'Stability first, small swings.' },
      { deger: 'gelir', label: 'Regular income', not: 'Dividends and steady payers.' },
      { deger: 'denge', label: 'Balanced growth', not: 'Quality companies, moderate swings.' },
      { deger: 'buyume', label: 'Grow my capital', not: 'Growth companies, bigger swings.' },
      {
        deger: 'agresif',
        label: 'Maximum growth',
        not: 'Small and emerging companies, large swings accepted.',
      },
    ],
  },
  {
    alan: 'vade',
    cok: false,
    baslik: 'How long do you usually hold a stock?',
    altBaslik: 'This becomes your default horizon; the score opens in this window.',
    secenekler: [
      { deger: 'gunici', label: 'Hours (intraday)', not: 'The technical leg is not measured at this horizon.' },
      { deger: 'kisa', label: 'Days to a few weeks', not: 'Short horizon' },
      { deger: 'orta', label: 'A few months', not: 'Medium horizon' },
      { deger: 'uzun', label: 'A year or more', not: 'Long horizon' },
    ],
  },
  {
    alan: 'dusus',
    cok: false,
    baslik: 'Your portfolio drops 20% in a month. What do you do?',
    altBaslik: 'The most honest answer is the most useful one.',
    secenekler: [
      { deger: 'hepsi', label: 'Sell everything', not: null },
      { deger: 'birKismi', label: 'Sell some to sleep better', not: null },
      { deger: 'beklerim', label: 'Hold and wait', not: null },
      { deger: 'eklerim', label: 'Buy more at lower prices', not: null },
    ],
  },
  {
    alan: 'deneyim',
    cok: false,
    baslik: 'How long have you followed the market?',
    altBaslik: 'We use it to decide how much detail opens by default.',
    secenekler: [
      { deger: 'yeni', label: 'Just starting out', not: 'Sections open collapsed, with explanations.' },
      { deger: 'orta', label: 'A few years', not: null },
      { deger: 'deneyimli', label: 'Many years', not: 'Indicator breakdowns open expanded.' },
    ],
  },
  {
    alan: 'takip',
    cok: false,
    baslik: 'How often do you want to check in?',
    altBaslik: 'This sets the default alert frequency.',
    secenekler: [
      { deger: 'gunluk', label: 'Daily', not: null },
      { deger: 'haftalik', label: 'Weekly', not: null },
      { deger: 'aylik', label: 'Monthly', not: null },
    ],
  },
  // ABD pivotu: 'pazarlar' sorusu GİZLİ (yalnız ABD). Taslak varsayılanı
  // ['abd'] — AnketEkrani TASLAK_BOS. Alan şemada duruyor, silinmedi.
  {
    alan: 'temalar',
    cok: true,
    baslik: 'Your interests',
    altBaslik: 'We suggest these first in theme search. Pick as many as you like.',
    cipler: ANKET_TEMA_CIPLERI,
  },
  {
    alan: 'bildirimler',
    cok: true,
    baslik: 'What would you like to hear about?',
    altBaslik: 'Alert toggles start from this choice; we ask for permission later.',
    secenekler: [
      { deger: 'liste', label: 'News on stocks in my lists', not: null },
      { deger: 'gundem', label: 'Market news: rates, inflation, geopolitics', not: null },
    ],
  },
];

/** Soru sayısı — "soru n / N" sayacının TEK kaynağı. */
export const ANKET_SORU_SAYISI = ANKET_SORULAR.length;

/**
 * Bir sorunun kayıttaki yanıtı. Çoktan seçmelide dizi, teklide değer
 * ya da `null` (yanıtlanmadı — "boş" değil, YOK).
 */
export function anketYanit(profil: Profil, soru: AnketSoru): string | readonly string[] | null {
  switch (soru.alan) {
    case 'deneyim':
      return profil.deneyim;
    case 'vade':
      return profil.vade;
    case 'dusus':
      return profil.dusus;
    case 'yas':
      return profil.yas;
    case 'hedef':
      return profil.hedef;
    case 'takip':
      return profil.takip;
    case 'pazarlar':
      return profil.pazarlar;
    case 'temalar':
      return profil.temalar;
    case 'bildirimler':
      return profil.bildirimler;
  }
}

/** Kayıttaki kodun ekrandaki cümlesi — ham kod (ör. "kisa") basılmaz. */
export function anketEtiket(soru: AnketSoru, deger: string): string {
  if (soru.alan === 'temalar') return deger;
  const s = (soru.secenekler as readonly AnketSecenek<string>[]).find((x) => x.deger === deger);
  return s ? s.label : deger;
}

/** Soru yanıtlandı mı? "Devam" düğmesinin kapısı. */
export function anketYanitlandi(profil: Profil, soru: AnketSoru): boolean {
  const y = anketYanit(profil, soru);
  if (y == null) return false;
  return Array.isArray(y) ? y.length > 0 : true;
}

// ---------------------------------------------------------------------
//  PROFİL ÖZETİ + KEŞİF MERCEĞİ (anket v2)
//  Kural tablosu — hisse skoru DEĞİL, motor matematiği DEĞİL. Yalnız
//  "kullanıcı kendini nasıl tarif etti" özetini kurar. Eksik yanıtta
//  özet YOK (null) — uydurma sınıf basılmaz.
// ---------------------------------------------------------------------

export type ProfilRisk = 'temkinli' | 'dengeli' | 'atak';

export type KesifMercegi = {
  baslik: string;
  aciklama: string;
  /** Tema araması kısayolları (serbest metin, /api/theme). */
  temalar: readonly string[];
  /** Bu tarzla sık anılan örnek semboller — öneri değil, başlangıç noktası. */
  ornekler: readonly string[];
};

export type ProfilOzeti = {
  risk: ProfilRisk;
  riskEtiket: string;
  stilEtiket: string;
  vadeEtiket: string;
  vadeAciklama: string;
  /** Tek cümlelik özet — "sana şunu al" değil, kendi tarifin. */
  cumle: string;
  mercek: KesifMercegi;
};

const RISK_ETIKET: Record<ProfilRisk, string> = {
  temkinli: 'Conservative',
  dengeli: 'Balanced',
  atak: 'Aggressive',
};

const STIL_ETIKET: Record<ProfilHedef, string> = {
  koru: 'Capital preservation',
  gelir: 'Income & dividends',
  denge: 'Balanced quality',
  buyume: 'Growth',
  agresif: 'Maximum growth', // anket seçeneğiyle aynı ad; risk etiketi 'Aggressive' ile tekrar etmesin
};

const VADE_ETIKET: Record<ProfilVade, [string, string]> = {
  gunici: ['Intraday', 'Positions measured in hours.'],
  kisa: ['Short term', 'Days to a few weeks.'],
  orta: ['Medium term', 'A few months.'],
  uzun: ['Long term', 'A year or more.'],
};

const MERCEKLER: Record<string, KesifMercegi> = {
  temettu: {
    baslik: 'Dividend & income',
    aciklama: 'Steady payers and dividend-growth funds tend to match an income-first, lower-volatility profile.',
    temalar: ['Dividend growth', 'Dividend ETFs', 'Consumer staples'],
    ornekler: ['SCHD', 'VIG', 'JNJ', 'PG', 'KO'],
  },
  defansif: {
    baslik: 'Defensive & low volatility',
    aciklama: 'Low-volatility funds and defensive sectors tend to swing less than the broad market.',
    temalar: ['Utilities', 'Consumer staples', 'Healthcare'],
    ornekler: ['USMV', 'XLP', 'XLU', 'PG', 'JNJ'],
  },
  kalite: {
    baslik: 'Quality large caps',
    aciklama: 'Broad-market funds and profitable large companies sit between income and growth.',
    temalar: ['Quality stocks', 'Healthcare', 'Banking'],
    ornekler: ['SPY', 'VTI', 'MSFT', 'JPM', 'COST'],
  },
  buyume: {
    baslik: 'Growth leaders',
    aciklama: 'Large growth companies and tech funds tend to move more than the market in both directions.',
    temalar: ['AI', 'Semiconductors', 'Cloud software'],
    ornekler: ['QQQ', 'NVDA', 'MSFT', 'AMZN', 'META'],
  },
  kucukTeknoloji: {
    baslik: 'Small-cap & emerging tech',
    aciklama: 'Small and emerging tech companies carry the largest swings; they suit only long horizons with high loss tolerance.',
    temalar: ['Small-cap tech', 'Quantum computing', 'Space'],
    ornekler: ['IWM', 'ARKK', 'IONQ', 'RKLB', 'PLTR'],
  },
  momentum: {
    baslik: 'Short-term movers',
    aciklama: 'At short horizons price action and news matter more than fundamentals. See Discover › Momentum.',
    temalar: ['Momentum stocks', 'Earnings movers'],
    ornekler: ['SPY', 'QQQ', 'TSLA', 'NVDA', 'AMD'],
  },
};

const PUAN_DUSUS: Record<ProfilDusus, number> = { hepsi: 0, birKismi: 1, beklerim: 2, eklerim: 3 };
const PUAN_HEDEF: Record<ProfilHedef, number> = { koru: 0, gelir: 1, denge: 2, buyume: 3, agresif: 4 };
const PUAN_VADE: Record<ProfilVade, number> = { gunici: 1, kisa: 0, orta: 1, uzun: 2 };
const PUAN_YAS: Record<ProfilYas, number> = { y18: 2, y30: 2, y45: 1, y60: 0 };

/**
 * Yanıtlardan profil özeti. `dusus`, `hedef`, `vade` yoksa `null`
 * (eski v1 kayıtları dahil) — ekran "anketi yenile" der.
 */
export function profilOzeti(p: Profil): ProfilOzeti | null {
  if (p.dusus == null || p.hedef == null || p.vade == null) return null;
  const toplam =
    PUAN_DUSUS[p.dusus] +
    PUAN_HEDEF[p.hedef] +
    PUAN_VADE[p.vade] +
    (p.yas ? PUAN_YAS[p.yas] : 1) +
    (p.deneyim === 'yeni' || p.deneyim == null ? 0 : 1);
  let risk: ProfilRisk = toplam <= 4 ? 'temkinli' : toplam <= 8 ? 'dengeli' : 'atak';
  // Düşüşte "hepsini satarım" diyen için kayıp toleransı tavandır.
  if (p.dusus === 'hepsi') risk = 'temkinli';
  else if (p.dusus === 'birKismi' && risk === 'atak') risk = 'dengeli';

  let anahtar: keyof typeof MERCEKLER;
  if (p.vade === 'gunici' || p.vade === 'kisa') anahtar = 'momentum';
  else if (p.hedef === 'gelir') anahtar = 'temettu';
  else if (p.hedef === 'koru' || risk === 'temkinli') anahtar = p.vade === 'uzun' ? 'temettu' : 'defansif';
  else if (p.hedef === 'agresif' && risk === 'atak') anahtar = 'kucukTeknoloji';
  else if (p.hedef === 'buyume' && risk === 'atak' && p.vade === 'uzun' && (p.yas === 'y18' || p.yas === 'y30'))
    anahtar = 'kucukTeknoloji';
  else if (p.hedef === 'buyume' || p.hedef === 'agresif') anahtar = 'buyume';
  else anahtar = 'kalite';

  const [vadeEtiket, vadeAciklama] = VADE_ETIKET[p.vade];
  const riskEtiket = RISK_ETIKET[risk];
  const stilEtiket = STIL_ETIKET[p.hedef];
  return {
    risk,
    riskEtiket,
    stilEtiket,
    vadeEtiket,
    vadeAciklama,
    cumle:
      'You described yourself as ' + (/^[aeiou]/i.test(riskEtiket) ? 'an ' : 'a ') +
      riskEtiket.toLowerCase() +
      ' investor focused on ' +
      stilEtiket.toLowerCase() +
      ', with ' + (/^[aeiou]/i.test(vadeEtiket) ? 'an ' : 'a ') +
      vadeEtiket.toLowerCase() +
      ' horizon.',
    mercek: MERCEKLER[anahtar],
  };
}

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
