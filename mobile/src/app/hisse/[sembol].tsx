// =====================================================================
//  /hisse/[sembol] — hisse detay ekranı              (FAZ 3 / native)
// ---------------------------------------------------------------------
//  NE: tek hissenin tam künyesi: başlık şeridi (sembol · pazar · fiyat ·
//  bileşke skor), 📈 teknik, 📊 temel, 📓 tez ve ⚖️ risk/ödül kartları —
//  beşi TEK `fetchAnalyze` turundan. Altıncı kart 🕰️ geçmiş ölçümü
//  (`/api/backtest`) ve metal sembollerinde 🏷️ değer ölçümü
//  (`/api/deger`) KENDİ uçlarını çağırıyor; gerekçeleri kartlarında.
//
//  NEDEN AYRI ROTA, SEKME DEĞİL: webdeki hisse sayfasının karşılığı bu.
//  Listeler/Arama/Fırsatlar ekranlarının her biri "bir sembole git"
//  diyecek; hedefin paylaşılabilir bir adresi (`/hisse/AAPL`) olması
//  gerek. Sekme olsaydı derin bağlantı (push bildirimi → hisse) sekme
//  durumuna bağlı kalırdı.
//
//  NEDEN TEK İSTEK: `analyze` ucu sözleşme gereği score ⊂ recommend ⊂
//  analyze kümelemesini TEK kayıtta döndürüyor (api/types.ts). Beş kart
//  için beş istek atmak aynı veriyi beş kez ölçmek, dahası kartların
//  farklı turlardan beslenip birbiriyle çelişmesi olurdu.
//
//  VADE ARTIK SEÇİLEBİLİR (eski not düştü): bu ekran vadeyi 'orta'ya
//  SABİTLİYORDU ve gerekçesi "vade seçici Analiz sekmesinin işi"
//  diyordu. Ölçüldü: motor DÖRT pencere taşıyor (gunici · kisa · orta ·
//  uzun, `api/_ayar.js` VADELER) ve `/api/analyze` ile `/api/backtest`
//  ikisi de `vade` alıyor — sabit değer, motorun üç penceresini
//  ekrandan tamamen siliyordu. Seçici `VadeSecici` komponenti, cümlesi
//  `lib/sozluk.ts`; VARSAYILAN HÂLÂ 'orta'.
//
//  ÖNBELLEK ANAHTARI VADEYİ TAŞIYOR: `useIstek` anahtarı çıplak
//  `sembol` idi. Vade eklenince anahtar genişletilmek ZORUNDAYDI —
//  yoksa vade değiştirildiğinde önceki vadenin önbellekli satırı
//  basılır ve ekran yeni vadeyi gösterdiğini SANIRDI.
//
//  'gunici' vadede teknik ayak koşmaz ve plan `null` gelir; ekran bunu
//  dürüstçe söylüyor (RiskOdulKart) ve seçicinin altındaki not da
//  söylüyor — boş kart arıza sanılmasın.
//
//  NEDEN `ScreenShell`: zorunlu yasal uyarıyı (`Disclaimer`) ekranın en
//  altında kendisi basıyor; burada elle yerleştirmek, bir gün uyarının
//  metni değiştiğinde iki yeri aynı tutma borcu demekti.
//
//  ── `.IS` GERİ KAZANIMI (ÖLÇÜLDÜ 2026-10-25, üretim) ──
//  Uç noktalar BIST satırını sonek SİLEREK döndürüyor: takip listesi
//  `THYAO.IS` tutarken `/api/recommend` ve `/api/analyze` `sym:"THYAO"`
//  + `market:"BIST"` veriyor. Çıplak sembolle geri sormak AYNI ŞEY
//  DEĞİL — ölçüldü:
//    /api/analyze?symbols=THYAO     -> market US   · ta null · fa null · tam false
//    /api/analyze?symbols=THYAO.IS  -> market BIST · ta 29.390464 · fa 62.340295 · tam true
//  Yani sekmelerden gelen `sym` ile istek atmak BIST hisselerinde BOŞ
//  bir detay ekranı açıyordu. Çözüm burada, TEK yerde: gelen sembolü
//  kullanıcının listesindeki yazımına geri eşliyoruz (dört çağrı
//  yerinin her birine ayrı yama atmak, beşincisi eklendiğinde yine
//  sessizce bozulurdu).
//
//  BU EŞLEŞTİRME HESAP DEĞİL: bir sonek karşılaştırması. Hiçbir sayıya
//  dokunulmuyor, hangi pazarın doğru olduğuna da BU ekran karar
//  vermiyor — kararı veren liste (kullanıcının yazımı) ya da çağıranın
//  bildirdiği `pazar`. Eşleşme yoksa sembol OLDUĞU GİBİ gidiyor;
//  uydurulmuş bir sonek eklenmiyor.
//
//  BURADA HESAP YOK: ekran yalnız sembolü büyük harfe çeviriyor, liste
//  yazımına eşliyor ve kayıdı kartlara dağıtıyor; hiçbir sayıya
//  dokunmuyor.
//
//  Bilgi amaçlıdır, yatırım tavsiyesi değildir.
// =====================================================================

import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import {
  VARSAYILAN_ARALIK,
  fetchAnalyze,
  fetchChart,
  useIstek,
  useListe,
  type AnalyzeRow,
  type Aralik,
  type Vade,
} from "@/api";
import {
  Card,
  Durum,
  FiyatGrafigi,
  ScreenShell,
  VadeSecici,
  VeriYok,
} from "@/components";
import {
  BacktestKart,
  Bolum,
  DegerKart,
  DegisimKart,
  AnalizKahramani,
  DetayBasligi,
  EtiketSeridi,
  GrahamKart,
  DetayEylemler,
  HaberKart,
  HareketKart,
  IceridenKart,
  KatalizorKart,
  RejimKart,
  SahiplerKart,
  SirketKart,
  RiskOdulKart,
  TeknikKart,
  TemelKart,
  TemettuKart,
  TezKart,
  degerTuruOf,
} from "@/components/detay";

/** Sembolün sonek'siz gövdesi — YALNIZ karşılaştırma için. */
function anahtar(sym: string): string {
  const s = String(sym).trim().toUpperCase();
  return s.endsWith(".IS") ? s.slice(0, -3) : s;
}

export default function HisseDetayScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ sembol?: string; pazar?: string }>();
  const liste = useListe();

  // Rota parçası diziye de dönüşebilir (expo-router sözleşmesi); tek
  // dizgi değilse sembol YOK sayılır — yarım bir istek atılmaz.
  const sembol = useMemo(() => {
    const ham = typeof params.sembol === "string" ? params.sembol.trim() : "";
    if (!ham) return null;
    const buyuk = ham.toUpperCase();
    // Zaten sonekliyse dokunulmuyor.
    if (buyuk.endsWith(".IS")) return buyuk;
    // 1) Listede aynı gövdeyle bir kayıt varsa KULLANICININ yazımı kazanır.
    const eslesen = liste.find((l) => anahtar(l) === buyuk);
    if (eslesen) return eslesen;
    // 2) Liste bilmiyorsa (Arama sonucu) çağıranın bildirdiği pazara bak.
    if (
      typeof params.pazar === "string" &&
      params.pazar.toUpperCase() === "BIST"
    ) {
      return buyuk + ".IS";
    }
    return buyuk;
  }, [params.sembol, params.pazar, liste]);

  // VARSAYILAN 'orta' KORUNDU: eski davranış seçim yapılmadığında
  // birebir aynı. Vade bu ekranın durumu — kart değil ekran soruyor.
  const [vade, setVade] = useState<Vade>("orta");

  const cagri = useCallback(
    (signal: AbortSignal) =>
      fetchAnalyze(sembol ? [sembol] : [], { vade, signal }),
    [sembol, vade],
  );
  // ANAHTAR VADEYİ TAŞIYOR: çıplak `sembol` anahtarı vade değişince
  // önceki vadenin önbellekli satırını basardı.
  const { durum, veri, hata, yenile } = useIstek(
    cagri,
    (sembol ?? "") + "|" + vade,
    {
      etkin: Boolean(sembol),
    },
  );

  const satir: AnalyzeRow | null = veri?.sonuclar?.[0] ?? null;

  // GRAFİK AYRI İSTEK: `/api/chart` analiz turundan BAĞIMSIZ (ölçüm:
  // grafik ucu 262 ms, analiz turu 45-55 sn). Aralık EKRANIN durumu —
  // `FiyatGrafigi` saf sunum, kendi içinde `fetch` YOK (components
  // kuralı). `^` ile başlayan endeks sembollerinde uç seri vermiyor,
  // o yüzden istek HİÇ atılmıyor.
  const [aralik, setAralik] = useState<Aralik>(VARSAYILAN_ARALIK);
  const grafiklenebilir = Boolean(sembol) && !(sembol ?? "").startsWith("^");
  const grafikCagri = useCallback(
    (signal: AbortSignal) =>
      fetchChart(sembol ?? "", { range: aralik, interval: "1d", signal }),
    [sembol, aralik],
  );
  const grafik = useIstek(grafikCagri, (sembol ?? "") + "|" + aralik, {
    etkin: grafiklenebilir,
  });

  // Geri: yığında sayfa varsa geri, yoksa köke. NEDEN KONTROL: derin
  // bağlantıyla (bildirim/paylaşım) açıldığında yığın BOŞ olur ve
  // `back()` hiçbir şey yapmaz — kullanıcı ekranda kilitlenir.
  const geri = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }, [router]);

  return (
    <DetayKabuk sembol={sembol} onGeri={geri}>

      {/* Sembol hiç gelmediyse istek atılmadı; 'bos' hâli bunu söyler. */}
      {!sembol ? (
        <Card title="No ticker" subtitle="The address has no ticker part.">
          <VeriYok
            metin="This address carries no ticker; pick a stock from a list."
            kartsiz
          />
        </Card>
      ) : (
        <>
          {/* FIRST LIGHT KAHRAMANI (2026-12-06): fiyat + aralık değişimi +
              Technical/Fundamental halkaları. Grafik 262 ms'de gelir;
              halkalar analiz turu bitince belirir. */}
          <AnalizKahramani
            sembol={sembol}
            satir={satir}
            grafik={grafik.veri ?? null}
            aralik={aralik}
          />
          {/* VADE SEÇİCİ: `Durum`dan ÖNCE, çünkü analiz turu 45-55 sn
              sürüyor ve seçici iskeletin ARKASINDA kalsaydı kullanıcı
              bekleme boyunca vadeyi değiştiremezdi. */}
          <Card
            title="Horizon"
            subtitle="Short, medium or long term — the technical score, plan and history follow this choice."
          >
            <VadeSecici deger={vade} onDegis={setVade} />
          </Card>

          {/* NEDEN SKOR KARTLARINDAN ÖNCE: grafik ucu 262 ms, analiz
              turu 45-55 sn. Grafiği aşağıya koymak hızlı gelen veriyi
              yavaş olanın arkasında bekletmek olurdu — webin hisse
              sayfasında da fiyat grafiği en üstte. Native detayda
              KARŞILIĞI YOKTU: kullanıcı skoru fiyat seyrini
              görmeden okuyordu. */}
          {grafiklenebilir ? (
            <FiyatGrafigi
              sembol={sembol}
              market={satir?.market}
              durum={grafik.durum}
              veri={grafik.veri}
              hata={grafik.hata}
              yenile={grafik.yenile}
              aralik={aralik}
              onAralik={setAralik}
              // MOTORUN BANDI, İSTEMCİNİN DEĞİL: `plan.seviye.buyZone` /
              // `sellZone` sözleşmede VAR ve bu ekran onu ZATEN aynı
              // turdan okuyor. Burada eşik HESAPLANMIYOR, alan OLDUĞU
              // GİBİ geçiliyor; `plan.seviye` yoksa `null` gidiyor ve
              // şerit HİÇ çizilmiyor — olmayan bandı çizmek uydurma
              // olurdu (HAM SAYI KURALI).
              bant={
                satir?.plan?.seviye
                  ? {
                      buyZone: satir.plan.seviye.buyZone,
                      sellZone: satir.plan.seviye.sellZone,
                    }
                  : null
              }
            />
          ) : null}

          {/* Yükleniyor · boş · dört hata türü: tek gövde. */}
          <Durum
            durum={durum}
            hata={hata}
            yenile={yenile}
            iskelet={3}
            sekil="skor"
            bosMetin="Waiting for a ticker."
          />

          {durum === "veri" && !satir ? (
            // Tur koştu ama kayıt gelmedi: HATA DEĞİL, veri cevabı —
            // sembol uçta tanınmamış olabilir.
            <Card
              title={sembol}
              subtitle="The engine returned no record for this ticker."
            >
              <VeriYok metin="No analysis record for this ticker." kartsiz />
            </Card>
          ) : null}

          {satir ? (
            <>
              <DetayBasligi satir={satir} />
              {/* AKILLI ETIKET SATIRI — basligin HEMEN altinda, cunku
                  sayfanin ilk ekraninda "motor bu hissede ne diyor"
                  cevabini veriyor. EK AG TURU YOK: ayni `satir`.
                  Rozet cikmazsa serit kendini CIZMIYOR. */}
              <EtiketSeridi satir={satir} />
              {/* YAZMA EYLEMLERI: webde hisse sayfasinin ust
                  seridinde ikisi de var. Native'de listeye ekleme
                  YALNIZ Arama sekmesindeydi, kiyas setine ekleme
                  ise HIC YOKTU. Pazar burada da cagirandan
                  gidiyor; ekran pazar CIKARIMI yapmiyor. */}
              <DetayEylemler sembol={sembol} market={satir.market} />
              {/* KATLANIR BÖLÜMLER (2026-12-13): 15+ kart tek sütunda "gözü
                  yoruyordu". Kartlar konu başlıkları altında; kapalı bölüm
                  ağ turu atmaz (bkz. Bolum). Kart sırası ve kart içi
                  gerekçeler değişmedi — her kart kendi dosyasında. */}
              <Bolum
                baslik="Company & performance"
                ozet="What the company does, and how the price moved over each period."
              >
                <SirketKart sembol={sembol} />
                <DegisimKart sembol={sembol} market={satir.market} />
              </Bolum>
              <Bolum
                baslik="Technical analysis"
                ozet="Trend, momentum and volume behind the technical score, per horizon."
              >
                <TeknikKart satir={satir} />
                <RejimKart
                  sembol={sembol}
                  market={satir.market}
                  seciliVade={vade}
                  satir={satir}
                />
              </Bolum>
              <Bolum
                baslik="Fundamentals & valuation"
                ozet="Profitability, growth, balance sheet and the Graham value marker."
              >
                <TemelKart satir={satir} sembol={sembol} />
                <GrahamKart satir={satir} />
              </Bolum>
              <Bolum
                baslik="Thesis, risk & levels"
                ozet="The engine's read in plain words, risk/reward levels and how the score did historically."
              >
                <TezKart satir={satir} />
                <RiskOdulKart satir={satir} />
                <BacktestKart sembol={sembol} market={satir.market} vade={vade} />
              </Bolum>
              <Bolum
                baslik="News & today's move"
                ozet="Why it is moving today and the latest headlines for this company."
              >
                <HareketKart sembol={sembol} pazar={satir.market} />
                <HaberKart sembol={sembol} market={satir.market} />
              </Bolum>
              <Bolum
                baslik="Dividends & upcoming events"
                ozet="Dividend history and the nearest scheduled dates."
              >
                <TemettuKart sembol={sembol} />
                <KatalizorKart sembol={sembol} pazar={satir.market} />
              </Bolum>
              <Bolum
                baslik="Ownership & insiders"
                ozet="Insider trades and the largest holders — not part of any score."
              >
                <IceridenKart sembol={sembol} pazar={satir.market} />
                <SahiplerKart sembol={sembol} pazar={satir.market} />
              </Bolum>
              {/* DEĞER UCU HİSSE ÖLÇMÜYOR: yalnız metal/kripto. Kartı
                  hisse sembolünde HİÇ basmıyoruz — her hissede "bu uç
                  bunu ölçmüyor" kutusu göstermek ekranı gürültüye
                  boğardı. Karar DegerKart'ın kendi eşlemesinden
                  (`degerTuruOf`) geliyor; burada ikinci bir tablo yok. */}
              {degerTuruOf(sembol) ? <DegerKart sembol={sembol} /> : null}
            </>
          ) : null}
        </>
      )}
    </DetayKabuk>
  );
}

/**
 * Başlığı sembolle kuran ince sarmal. NEDEN AYRI: `ScreenShell` başlığı
 * zorunlu alıyor ve sembol `null` olabiliyor; koşulu JSX içine gömmek
 * ekranın gövdesini okunmaz hâle getiriyordu.
 */
function DetayKabuk({
  sembol,
  onGeri,
  children,
}: {
  sembol: string | null;
  onGeri: () => void;
  children: React.ReactNode;
}) {
  return (
    <ScreenShell
      title={sembol ?? "Stock"}
      onGeri={onGeri}
      subtitle="Scores up top; tap a section below to open the details."
      note="Scores, bands and levels are computed by the engine; this screen only formats them."
    >
      {children}
    </ScreenShell>
  );
}

