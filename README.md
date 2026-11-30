# 🎮 Doruk Elo Boost — Full-Stack Esports Service Platform

Canlı Demo: **[https://dorukboost.com](https://dorukboost.com)**

Modern, responsive ve tam kapsamlı bir **Valorant Elo Boost & Espor Hizmet Platformu**. Statik bir vitrin sitesi olmanın ötesinde; gerçek kimlik doğrulama, rol tabanlı paneller (Müşteri / Booster / Admin), gerçek zamanlı (Realtime) sipariş içi sohbet, canlı fiyat hesaplama motoru ve sunucu taraflı bildirim altyapısı içerir.

---

## ✨ Öne Çıkan Özellikler

- **Dinamik Fiyat & Süre Hesaplayıcı (`siparis.html`):** Mevcut ve hedef rütbe seçimine göre anlık ücret/süre hesaplama, ekstra hizmetler (Duo Boost, Canlı Yayın, Ajan Seçimi, VIP Ekspres, Özel Booster), kupon kodu sistemi ve IBAN ödeme akışı.
- **Gerçek Kullanıcı Yönetimi (`auth.js`, `hesabim.html`, `iletisim.html`):** Supabase Auth tabanlı üye kayıt, giriş, şifre sıfırlama, profil ayarları (Riot ID otomatik doldurma) ve müşteri–booster oturum izolasyonu.
- **Müşteri Sipariş Takibi & Canlı Sohbet (`siparislerim.html`, `order-chat.js`):** Müşterilerin sipariş durumunu (Bekliyor / Devam Ediyor / Tamamlandı) anlık izlemesi, atanan booster ile **Supabase Realtime** üzerinden canlı mesajlaşması ve tamamlanan siparişlere 1–5 yıldızlı yorum bırakması.
- **Yetkili Booster Paneli (`booster-panel.html`):** Sunucu taraflı PIN doğrulaması ile sipariş havuzundan iş alma, galibiyet (+1 Win) işleme, gerçek veritabanı üzerinden bakiye/istatistik takibi ve çekim talebi oluşturma.
- **Kurucu Admin Paneli (`admin.html`):** Tüm üyelikler, siparişler, iletişim mesajları, çekim talepleri ve müşteri yorumları için merkezi yönetim ekranı.
- **Özel UI Bileşenleri (`site.js`, `style.css`):** Responsive hamburger menü, canlı form doğrulama, animasyonlu sayaçlar, destek botu (`chat.js`) ve Valorant temalı özel modal/toast bildirim sistemi (`DorukUI`).
- **Güvenlik Mimarisi:** Tüm tablolarda **Row Level Security (RLS)** politikaları, hassas personel işlemleri için `SECURITY DEFINER` RPC fonksiyonları ve istemci kodunda sıfır gizli anahtar (sunucu taraflı `pg_net` Discord webhook tetikleyicileri).

---

## 🛠️ Teknoloji Yığını

| Katman | Teknolojiler |
|---|---|
| **Frontend** | Semantic HTML5, Modern CSS3 (Grid, Flexbox, Glassmorphism, Responsive), Vanilla JavaScript (ES6+ Modüler Mimari) |
| **Backend & Veritabanı** | Supabase (PostgreSQL, Auth, Realtime Subscriptions, RPC Functions, `pg_net` Webhooks) |
| **Güvenlik** | PostgreSQL Row Level Security (RLS), Server-side PIN verification, XSS sanitization |
| **Hosting & DNS** | Netlify + Custom Domain (`dorukboost.com`), SEO (`robots.txt`, `sitemap.xml`) |

---

## 📁 Proje Yapısı

```text
├── index.html            # Ana sayfa (Hero, sayaçlar, paketler, yorumlar)
├── siparis.html          # Dinamik fiyat hesaplayıcı, kupon ve ödeme akışı
├── kadromuz.html         # Booster kadrosu ve direkt booster seçimi
├── iletisim.html         # Üye girişi, üye kaydı ve iletişim formu
├── hesabim.html          # Müşteri profili ve şifre yönetimi
├── siparislerim.html     # Sipariş takibi, canlı sohbet ve yorum sistemi
├── tesekkur.html         # Sipariş onay özeti
├── booster-panel.html    # Booster sipariş havuzu ve bakiye paneli
├── admin.html            # Kurucu yönetim paneli
├── style.css             # Tüm tema, responsive düzen ve DorukUI stilleri
├── db.js                 # Supabase veritabanı & RPC istemci katmanı
├── auth.js               # Oturum yönetimi, navigasyon ve sipariş takip modalı
├── site.js               # Ortak footer, mobil menü, form doğrulama, DorukUI
├── chat.js               # Destek sohbet botu ve vitrin aktivite akışı
├── order-chat.js         # Müşteri–Booster gerçek zamanlı (Realtime) sohbet
├── robots.txt            # Arama motoru tarama kuralları
└── sitemap.xml           # Site haritası
```

---

## 🚀 Yerel Olarak Çalıştırma

Proje herhangi bir derleme (build) adımı gerektirmeyen saf web teknolojileriyle geliştirilmiştir:

```bash
git clone https://github.com/doruk321/dorukboost.git
cd dorukboost
# index.html dosyasını doğrudan tarayıcıda veya VS Code Live Server ile açabilirsiniz.
```

---

## 👨‍💻 Geliştirici

**Doruk Ulaş Yıldız** — [dorukboost.com](https://dorukboost.com)
