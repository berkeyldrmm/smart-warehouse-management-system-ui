# Smart Warehouse Management System UI

Modern depo yonetim arayuzu.

Bu proje React + TypeScript + Vite + Material UI ile gelistirilmistir.

## Ozellikler

- Email ve sifre ile giris (Context API tabanli auth altyapisi)
- User girisi sonrasi depo paneline yonlendirme
- Depo secimi ve depo bilgisi guncelleme modal'i
- Urun listeleme (pagination destekli)
- Urun duzenleme ve silme (modal uzerinden)
- Toplu urun kaldirma
- Yeni urun ekleme
- Katalogdan var olan urunu depoya ekleme
- Mock servis katmani (endpoint'ler paylasildiginda gercek API'ye gecmeye hazir)

## Teknoloji

- React
- TypeScript
- Vite
- Material UI (MUI)

## Proje Yapisi

```text
src/
  auth/            # Auth context ve route guard
  pages/           # Login ve Warehouse ekranlari
  services/        # Mock API servisleri
  types/           # TypeScript tipleri
```
