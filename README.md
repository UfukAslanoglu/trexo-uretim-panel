# Trexo Inovasyon - Uretim Sureci ve Akilli Stok Takip Paneli

Trexo Inovasyon'un ic operasyonlarini (uretim asama takibi + stok/malzeme kontrolu)
dijitallestirmek icin gelistirilmis, rol bazli (CEO / Calisan) bir yonetim paneli.

## Bu surumde neler var

- Rol bazli erisim: CEO / Calisan (NextAuth + middleware)
- Uretim takibi: 5 asamali Kanban, is emri olustur / duzenle / sil
- Her is emri kartinda "Asama gecmisini goster" - kim, ne zaman, hangi asamadan
  hangi asamaya gecirmis, denetim izi olarak goruntulenebilir
- Akilli stok: malzeme ekle / duzenle / arsivle, kullanim girildiginde otomatik
  stok dusumu, kritik seviye alarm sistemi
- Ekip yonetimi: CEO calisan/CEO hesabi olusturabilir, duzenleyebilir, pasife alabilir
- Profilim sayfasi: her kullanici kendi adini ve sifresini degistirebilir
  (mevcut sifre dogrulamasiyla)
- Bildirim (toast) sistemi: islemler artik cirkin tarayici alert() kutusu yerine
  sag alt kosede beliren sik bildirimlerle onaylaniyor/hata veriyor
- Ekip sayfasinda kisa bir veri gizliligi notu
- CEO dashboard: ozet istatistikler, calisan performansi
- Koyu tema, Tailwind CSS, mobil uyumlu

## Guncelleme yapiyorsan (mevcut kurulumun varsa)

Bu paket, projenin GUNCEL halidir. Zaten calisan bir kurulumun varsa (`.env` dosyan
dolu, veritabanin baglı):

1. Bu zip'i, projenin bulundugu klasorun UZERINE cikart ("Extract All" / "Tumunu
   Ayikla" - ayni klasoru secip uzerine yaz). `.env` dosyan ve `node_modules` klasorun
   zip icinde olmadigi icin dokunulmaz, silinmez.
2. Terminalde proje klasorune git (dev sunucusu calisiyorsa once durdur, Ctrl+C),
   sirasiyla calistir:
   ```
   npm run prisma:migrate
   ```
   (Yeni bir migration adi soracak, ornegin `add-team-archive-profile` yazabilirsin.)
   Bu adim veritabanina kucuk alanlar ekler. Mevcut verilerin SILINMEZ.
3. Sunucuyu yeniden baslat:
   ```
   npm run dev
   ```
4. `npm run prisma:seed` calistirmana GEREK YOK.

## Mimari Ozeti

- **Next.js 14 (App Router)** - tek proje icinde hem frontend hem backend (API Routes).
- **PostgreSQL + Prisma ORM** - iliskisel veri butunlugu transaction guvenligiyle saglanir.
- **NextAuth (Credentials Provider)** - e-posta/sifre ile giris, JWT session.
- **Middleware tabanli RBAC** - `/dashboard` ve `/team` sadece CEO; diger sayfalar
  giris yapmis herkese acik, icerik role gore filtrelenir.
- **Tailwind CSS** - koyu tema, endustriyel/teknolojik renk paleti.

```
src/
  app/
    login/                     Giris sayfasi
    (app)/
      dashboard/                CEO genel bakis + yeni is emri acma
      production/                Kanban - uretim asama takibi + duzenle/sil
      stock/                     Stok tablosu + ekle/duzenle/arsivle
      team/                       Ekip yonetimi (CEO) - kullanici ekle/duzenle/pasife al
      employee/                   Calisanin kendi gorevleri
    api/
      auth/[...nextauth]/         NextAuth handler
      work-orders/                 Is emri CRUD (olustur, guncelle, sil)
      work-orders/[id]/stage/       Asama gecisi (audit trail ile)
      materials/                   Malzeme CRUD (olustur, guncelle, arsivle)
      materials/usage/              STOK CEKIRDEGI: IN/OUT/ADJUSTMENT hareketleri
      users/                       Kullanici CRUD (olustur, duzenle, pasife al)
      alerts/                      Aktif stok alarmlari
  components/                    Sidebar, Kanban, StockTable, TeamTable, formlar vb.
  lib/                           prisma client, auth config, RBAC guard, sabitler
prisma/
  schema.prisma                  Veritabani semasi
  seed.ts                        Sadece 1 CEO hesabi olusturur (demo veri yok)
```

## Veritabani Semasi (ozet)

| Tablo            | Amac                                                                 |
|-------------------|----------------------------------------------------------------------|
| `users`           | CEO ve calisanlar, rol, aktif/pasif durumu                           |
| `work_orders`     | Uretilen urunler/is emirleri (seri no, asama, sorumlu, tarihler)     |
| `stage_history`   | Her asama gecisinin denetim kaydi                                    |
| `materials`       | Hammadde / elektronik bilesen / yari mamul stok kartlari (arsivlenebilir) |
| `stock_movements` | Her stok giris/cikis/duzeltme hareketi                               |
| `stock_alerts`    | Kritik seviye alti otomatik olusan/kapanan alarm kayitlari           |

### Silme mi, arsivleme mi?

- **Malzemeler** gercekten silinmez, "arsivlenir" (active=false). Boylece o malzemeyle
  ilgili gecmis stok hareketleri/raporlar bozulmaz. Arsivlenen malzeme istenirse
  "Geri Getir" ile tekrar aktif edilebilir.
- **Kullanicilar** da silinmez, "pasife alinir" (active=false). Pasif kullanici giris
  yapamaz ama gecmiste olusturdugu/atandigi is emirleri kaydi kalir.
- **Is emirleri** gercekten silinir (CEO onayiyla); iliskili asama gecmisi de
  otomatik silinir, iliskili stok hareketleri ise silinmez, sadece is emri baglantisi
  kaldirilir (SetNull).

## Ilk Kurulum (sifirdan)

### 1) Gereksinimler
- Node.js 20+
- Ucretsiz bir PostgreSQL (Neon.tech onerilir) veya kendi PostgreSQL sunucun

### 2) Bagimliliklari kurun
```bash
cd trexo-uretim-panel
npm install
```

### 3) Ortam degiskenleri
```bash
cp .env.example .env
```
`.env` icindeki `DATABASE_URL`'i kendi Postgres baglantinla degistir.
`NEXTAUTH_SECRET` icin:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 4) Veritabani semasini olustur
```bash
npm run prisma:migrate
```

### 5) Ilk CEO hesabini olustur
```bash
npm run prisma:seed
```
Bu komut sabit/bilinen bir sifre KULLANMAZ. Terminale rastgele, tek seferlik bir
sifre yazdirir, sadece o an orada gorunur, hicbir dosyaya kaydedilmez. Ornegin:
```
CEO hesabi olusturuldu. Giris bilgileri (SADECE BU SEFERLIK gosteriliyor):
E-posta : ceo@trexoinovasyon.com
Sifre   : a1b2-c3d4-e5f6
```
Bu sifreyi bir sifre yoneticisine kaydet (ekran goruntusunu README/repo'ya
KOYMA). Istersen kendi sifreni belirlemek icin `.env`'e gecici olarak
`SEED_CEO_PASSWORD="kendi-sifren"` ekleyip seed'i öyle çalıştırabilirsin.

### 6) Uygulamayi calistir
```bash
npm run dev
```
`http://localhost:3000` adresine git, 5. adimda gordugun e-posta/sifre ile giris yap.

Giris yaptiktan sonra **Ekip Yonetimi** sayfasindan gercek calisanlarini,
**Stok & Malzeme** sayfasindan gercek malzemelerini eklemelisin.
**Guvenlik icin ilk girişten hemen sonra "Profilim" sayfasindan bu rastgele
sifreyi kendi belirleyecegin bir sifreyle degistir.**

## Genisletme Onerileri (bir sonraki adimlar)

- **Gercek zamanli guncelleme** - alarm banner'i 30 saniyede bir polling yapiyor;
  WebSocket/SSE ile aninda bildirime gecilebilir.
- **Dosya/foto ekleme** - kalite kontrol asamasinda urun fotografi/rapor yuklemek.
- **Maliyet raporlama** - `unitCost` alanlari mevcut, is emri bazinda toplam
  malzeme maliyeti raporu eklenebilir.
- **Otomatik test** - su an hicbir otomatik test yok, degisiklikler elle kontrol
  ediliyor.

## Guvenlik Notlari

- `NEXTAUTH_SECRET` production'da mutlaka guclu, rastgele bir deger olmalidir.
- Tum API route'lari `requireSession` / `requireRole` guard'lari ile korunur.
- Sifreler `bcryptjs` ile hash'lenerek saklanir; hicbir sifre koda veya
  README'ye sabit/acik yazilmaz (`prisma/seed.ts` rastgele uretir).
- **Bu repoyu GitHub'a atarsan MUTLAKA private (ozel) yap.** Public bir repo,
  is akisini, veritabani semasini ve API yapisini herkese acar; bu hem
  gizlilik hem guvenlik riski olusturur.
- `.env` dosyasi asla commit edilmemeli (`.gitignore` icinde zaten haric
  tutulmus durumda, push etmeden once `git status` ile kontrol et).
