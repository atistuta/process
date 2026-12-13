// =====================================================================
//  BÖLÜM — detay sayfasının katlanır başlıklı bölümü  (2026-12-13)
// ---------------------------------------------------------------------
//  NE: Hisse sayfası tek uzun sütundu (15+ kart); cihaz testinde "gözü
//  çok yoruyor" bulundu. Kartlar konu başlıkları altında toplanır;
//  başlığa dokununca bölüm açılır.
//
//  NEDEN `Katlanir` DEĞİL: o, kart İÇİ satır grupları için küçük bir
//  başlık. Bu, sayfa düzeyinde büyük (20pt) bir bölüm başlığı.
//
//  İLK AÇILIŞA KADAR BAĞLANMAZ: kapalı bölümün kartları ağ turu atmaz.
//  Bir kez açıldıktan sonra kapatmak yalnız GİZLER — yeniden açınca
//  veri tekrar istenmez.
// =====================================================================

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/Metin';
import Svg, { Path } from 'react-native-svg';

import { radius, space, type, useTheme } from '@/theme';

export type BolumProps = {
  baslik: string;
  /** Kapalıyken içeride ne olduğunu söyleyen kısa satır. */
  ozet?: string;
  acikBaslangic?: boolean;
  children: ReactNode;
};

export function Bolum({ baslik, ozet, acikBaslangic = false, children }: BolumProps) {
  const { colors } = useTheme();
  const [acik, setAcik] = useState(acikBaslangic);
  const [baglandi, setBaglandi] = useState(acikBaslangic);

  return (
    <View style={styles.kok}>
      <Pressable
        onPress={() => {
          setBaglandi(true);
          setAcik((v) => !v);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: acik }}
        accessibilityLabel={baslik + (ozet ? ' — ' + ozet : '')}
        style={({ pressed }) => [
          styles.basa,
          { backgroundColor: pressed ? colors.bgPressed : colors.chip, borderColor: colors.border },
        ]}>
        <View style={styles.metin}>
          <Text style={[type.title, { color: colors.text }]}>{baslik}</Text>
          {ozet ? (
            <Text style={[type.small, { color: colors.textDim }]} numberOfLines={2}>
              {ozet}
            </Text>
          ) : null}
        </View>
        <Svg
          width={14}
          height={14}
          viewBox="0 0 14 14"
          style={{ transform: [{ rotate: acik ? '90deg' : '0deg' }] }}>
          <Path
            d="M5 2l5 5-5 5"
            stroke={colors.textDim}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </Pressable>
      {baglandi ? <View style={[styles.govde, !acik && styles.gizli]}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kok: { gap: space.md },
  basa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  metin: { flex: 1, gap: 2 },
  govde: { gap: 36 },
  gizli: { display: 'none' },
});
