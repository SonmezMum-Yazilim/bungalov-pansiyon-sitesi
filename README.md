# Ihlamur Vadi Evleri — Bungalov / Pansiyon Sitesi

Sapanca'da bir bungalov tesisi için tek sayfalık, mobil uyumlu tanıtım sitesi. Doğa tonları (orman yeşili, kum, kil), tam ekran fotoğraflı giriş.

**Canlı:** https://sonmezmum-yazilim.github.io/bungalov-pansiyon-sitesi/

## Bölümler
- Tam ekran fotoğraflı giriş ve tarih + kişi seçilen hızlı "Müsaitlik Sor" çubuğu
- Odalar: 4 ev tipi, kapasite / m² / yatak, hafta içi–hafta sonu fiyatları
- Olanaklar: kahvaltı, ateş başı, şömine, teras, Wi-Fi, otopark, evcil hayvan…
- Galeri (büyütmeli, klavye ve kaydırma destekli)
- Misafir yorumları
- Ulaşım: araç / tren / uçak, giriş-çıkış saatleri, iptal koşulu, harita ve yol tarifi
- Müsaitlik formu: tarih, kişi, ev tipi → tahmini tutar hesaplanır, mesaj WhatsApp'ta hazır açılır

## Müşteriye göre uyarlama
`script.js` başındaki ayarlar: `WHATSAPP_NUMBER`, `PHONE_*`, `ADDRESS`, `ROOMS` (fiyat ve kapasite), `EXTRA_ADULT`, uzun konaklama indirimi.
Oda kartlarındaki görünen fiyatlar `index.html` içindedir; `ROOMS` ile aynı tutulmalıdır.

> İşletme adı, adres, telefon, fiyatlar ve yorumlar örnektir. Fotoğraflar Unsplash'tan temsilidir; gerçek müşteride tesisin kendi fotoğrafları kullanılmalıdır.

Saf HTML/CSS/JS; derleme gerekmez.
