# Supabase kurulumu (PROcess giriş)

Uygulama Supabase anahtarları yokken girişi tamamen gizler; anahtarlar gelince
Profil ekranında "Sign in" kartı belirir.

1. supabase.com'da proje oluştur (şifreyi kullanıcı kendisi girer).
2. **Authentication → Providers → Apple**: aç; *Client IDs* = `com.sabahbulteni.app`
   (yerel iOS girişi için yalnız bundle ID yeter; web akışı kullanılmıyor).
3. **Authentication → Providers → Email**: açık; *Email OTP length* = **6** (yapıldı).
4. **E-posta girişi ŞİMDİLİK KAPALI.** Supabase'in varsayılan postacısı yalnız bağlantı
   yollar (`{{ .Token }}` yok), şablon özel SMTP olmadan düzenlenemez ve yalnız ekip
   adreslerine gider. Açmak için: özel SMTP (ör. Resend) kur → **Email Templates →
   Magic Link** gövdesi `Your PROcess sign-in code: {{ .Token }}` → EAS env'e
   `EXPO_PUBLIC_AUTH_EMAIL=1`. O zamana dek build yalnız Apple ile giriş sunar.
5. **SQL Editor**: `migrations/0001_delete_account.sql` dosyasını çalıştır.
6. **Project Settings → API**: URL ve `anon` anahtarını al.
   - Yerel: `mobile/.env.local` → `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - Build: `npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_SUPABASE_URL ...`
     (aynısı ANON_KEY için; görünürlük "plaintext" ya da "sensitive").
   - `service_role` anahtarı ASLA `EXPO_PUBLIC_` ile istemciye girmez.
   - `mobile/eas.json` production profili `"environment": "production"` ile bu env'i çeker.

Bilinen eksik: hesap silinirken Apple belirteci iptal edilmiyor (Apple REST
`/auth/revoke`); kullanıcı Ayarlar → Apple ID → "Sign in with Apple"dan da kaldırabilir.
