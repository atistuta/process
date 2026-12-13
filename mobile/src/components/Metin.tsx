// =====================================================================
//  Metin — ölçek sınırlı Text / TextInput                  (PROcess / native)
// ---------------------------------------------------------------------
//  NE: react-native `Text` ve `TextInput`un birebir yerine geçen sarmalayıcı.
//  Tek fark: `maxFontSizeMultiplier` varsayılanı.
//
//  NEDEN: iOS "Larger Text" / Android yazı ölçeği 2-3 kata çıkabiliyor;
//  sınırsız ölçekte sabit genişlikli satırlar (fiyat, skor, çip) taşıyor ve
//  yazılar kayıyordu. 1.3 kat erişilebilirliği korur (Apple HIG'in "büyük"
//  kademelerini karşılar), yerleşimi bozmaz. Bir metin daha fazlasına izin
//  vermek isterse prop'u kendisi geçer.
//
//  React 19'da function bileşenlerde `defaultProps` yok; bu yüzden global
//  yama yerine ad ad içe aktarılan sarmalayıcı.
// =====================================================================

import { forwardRef } from 'react';
import {
  Text as RNText,
  TextInput as RNTextInput,
  type TextInputProps,
  type TextProps,
} from 'react-native';

const GIRIS_TABAN = { minWidth: 0 } as const;

/** Metin için üst ölçek. */
export const AZAMI_YAZI_OLCEGI = 1.3;

export const Text = forwardRef<RNText, TextProps>(function Text(props, ref) {
  return <RNText maxFontSizeMultiplier={AZAMI_YAZI_OLCEGI} {...props} ref={ref} />;
});

export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput(props, ref) {
  // minWidth 0: satır içindeki `flex: 1` alan, dar ekranda düğmeyi dışarı itmesin.
  return (
    <RNTextInput
      maxFontSizeMultiplier={AZAMI_YAZI_OLCEGI}
      {...props}
      style={[GIRIS_TABAN, props.style]}
      ref={ref}
    />
  );
});

// eslint-disable-next-line @typescript-eslint/no-redeclare
export type Text = RNText;
// eslint-disable-next-line @typescript-eslint/no-redeclare
export type TextInput = RNTextInput;
