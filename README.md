# BursBul

![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS-1572B6?logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black) ![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-green)

🌐 **Canlı demo:** https://tugba-akyldz.github.io/bursbul/

Öğrencilere burs listesi vermek yerine, **kendi profillerine uygun olan bursları** gösteren bir burs keşif platformu. Eğitim durumu, not ortalaması, il, gelir aralığı ve başarılar; bursların şartlarıyla tek tek karşılaştırılır. Her sonuçta bursun neden uygun ya da uygun olmadığı açıkça yazılır.

> **Durum:** Arayüz ve eşleştirme motoru çalışıyor. Sitedeki burslar ve kurumlar **örnek (kurgusal) veridir**; gerçek burs verisi bir sonraki aşamada bağlanacak.

![BursBul burs listesi: profile göre uygunluk yüzdesi ve filtreler](docs/bursbul_liste.png)

## Neler var?

- **Ana sayfa:** Ortalama, gelir, alan ve ile göre uygun burs sayısını anında gösteren canlı eşleştirici
- **Profil sihirbazı:** 5 adım (eğitim, ortalama ve il, gelir, başarılar ve özel durumlar, özet). İstenmeyen sorular atlanabilir
- **Burs listesi:** Arama, uygunluk / tür / kurum filtresi, sıralama, kaydetme
- **Burs detayı:** Şart şart uygunluk kontrolü, gereken belgeler, son başvuru tarihi, benzer burslar
- Mobil uyumlu, klavye ile kullanılabilir, ekran okuyucu metinleri var

<table>
<tr>
<td><img src="docs/bursbul_ana.png" alt="Ana sayfa ve canlı eşleştirici"></td>
<td><img src="docs/bursbul_detay.png" alt="Burs detayı: şart şart uygunluk kontrolü"></td>
</tr>
<tr><td align="center">Ana sayfa</td><td align="center">Burs detayı: şart şart uygunluk</td></tr>
</table>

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

## Bu projede neler yaptım?

- **Ürün tasarımı:** Bir öğrencinin burs ararken yaşadığı sorunu (dağınık ilanlar, belirsiz şartlar) tanımlayıp çözümü kullanıcı akışına döktüm: profil → eşleştirme → açıklamalı sonuç
- **İş kuralı modelleme:** Burs şartlarını yapılandırılmış veriye çevirdim ve "uygun / neredeyse uygun / uygun değil" kararını açıklanabilir kurallarla verdim
- **Gizlilik odaklı tasarım:** Kişisel veriler sunucuya gitmez; gelir gibi hassas sorular isteğe bağlıdır
- **Erişilebilirlik ve mobil uyum:** Klavye ile kullanım, ekran okuyucu metinleri, her ekran boyutunda çalışan düzen

## Hazırlayan

**Tuğba Akyıldız** · Yönetim Bilişim Sistemleri
[LinkedIn](https://www.linkedin.com/in/tu%C4%9Fba-aky%C4%B1ld%C4%B1z-a53209294) · [GitHub](https://github.com/tugba-akyldz) · [Portfolyo](https://tugba-akyldz.github.io)

## Lisans

MIT
