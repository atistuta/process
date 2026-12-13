// =====================================================================
//  HESAP — Apple / e-posta kodu ile giriş, çıkış, hesap silme
//                                                   (2026-12-13)
// ---------------------------------------------------------------------
//  NE: Supabase Auth üzerine ince katman. Ekran (`HesapKart`) yalnız bu
//  dosyayı çağırır; supabase-js ayrıntısı burada kalır.
//
//  E-POSTA = 6 HANELİ KOD (sihirli bağlantı DEĞİL): bağlantı uygulamaya
//  derin bağlantıyla dönmeyi ister; kod ise her cihazda aynı çalışır.
//  Supabase "Magic Link" şablonunda `{{ .Token }}` olmalı (bkz.
//  supabase/README.md).
//
//  HESAP SİLME (App Store 5.1.1(v)): `delete_account()` SQL fonksiyonu
//  (security definer) yalnız ÇAĞIRANIN kendi satırını siler —
//  `service_role` istemciye hiç gelmez, Vercel'e 13. fonksiyon eklenmez.
//
//  Listeler bu sürümde HÂLÂ cihazda; hesap yalnız kimlik. Senkron sonra.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import type { Session } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { supabase } from './supabase';

export type Oturum =
  | { durum: 'kapali-yapilandirma' }
  | { durum: 'yukleniyor' }
  | { durum: 'cikis' }
  | { durum: 'giris'; eposta: string | null; saglayici: string | null };

export type HesapSonuc = { ok: true } | { ok: false; mesaj: string };

function oturumdan(s: Session | null): Oturum {
  if (!s) return { durum: 'cikis' };
  const u = s.user;
  return {
    durum: 'giris',
    eposta: u.email ?? null,
    saglayici: (u.app_metadata?.provider as string | undefined) ?? null,
  };
}

/** Oturum durumunu dinler. Supabase yapılandırılmamışsa bunu söyler. */
export function useOturum(): Oturum {
  const [oturum, setOturum] = useState<Oturum>(
    supabase ? { durum: 'yukleniyor' } : { durum: 'kapali-yapilandirma' },
  );
  useEffect(() => {
    if (!supabase) return;
    let canli = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (canli) setOturum(oturumdan(data.session));
    });
    const { data } = supabase.auth.onAuthStateChange((_olay, s) => {
      if (canli) setOturum(oturumdan(s));
    });
    return () => {
      canli = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return oturum;
}

const YAPILANDIRILMADI: HesapSonuc = { ok: false, mesaj: 'Sign-in is not available yet.' };

function hata(e: unknown, yedek: string): HesapSonuc {
  const m = e && typeof e === 'object' && 'message' in e ? String((e as { message: unknown }).message) : '';
  return { ok: false, mesaj: m || yedek };
}

/** Apple ile giriş yalnız iOS'ta ve cihaz destekliyorsa. */
export async function appleKullanilabilir(): Promise<boolean> {
  if (Platform.OS !== 'ios' || !supabase) return false;
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch {
    return false;
  }
}

/** Apple kimlik jetonu → Supabase oturumu. İptal = sessiz `ok:false`. */
export async function appleIleGiris(): Promise<HesapSonuc> {
  if (!supabase) return YAPILANDIRILMADI;
  try {
    const kimlik = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      ],
    });
    if (!kimlik.identityToken) return { ok: false, mesaj: 'Apple did not return a sign-in token.' };
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: kimlik.identityToken });
    if (error) return hata(error, 'Apple sign-in failed.');
    return { ok: true };
  } catch (e) {
    const kod = e && typeof e === 'object' && 'code' in e ? (e as { code: unknown }).code : null;
    if (kod === 'ERR_REQUEST_CANCELED') return { ok: false, mesaj: '' };
    return hata(e, 'Apple sign-in failed.');
  }
}

const EPOSTA_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function epostaGecerli(eposta: string): boolean {
  return EPOSTA_RE.test(eposta.trim());
}

/** 6 haneli giriş kodu gönderir (hesap yoksa açılır). */
export async function epostaKoduGonder(eposta: string): Promise<HesapSonuc> {
  if (!supabase) return YAPILANDIRILMADI;
  if (!epostaGecerli(eposta)) return { ok: false, mesaj: 'Enter a valid email address.' };
  const { error } = await supabase.auth.signInWithOtp({
    email: eposta.trim(),
    options: { shouldCreateUser: true },
  });
  return error ? hata(error, 'Could not send the code.') : { ok: true };
}

export async function epostaKoduDogrula(eposta: string, kod: string): Promise<HesapSonuc> {
  if (!supabase) return YAPILANDIRILMADI;
  const temiz = kod.replace(/\D/g, '');
  if (temiz.length < 6) return { ok: false, mesaj: 'Enter the code from the email.' };
  const { error } = await supabase.auth.verifyOtp({ email: eposta.trim(), token: temiz, type: 'email' });
  return error ? hata(error, 'That code did not work.') : { ok: true };
}

export async function cikisYap(): Promise<HesapSonuc> {
  if (!supabase) return YAPILANDIRILMADI;
  const { error } = await supabase.auth.signOut();
  return error ? hata(error, 'Could not sign out.') : { ok: true };
}

/** Hesabı sunucudan kalıcı siler, sonra yerel oturumu kapatır. */
export async function hesabiSil(): Promise<HesapSonuc> {
  if (!supabase) return YAPILANDIRILMADI;
  const { error } = await supabase.rpc('delete_account');
  if (error) return hata(error, 'Could not delete the account.');
  await supabase.auth.signOut({ scope: 'local' });
  return { ok: true };
}
