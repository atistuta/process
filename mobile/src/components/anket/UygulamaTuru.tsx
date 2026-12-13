// =====================================================================
//  UYGULAMA TURU — ilk açılışta, anketten SONRA            (PROcess / native)
// ---------------------------------------------------------------------
//  NE: uygulamanın amacını ve okunuşunu sayfa sayfa anlatır: listeler ve
//  evren, hisse sayfası, TA / FA / gündem / makro skorlarının nasıl
//  okunacağı, keşif ve profil merceği. Sonda `turGorulduDepo` true yazılır.
//
//  NEDEN KAPI: anket gibi kök yerleşim `<Slot/>` yerine BU ekranı basıyor;
//  yeni rota ya da altıncı sekme yok. Profil > "App tour" bayrağı false
//  yazarak turu yeniden açar.
//
//  Metinler skorun NASIL OKUNACAĞINI anlatır; hiçbir hisse için "al/sat"
//  demez. Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/Metin';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { turGorulduDepo } from '@/api/depo';
import { Disclaimer, Dugme } from '@/components';
import { gutter, radius, space, type, useTheme } from '@/theme';

type Madde = { ad: string; acik: string };
type Sayfa = { ust: string; baslik: string; giris: string; maddeler: Madde[] };

const SAYFALAR: Sayfa[] = [
  {
    ust: 'WELCOME',
    baslik: 'PROcess reads the market for you — you decide.',
    giris:
      'PROcess pulls technicals, fundamentals, stock-specific news and the macro backdrop into one 0-100 score per stock, so you can see in seconds where a name stands and why.',
    maddeler: [
      { ad: 'Information tool', acik: 'Scores describe data. They are not buy or sell calls and never a promise of returns.' },
      { ad: 'US markets only', acik: 'NYSE and Nasdaq stocks and ETFs, with free-tier delayed data.' },
      { ad: 'Your profile', acik: 'The survey you just took sets your horizon and discovery lens. You can retake it in Profile.' },
    ],
  },
  {
    ust: 'STEP 1 · LISTS & UNIVERSE',
    baslik: 'Start by building your lists.',
    giris:
      'Nothing is followed by default. Add stocks you care about from Search, or from any stock page, into one or more lists.',
    maddeler: [
      { ad: 'Lists', acik: 'Group stocks your way: Watchlist, Dividend ideas, AI names… Each list holds up to a fixed number of stocks.' },
      { ad: 'Universe', acik: 'Every stock across all your lists, ranked by score. It is the pool Today, Discover and Analysis work on.' },
      { ad: 'Search', acik: 'Type a ticker (AAPL) or a company name and pick from the matches. "Search theme" finds stocks for an idea like "nuclear".' },
    ],
  },
  {
    ust: 'STEP 2 · THE SCORE',
    baslik: 'One score, four ingredients.',
    giris: 'Each stock gets a 0-100 score for your horizon. Tap any stock to see how it is built.',
    maddeler: [
      { ad: 'Technical (TA)', acik: 'Trend, momentum and volatility from price history. High = price action is strong for the chosen horizon.' },
      { ad: 'Fundamental (FA)', acik: 'Growth, margins, balance sheet and valuation from SEC filings. High = the business looks healthy and fairly priced.' },
      { ad: 'Stock news', acik: 'Recent headlines about the company, weighed by tone and freshness.' },
      { ad: 'Macro', acik: 'Rates, VIX, the dollar and sector rotation. It nudges scores up or down for the whole market.' },
    ],
  },
  {
    ust: 'STEP 3 · READING IT',
    baslik: 'How to read a score.',
    giris: 'Bands make the number quick to read. Always look at why, not only at the number.',
    maddeler: [
      { ad: '70 and above', acik: 'Most signals line up in the same direction. Check the risks section before acting.' },
      { ad: '40 to 70', acik: 'Mixed picture. Usually one ingredient pulls against the others — the breakdown shows which.' },
      { ad: 'Below 40', acik: 'Most signals point the other way for this horizon. It can still fit a different horizon.' },
      { ad: 'Missing data', acik: 'A dash (—) means we could not measure it. We never fill gaps with a guess.' },
    ],
  },
  {
    ust: 'STEP 4 · THE STOCK PAGE',
    baslik: 'Short sections, open what you need.',
    giris:
      'A stock page opens with the price, the score and the horizon picker. Everything else sits in titled sections you tap to expand.',
    maddeler: [
      { ad: 'Technical analysis', acik: 'Trend, momentum and volatility indicators behind the TA score.' },
      { ad: 'Fundamentals & valuation', acik: 'Growth, margins, debt and valuation ratios behind the FA score.' },
      { ad: 'Thesis, risk & levels', acik: 'Entry band, support and resistance drawn from data, plus your own notes.' },
      { ad: 'News & today\'s move', acik: 'Headlines about the company and what moved the price today.' },
      { ad: 'Dividends, events, ownership', acik: 'Earnings dates, dividends, institutions and insider trades.' },
    ],
  },
  {
    ust: 'STEP 5 · DAILY USE',
    baslik: 'Five tabs, one routine.',
    giris: 'A quick tour of where things live.',
    maddeler: [
      { ad: 'Lists', acik: 'Your lists and universe.' },
      { ad: 'Today', acik: 'Morning briefing, market news and the pulse of your universe.' },
      { ad: 'Discover', acik: 'Radar, screener, momentum and sectors — filtered by your profile lens.' },
      { ad: 'Analysis', acik: 'Compare stocks, keep a thesis notebook, check the calendar.' },
      { ad: 'Search', acik: 'Find any US stock or theme.' },
    ],
  },
];

export function UygulamaTuru({ onBitti }: { onBitti?: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const s = SAYFALAR[i];
  const son = i === SAYFALAR.length - 1;

  function bitir() {
    void turGorulduDepo.yaz(true);
    onBitti?.();
  }

  return (
    <View style={[styles.kab, { backgroundColor: colors.bg, paddingTop: insets.top + space.lg }]}>
      <View style={styles.noktalar} accessibilityLabel={'Page ' + (i + 1) + ' of ' + SAYFALAR.length}>
        {SAYFALAR.map((_, k) => (
          <View
            key={k}
            style={[styles.nokta, { backgroundColor: k === i ? colors.vurgu : colors.border, width: k === i ? 18 : 6 }]}
          />
        ))}
      </View>
      <ScrollView style={styles.akis} contentContainerStyle={styles.akisIc}>
        <Text style={[type.micro, { color: colors.vurgu }]}>{s.ust}</Text>
        <Text style={[type.title, { color: colors.text }]} accessibilityRole="header">
          {s.baslik}
        </Text>
        <Text style={[type.body, { color: colors.textDim }]}>{s.giris}</Text>
        <View style={styles.maddeler}>
          {s.maddeler.map((m) => (
            <View key={m.ad} style={[styles.madde, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Text style={[type.body, { color: colors.text }]}>{m.ad}</Text>
              <Text style={[type.small, { color: colors.textDim }]}>{m.acik}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.etek, { borderTopColor: colors.border, paddingBottom: insets.bottom + space.md }]}>
        <View style={styles.etekSatir}>
          {i > 0 ? (
            <Dugme label="Back" size="sm" variant="outline" tone="neutral" onPress={() => setI(i - 1)} />
          ) : (
            <Dugme label="Skip tour" size="sm" variant="outline" tone="neutral" onPress={bitir} />
          )}
          <View style={styles.bosluk} />
          <Dugme label={son ? 'Get started' : 'Next'} onPress={son ? bitir : () => setI(i + 1)} />
        </View>
        <Disclaimer />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kab: { flex: 1 },
  noktalar: { flexDirection: 'row', gap: 6, paddingHorizontal: gutter, paddingBottom: space.md },
  nokta: { height: 6, borderRadius: radius.pill },
  akis: { flex: 1 },
  akisIc: { paddingHorizontal: gutter, gap: space.sm, paddingBottom: space.lg },
  maddeler: { gap: space.sm, paddingTop: space.sm },
  madde: { borderWidth: 1, borderRadius: radius.md, padding: space.md, gap: 2 },
  etek: { borderTopWidth: 1, paddingHorizontal: gutter, paddingTop: space.md, gap: space.sm },
  etekSatir: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  bosluk: { flex: 1 },
});

// Bilgi amaçlıdır, yatırım tavsiyesi değildir.
