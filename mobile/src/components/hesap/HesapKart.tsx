// =====================================================================
//  HESAP KARTI — profil ekranında giriş / çıkış / hesap silme
//                                                   (2026-12-13)
// ---------------------------------------------------------------------
//  Apple düğmesi Apple'ın KENDİ bileşeni (HIG zorunluluğu). E-posta:
//  adres → 6 haneli kod. Hesap silme iki adımlı onayla, kalıcı.
//  Supabase yapılandırılmamışsa kart HİÇ çizilmez (kimlik satırı
//  "yakında" der).
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import {
  appleIleGiris,
  appleKullanilabilir,
  cikisYap,
  epostaGecerli,
  epostaKoduDogrula,
  epostaKoduGonder,
  hesabiSil,
  type HesapSonuc,
  type Oturum,
} from '@/api/hesap';
import { Card } from '@/components/Card';
import { Dugme } from '@/components/Dugme';
import { Text, TextInput } from '@/components/Metin';
import { hitSlopMin, radius, space, type, useTheme } from '@/theme';

// E-posta kodu özel SMTP ister (Supabase varsayılanı kod göndermez ve
// yalnız ekip adreslerine yollar). SMTP kurulana dek kapalı; Apple yeter.
const EPOSTA_ACIK = process.env.EXPO_PUBLIC_AUTH_EMAIL === '1';

function onayla(baslik: string, metin: string, eylem: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(typeof window !== 'undefined' && window.confirm(baslik + '\n\n' + metin));
  }
  return new Promise((coz) =>
    Alert.alert(baslik, metin, [
      { text: 'Cancel', style: 'cancel', onPress: () => coz(false) },
      { text: eylem, style: 'destructive', onPress: () => coz(true) },
    ]),
  );
}

export function HesapKart({ oturum }: { oturum: Oturum }) {
  const { colors, name } = useTheme();
  const [apple, setApple] = useState(false);
  const [eposta, setEposta] = useState('');
  const [kod, setKod] = useState('');
  const [kodGitti, setKodGitti] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  const [hataMetni, setHataMetni] = useState<string | null>(null);

  useEffect(() => {
    let canli = true;
    void appleKullanilabilir().then((v) => canli && setApple(v));
    return () => {
      canli = false;
    };
  }, []);

  if (oturum.durum === 'kapali-yapilandirma' || oturum.durum === 'yukleniyor') return null;

  async function calistir(is: () => Promise<HesapSonuc>, basarida?: () => void) {
    setMesgul(true);
    setHataMetni(null);
    const s = await is();
    setMesgul(false);
    if (s.ok) basarida?.();
    else if (s.mesaj) setHataMetni(s.mesaj);
  }

  const alanStil = [
    styles.alan,
    type.body,
    { color: colors.text, backgroundColor: colors.bgElevated, borderColor: colors.border },
  ];
  const hataSatiri = hataMetni ? (
    <Text style={[type.small, { color: colors.negative }]} accessibilityLiveRegion="polite">
      {hataMetni}
    </Text>
  ) : null;

  if (oturum.durum === 'giris') {
    return (
      <Card title="Account" subtitle={oturum.eposta ?? 'Signed in with Apple'}>
        <Text style={[type.small, { color: colors.textDim }]}>
          Your watchlists still live on this device; cloud sync comes in a later update.
        </Text>
        <View style={styles.satir}>
          <Dugme
            label="Sign out"
            size="sm"
            variant="outline"
            tone="neutral"
            disabled={mesgul}
            onPress={() => void calistir(cikisYap)}
          />
          <Dugme
            label="Delete account"
            size="sm"
            variant="outline"
            tone="negative"
            disabled={mesgul}
            onPress={async () => {
              const evet = await onayla(
                'Delete account?',
                'Your account and sign-in data are permanently removed. This cannot be undone. Lists on this device are kept.',
                'Delete',
              );
              if (evet) await calistir(hesabiSil);
            }}
          />
        </View>
        {hataSatiri}
      </Card>
    );
  }

  // Hiç giriş yolu yoksa (web'de Apple yok + e-posta kapalı) kart çizilmez.
  if (!apple && !EPOSTA_ACIK) return null;

  return (
    <Card title="Sign in" subtitle="Optional. The app works fully without an account.">
      {apple ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
          buttonStyle={
            name === 'dark'
              ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
              : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
          }
          cornerRadius={radius.md}
          style={styles.apple}
          onPress={() => {
            if (!mesgul) void calistir(appleIleGiris);
          }}
        />
      ) : null}
      {!EPOSTA_ACIK ? null : !kodGitti ? (
        <View style={styles.satir}>
          <TextInput
            value={eposta}
            onChangeText={(t) => {
              setEposta(t);
              setHataMetni(null);
            }}
            placeholder="Email address"
            placeholderTextColor={colors.textFaint}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            returnKeyType="send"
            accessibilityLabel="Email address"
            style={alanStil}
          />
          <Dugme
            label="Send code"
            size="sm"
            disabled={mesgul || !epostaGecerli(eposta)}
            onPress={() => void calistir(() => epostaKoduGonder(eposta), () => setKodGitti(true))}
          />
        </View>
      ) : (
        <>
          <Text style={[type.small, { color: colors.textDim }]}>
            {'We sent a 6-digit code to ' + eposta.trim() + '.'}
          </Text>
          <View style={styles.satir}>
            <TextInput
              value={kod}
              onChangeText={(t) => {
                setKod(t.replace(/\D/g, '').slice(0, 8));
                setHataMetni(null);
              }}
              placeholder="Code"
              placeholderTextColor={colors.textFaint}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              accessibilityLabel="Sign-in code"
              style={alanStil}
            />
            <Dugme
              label="Verify"
              size="sm"
              disabled={mesgul || kod.length < 6}
              onPress={() =>
                void calistir(
                  () => epostaKoduDogrula(eposta, kod),
                  () => {
                    setKod('');
                    setKodGitti(false);
                  },
                )
              }
            />
          </View>
          <Dugme
            label="Use a different email"
            size="sm"
            variant="outline"
            tone="neutral"
            disabled={mesgul}
            onPress={() => {
              setKod('');
              setKodGitti(false);
              setHataMetni(null);
            }}
          />
        </>
      )}
      {hataSatiri}
      <Text style={[type.micro, { color: colors.textFaint }]}>
        We store only your sign-in email (Apple may hide it) to sign you in. No ads, no tracking.
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  alan: {
    flex: 1,
    minWidth: 160,
    minHeight: hitSlopMin,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
  },
  apple: { width: '100%', height: 46 },
});
