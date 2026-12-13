# Rakip tasarım dersleri (2026-12-13)

Kapsam: Simply Wall St, TipRanks, Seeking Alpha, Robinhood, Yahoo Finance, Koyfin.
Kaynaklar çoğunlukla inceleme/listicle siteleri ve mağaza yorumları (bağımsız UX çalışması yok) — dersler yön gösterir, ölçüm değildir.

## Ne gördük

| Uygulama | Güçlü yan | Zayıf yan / şikâyet |
|---|---|---|
| Simply Wall St | Tek bakışta görsel özet (snowflake: değerleme, büyüme, geçmiş, sağlık, temettü); tasarımı en çok övülen | Şekli al/sat sinyali gibi okuma riski; şirket kendisi "düşük puan eleme sebebi değil" diye uyarıyor |
| TipRanks | Tek 0–10 skor, kolay kullanım (5/5) | "Bizi kendi seçimlerine yönlendiriyor" hissi; "yüksek skorlular endeksi geçmedi" yorumları; analist verisi yüklenmeme şikâyeti |
| Seeking Alpha | Web ile senkron izleme listeleri | Puanlar paywall arkasında; mobil = webin küçültülmüş hali |
| Robinhood | Sadelik: büyük fiyat + grafik önce, az kalabalık | Derin araştırma yok |
| Yahoo Finance | Ücretsiz katmanda geniş veri | Grafik temel; ekran kalabalık |
| Koyfin | Profesyonel dashboard derinliği | Mobil deneyimi hakkında veri bulunamadı |

## PROcess için dersler

1. **İlk ekran = cevap.** Fiyat + değişim + iki skor halkası en üstte (AnalizKahramani bunu zaten yapıyor ✅). Detay katlanır bölümlerde (✅ 2026-12-13).
2. **Skor = özet, sinyal değil.** Her skorun yanında "bu bir bilgi aracı; düşük skor tek başına eleme sebebi değil" çerçevesi. TipRanks'in "seçim dayatma" eleştirisinden kaçın: kullanıcının kendi filtresi > bizim listemiz.
3. **Sade dil.** "engine window", "/api/chart" gibi iç terimler ekrana çıkmaz (Horizon alt başlığı + grafik alt başlığı düzeltildi ✅).
4. **Tutarlı etiketler.** Aynı kavram aynı adla: profil stil etiketi anket seçeneğiyle eşitlendi ("Maximum growth") ✅.
5. **Hesap senkronu değer üretir** (Seeking Alpha): giriş (Apple/e-posta) izleme listesini cihazlar arası taşımalı → Auth işi.
6. **Yükleme hatası görünür olmalı** (TipRanks şikâyeti): her kartta Durum bileşeni + yeniden dene (✅ mevcut).
7. **Paywall dersi:** ücretsiz katmanda temel skor görünür kalsın; premium = derinlik (geçmiş, karşılaştırma), skorun kendisi değil.
8. **Responsive:** yazı ölçeği 1.3× ile sınırlı, dar ekranda taşma taraması temiz (✅ 2026-12-13, bkz. native.md).

## Sonraya (build sonrası)
- Hisse kahramanında skor halkalarının altına tek satır sade açıklama ("Technical: trend strong, momentum fading" gibi — motor metniyle, native'de hesap yok).
- İzleme listesi satırında mini sparkline (Robinhood deseni) — `/api/chart` maliyeti ölçülmeli.

Kaynaklar: support.simplywall.st (Snowflake), stockbrokers.com (TipRanks), thestockdork.com, nerdwallet.com, koyfin.com/blog, App Store TipRanks sayfası.
