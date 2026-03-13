# CALISMA RAPORU

## 1) Ne yapildiginin kisa ozeti
- Vite + React + TypeScript tabanli depo yonetim arayuzu gelistirildi.
- Login akisi eklendi ve JWT token ile korumali istek yapisi kuruldu.
- Depo secimi, depo ekleme/guncelleme, urun listeleme, urun ekleme, depoya urun baglama, stok azaltma ve silme islevleri eklendi.
- Arama, fiyat filtreleme ve sayfalama (pagination) arayuzde uygulandi.
- Dokumandaki endpointlere gore gercek API cagrilarina gecildi.

## 2) Kullanilan teknolojiler ve versiyonlari
- React: ^19.2.4
- React DOM: ^19.2.4
- TypeScript: ~5.9.3
- Vite: ^8.0.0
- React Router DOM: ^7.13.1
- MUI Material: ^7.3.9
- MUI Icons: ^7.3.9
- Emotion React: ^11.14.0
- Emotion Styled: ^11.14.1
- ESLint: ^9.39.4

## 3) Karsilasilan sorunlar ve cozum yollari
- Sorun: Baz URL ile `Failed to fetch` hatasi alindi.
  Cozum: Varsayilan API adresi `https://localhost:7228` olarak duzenlendi; CORS/sertifika kontrolu not edildi.

## 4) Mimari kararlar ve nedenleri
- Karar: Ortak HTTP istemcisi (`apiClient`) kullanimi.
  Neden: Header, token, hata yonetimi ve response parse islemlerini tek noktada toplamak.
- Karar: Is alanina gore servis ayirimi (`authApi`, `warehouseApi`).
  Neden: Sorumluluklarin ayrismasi ve bakim kolayligi.
- Karar: Sayfa bazli durum yonetimi + Context tabanli auth session.
  Neden: Ek kutuphane eklemeden yeterli sadelik ve hizli gelistirme.

## 5) Yapay zeka kullanildiysa hangi asamalarda kullanildigi
- UI bileşenlerinin olusturulmasi ve iteratif duzenlenmesi.
- Mock servisten gercek API entegrasyonuna gecis adimlarinin uygulanmasi.
- Tip uyumsuzluklari ve hata gidermede hedefli kod duzeltmeleri.
