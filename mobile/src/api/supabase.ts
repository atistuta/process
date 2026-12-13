// =====================================================================
//  SUPABASE İSTEMCİSİ — yapılandırılmamış olabilir    (FAZ 1 / native)
// ---------------------------------------------------------------------
//  NE: Supabase istemcisini env'den kurar. Anahtar yoksa KURMAZ ve
//  bunu dürüstçe söyler — uygulama çökmez, ekran "senkron kapalı" der.
//
//  NEDEN ANAHTAR YOK: Supabase projesi henüz açılmadı. Yol haritasında
//  Supabase'in işi FAZ 2 (listelerin cihazlar arası senkronu) ve FAZ 4
//  (Apple/Google ile giriş). FAZ 1'in işi yalnız BAĞLANTI NOKTASINI
//  kurmak. Sahte bir anahtar yazmak en kötü seçenek olurdu: kod
//  "yapılandırılmış" görünür, çalışma anında anlamsız 401'ler döner ve
//  teşhis saatler alır. Bu yüzden eksiklik AÇIKÇA modellendi.
//
//  NEDEN `null` DÖNÜYOR, ATMIYOR: modül yüklenirken `throw` etmek
//  uygulamayı ilk karede beyaz ekrana düşürürdü. Senkron, ürünün
//  ÇEKİRDEĞİ DEĞİL — skorlar motor API'den geliyor. Supabase yoksa
//  uygulama yerel verilerle çalışmaya devam etmeli.
//
//  OTURUM: 2026-12-13'ten beri kalıcı (AsyncStorage) — bkz. aşağıdaki
//  istemci notu ve `api/hesap.ts`.
//
//  Kurulum (anahtarlar geldiğinde): `mobile/.env.example`'ı
//  `mobile/.env.local` olarak kopyalayıp iki değeri doldur.
//  `.env*.local` git'te yok (mobile/.gitignore).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

/** İkisi de doluysa yapılandırılmış sayılır. Biri eksikse değil. */
export const isSupabaseConfigured: boolean = Boolean(url && anonKey);

/**
 * İstemci — yapılandırılmamışsa `null`. Doğrudan kullanmak yerine
 * `getSupabase()` tercih edilsin: oradaki ayrık birleşim, çağıranı
 * eksik yapılandırmayı ele almaya zorlar.
 */
// OTURUM KALICI (2026-12-13, giriş özelliği): native'de AsyncStorage,
// webde tarayıcının kendi localStorage'ı. Statik web dışa aktarımında
// (`window` yok) oturum tutulmaz — sunucu tarafında kullanıcı olmaz.
const tarayici = typeof window !== 'undefined';
const yerel = Platform.OS !== 'web';

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        storage: yerel ? AsyncStorage : undefined,
        persistSession: yerel || tarayici,
        autoRefreshToken: yerel || tarayici,
        // E-posta girişi 6 haneli KOD ile; URL'den oturum okunmaz.
        detectSessionInUrl: false,
      },
    })
  : null;

// Uygulama önplandayken jeton yenilensin, arka planda dursun
// (supabase-js'in React Native önerisi).
if (supabase && yerel) {
  AppState.addEventListener('change', (d) => {
    if (d === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}

export type SupabaseState =
  { ok: true; client: SupabaseClient } | { ok: false; reason: 'not-configured'; message: string };

/**
 * Senkron katmanına erişim. "Yapılandırılmadı" bir HATA değil, geçerli
 * bir durum — ekranlar bunu kendi boş durumlarında gösterir.
 */
export function getSupabase(): SupabaseState {
  if (supabase) return { ok: true, client: supabase };
  return {
    ok: false,
    reason: 'not-configured',
    message:
      'Cloud sync not configured — lists are kept on this device only. ' +
      'Sync will open in a later phase.',
  };
}
