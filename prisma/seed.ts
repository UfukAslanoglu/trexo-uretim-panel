import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

const CEO_EMAIL = process.env.SEED_CEO_EMAIL || "ceo@trexoinovasyon.com";
const CEO_NAME = process.env.SEED_CEO_NAME || "Trexo Yonetici";

/**
 * Bu seed dosyasi artik sadece sisteme ilk giris yapabilmen icin
 * TEK bir CEO hesabi olusturur. Demo calisan/malzeme/is emri YOKTUR.
 *
 * Neden? Cunku artik uygulamanin icinde (Ekip, Stok, Uretim sayfalarinda)
 * "ekle" formlari var; gercek calisanlarini, gercek malzemelerini ve
 * gercek is emirlerini CEO hesabiyla giris yaptiktan sonra arayuzden
 * kendin eklemelisin. Boylece veritabaninda hicbir sahte/ornek veri
 * kalmaz.
 *
 * GUVENLIK: Sifre koda/README'ye SABIT olarak yazilmaz. Her calistirdiginda
 * (yeni bir CEO hesabi olusturulacaksa) rastgele, tek seferlik bir sifre
 * uretilir ve SADECE terminale yazdirilir. Bu ciktiyi kimseyle paylasma,
 * ilk girisin ardindan "Profilim" sayfasindan hemen degistir.
 * Istersen SEED_CEO_PASSWORD ortam degiskeniyle kendi sifreni de belirleyebilirsin.
 */
function generateRandomPassword(): string {
  // Okunabilir, yeterince guclu, tek seferlik bir sifre uretir (orn. "f3a1-9c2e-7b6d")
  return crypto.randomBytes(6).toString("hex").match(/.{1,4}/g)!.join("-");
}

async function main() {
  console.log("Seed baslatiliyor (sadece CEO hesabi)...");

  const existing = await prisma.user.findUnique({ where: { email: CEO_EMAIL } });

  if (existing) {
    console.log("--------------------------------------------------");
    console.log("Bu e-posta ile bir hesap zaten var, hicbir sey degistirilmedi.");
    console.log("E-posta:", CEO_EMAIL);
    console.log("Sifreni unuttuysan: 'Profilim' sayfasindan (giris yaptiktan sonra) degistirebilirsin.");
    console.log("--------------------------------------------------");
    return;
  }

  const plainPassword = process.env.SEED_CEO_PASSWORD || generateRandomPassword();
  const passwordHash = await bcrypt.hash(plainPassword, 10);

  const ceo = await prisma.user.create({
    data: {
      name: CEO_NAME,
      email: CEO_EMAIL,
      passwordHash,
      role: Role.CEO,
    },
  });

  console.log("--------------------------------------------------");
  console.log("CEO hesabi olusturuldu. Giris bilgileri (SADECE BU SEFERLIK gosteriliyor):");
  console.log("E-posta :", ceo.email);
  console.log("Sifre   :", plainPassword);
  console.log("--------------------------------------------------");
  console.log("Bu sifreyi bir sifre yoneticisine kaydet, kimseyle paylasma.");
  console.log("Giris yaptiktan sonra 'Ekip' sayfasindan gercek calisanlarini,");
  console.log("'Stok' sayfasindan gercek malzemelerini ekleyebilirsin.");
  console.log("Guvenlik icin 'Profilim' sayfasindan bu sifreyi kendi belirleyecegin");
  console.log("bir sifreyle degistirmeni ONERIRIZ.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
