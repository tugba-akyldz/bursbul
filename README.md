# BursBul

Öğrencilere burs listesi vermek yerine, **kendi profillerine uygun olan bursları** gösteren bir burs keşif platformu. Eğitim durumu, not ortalaması, il, gelir aralığı ve başarılar; bursların şartlarıyla tek tek karşılaştırılır. Her sonuçta bursun neden uygun ya da uygun olmadığı açıkça yazılır.

> **Durum:** Arayüz ve eşleştirme motoru çalışıyor. Sitedeki burslar ve kurumlar **örnek (kurgusal) veridir**; gerçek burs verisi bir sonraki aşamada bağlanacak.

## Neler var?

- **Ana sayfa:** Ortalama, gelir, alan ve ile göre uygun burs sayısını anında gösteren canlı eşleştirici
- **Profil sihirbazı:** 5 adım (eğitim, ortalama ve il, gelir, başarılar ve özel durumlar, özet). İstenmeyen sorular atlanabilir
- **Burs listesi:** Arama, uygunluk / tür / kurum filtresi, sıralama, kaydetme
- **Burs detayı:** Şart şart uygunluk kontrolü, gereken belgeler, son başvuru tarihi, benzer burslar
- Mobil uyumlu, klavye ile kullanılabilir, ekran okuyucu metinleri var

## Eşleştirme nasıl çalışıyor?

Her bursun şartları yapılandırılmış veridir (`js/data.js`): eğitim seviyesi, asgari ortalama, azami gelir, iller, bölüm alanları, üniversite türü ve aranan durumlar. `js/match.js` her şart için üç sonuçtan birini üretir:

| Sonuç | Anlamı |
|---|---|
| sağlıyor | Profilin şartı karşılıyor |
| sağlamıyor | Profilin şartı karşılamıyor |
| bilgi eksik | Profilde bu bilgi yok (örn. gelir belirtilmemiş) |

Bursun genel durumu:

- **Uygun:** Sağlanmayan şart yok. Eksik bilgi varsa "büyük olasılıkla uygun" denir
- **Neredeyse uygun:** Tek eksik şart ortalama ve fark en fazla 0,30. Alan, il veya özel durum gibi değiştirilemeyen şartlar "neredeyse" sayılmaz
- **Uygun değil:** Diğer durumlar

## Veri ve gizlilik

- Profil yalnızca kullanıcının tarayıcısında (`localStorage`) saklanır, hiçbir sunucuya gönderilmez
- Gelir ve özel durum bilgileri isteğe bağlıdır
- Gerçek verilerde her bursun kaynağı ve son güncelleme tarihi gösterilecek; kullanıcı başvurmadan önce kurumun resmi sayfasından teyit etmeli

## Yol haritası

1. Gerçek burs verisi: kaynak bağlantısı, doğrulama ve güncelleme süreci
2. Hesap ve cihazlar arası senkronizasyon (KVKK uyumlu açık rıza ile)
3. Son başvuru hatırlatmaları
4. Ortaokul, lise ve mezun profilleri
5. Staj, yarışma, hibe, değişim programı ve etkinlikler

## Çalıştırma

Derleme gerekmez. `index.html` dosyasını tarayıcıda açmak yeterlidir.

GitHub Pages ile yayınlamak için: **Settings → Pages → Branch: `main` / `(root)`**.

## Yapı

```
index.html, profil.html, burslar.html, burs.html
css/style.css        tasarım dili
js/data.js           listeler ve örnek burslar
js/match.js          profil saklama ve eşleştirme motoru
js/common.js         ortak üst menü, alt bilgi, yardımcılar
js/home.js, profil.js, burslar.js, burs.js   sayfa betikleri
```

## Lisans

MIT
