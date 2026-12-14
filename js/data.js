"use strict";
/* BursBul – sabit listeler ve ÖRNEK burs verisi.
   UYARI: Aşağıdaki burslar ve kurumlar KURGUSALDIR; arayüzü ve eşleştirme motorunu denemek içindir.
   Gerçek veri bağlandığında yalnızca bu dosyanın yerini bir veri kaynağı alacak. */

const LEVELS = [
  { id: "onlisans", label: "Önlisans" },
  { id: "lisans", label: "Lisans" },
  { id: "yl", label: "Yüksek lisans" },
  { id: "dr", label: "Doktora" },
];

const FIELDS = [
  { id: "muhendislik", label: "Mühendislik" },
  { id: "bilisim", label: "Bilgisayar / Yazılım" },
  { id: "fen", label: "Fen ve Matematik" },
  { id: "saglik", label: "Sağlık" },
  { id: "egitim", label: "Eğitim / Öğretmenlik" },
  { id: "isletme", label: "İktisat / İşletme / YBS" },
  { id: "hukuk", label: "Hukuk" },
  { id: "sosyal", label: "Sosyal ve Beşeri Bilimler" },
  { id: "sanat", label: "Güzel Sanatlar / Mimarlık" },
  { id: "diger", label: "Diğer" },
];

const INCOME_BANDS = [
  { id: "b1", label: "20.000 ₺ ve altı", max: 20000 },
  { id: "b2", label: "20.000 – 40.000 ₺", max: 40000 },
  { id: "b3", label: "40.000 – 70.000 ₺", max: 70000 },
  { id: "b4", label: "70.000 ₺ ve üzeri", max: Infinity },
  { id: "none", label: "Belirtmek istemiyorum", max: null },
];

const ACHIEVEMENTS = [
  { id: "olimpiyat", label: "Ulusal veya uluslararası yarışma / olimpiyat derecem var" },
  { id: "spor", label: "Lisanslı sporcuyum" },
  { id: "sanat", label: "Sanat veya müzik alanında başarım var" },
  { id: "girisim", label: "Girişimcilik veya proje deneyimim var" },
  { id: "gonullu", label: "Gönüllülük deneyimim var" },
];

const SPECIAL = [
  { id: "kiz", label: "Kadın öğrenciyim" },
  { id: "ilk-nesil", label: "Ailemde üniversite okuyan ilk kişiyim" },
  { id: "engelli", label: "Engelli bireyim" },
  { id: "oksuz", label: "Anne ve/veya babamı kaybettim" },
  { id: "sehit", label: "Şehit veya gazi yakınıyım" },
];

const TRAIT_LABEL = Object.fromEntries([...ACHIEVEMENTS, ...SPECIAL].map((t) => [t.id, t.label]));

const CITIES = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Aksaray","Amasya","Ankara","Antalya","Ardahan","Artvin","Aydın","Balıkesir","Bartın","Batman","Bayburt","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Düzce","Edirne","Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkâri","Hatay","Iğdır","Isparta","İstanbul","İzmir","Kahramanmaraş","Karabük","Karaman","Kars","Kastamonu","Kayseri","Kırıkkale","Kırklareli","Kırşehir","Kilis","Kocaeli","Konya","Kütahya","Malatya","Manisa","Mardin","Mersin","Muğla","Muş","Nevşehir","Niğde","Ordu","Osmaniye","Rize","Sakarya","Samsun","Siirt","Sinop","Sivas","Şanlıurfa","Şırnak","Tekirdağ","Tokat","Trabzon","Tunceli","Uşak","Van","Yalova","Yozgat","Zonguldak"];

const UNI_TYPES = [
  { id: "devlet", label: "Devlet üniversitesi" },
  { id: "vakif", label: "Vakıf üniversitesi" },
];

/* s(): kısa yazım için yardımcı. crit alanları boşsa o şart aranmaz. */
function s(id, name, provider, ptype, kind, amountText, amount, deadlineDays, crit, summary) {
  return { id, name, provider, ptype, kind, amountText, amount, deadlineDays, crit, summary, sample: true };
}
const ALL_UNI = ["onlisans", "lisans"];
const EAST = ["Erzurum", "Kars", "Ağrı", "Van", "Muş", "Bitlis", "Hakkâri", "Iğdır", "Ardahan", "Bingöl", "Tunceli"];

const SCHOLARSHIPS = [
  s("kuzey-ihtiyac", "İhtiyaç Bursu", "Kuzey Işığı Vakfı", "Vakıf", "İhtiyaç bursu", "Aylık 4.000 ₺", 40000, 21,
    { levels: ALL_UNI, minGpa: 2.0, maxIncome: 40000 }, "Maddi imkânı sınırlı, akademik olarak devam eden öğrencilere 10 ay boyunca aylık destek."),
  s("marmara-basari", "Başarı Bursu", "Marmara Gençlik Derneği", "Dernek", "Başarı bursu", "Aylık 3.000 ₺", 30000, 9,
    { levels: ["lisans"], minGpa: 3.0 }, "Not ortalaması yüksek lisans öğrencilerine gelirden bağımsız başarı desteği."),
  s("bilge-bilisim", "Bilişim Geleceği Bursu", "Bilge Yazılım A.Ş.", "Şirket", "Alan bursu", "Aylık 5.000 ₺ + staj", 50000, 34,
    { levels: ["lisans", "yl"], minGpa: 2.75, fields: ["bilisim", "muhendislik"] }, "Yazılım ve bilgisayar alanında okuyanlara burs ve yaz stajı olanağı."),
  s("mavi-liman", "Genç Yetenek Bursu", "Mavi Liman Bankası", "Banka", "Alan bursu", "Aylık 3.500 ₺", 35000, 16,
    { levels: ["lisans"], minGpa: 2.5, fields: ["isletme"] }, "İktisat, işletme ve yönetim bilişim sistemleri öğrencilerine bankacılık odaklı burs."),
  s("yesilvadi-hemsehri", "Hemşehri Eğitim Desteği", "Yeşil Vadi Belediyesi", "Belediye", "Bölge bursu", "Aylık 2.000 ₺", 20000, 27,
    { levels: ALL_UNI, minGpa: 2.0, maxIncome: 40000, cities: ["Zonguldak", "Bartın", "Karabük"] }, "Batı Karadeniz'de nüfusa kayıtlı veya ikamet eden üniversite öğrencilerine destek."),
  s("doguanadolu-genclik", "Bölge Gençlik Bursu", "Doğu Anadolu Kalkınma Vakfı", "Vakıf", "Bölge bursu", "Aylık 4.500 ₺", 45000, 19,
    { levels: ALL_UNI, minGpa: 2.0, maxIncome: 20000, cities: EAST }, "Doğu Anadolu'dan gelen, düşük gelirli öğrencilere barınma ve eğitim desteği."),
  s("ege-muhendis", "Mühendislik Bursu", "Ege Mühendisler Derneği", "Dernek", "Alan bursu", "Aylık 3.200 ₺", 32000, 12,
    { levels: ["lisans"], minGpa: 2.5, fields: ["muhendislik", "fen"] }, "Mühendislik ve fen bilimleri öğrencilerine mesleki gelişim desteğiyle birlikte burs."),
  s("kadin-girisimci", "Kadın Öğrenci Bursu", "Anadolu Kadın Girişimciler Vakfı", "Vakıf", "Başarı bursu", "Aylık 3.000 ₺", 30000, 45,
    { levels: ALL_UNI, minGpa: 2.5, requiresAny: ["kiz"] }, "Kadın öğrencilere burs ve mentorluk programı."),
  s("ilk-nesil", "İlk Nesil Üniversiteli Programı", "Fidan Eğitim Vakfı", "Vakıf", "İhtiyaç bursu", "Aylık 3.500 ₺", 35000, 60,
    { levels: ALL_UNI, maxIncome: 70000, requiresAny: ["ilk-nesil"] }, "Ailesinde üniversite okuyan ilk kişi olan öğrencilere burs ve kariyer eğitimi."),
  s("engelsiz-gelecek", "Eğitim Desteği", "Engelsiz Gelecek Vakfı", "Vakıf", "Destek", "Aylık 5.000 ₺", 60000, null,
    { levels: ["onlisans", "lisans", "yl"], requiresAny: ["engelli"] }, "Engelli öğrencilere yıl boyunca sürekli başvuruya açık eğitim desteği."),
  s("saglik-hekim", "Hekim Adayı Bursu", "Sağlık Bilimleri Vakfı", "Vakıf", "Alan bursu", "Aylık 4.000 ₺", 40000, 18,
    { levels: ["lisans"], minGpa: 3.0, fields: ["saglik"] }, "Tıp, diş hekimliği ve eczacılık öğrencilerine burs."),
  s("ogretmen-gelecek", "Geleceğin Öğretmenleri Bursu", "Işık Eğitim Vakfı", "Vakıf", "Alan bursu", "Aylık 2.500 ₺", 25000, 22,
    { levels: ["lisans"], minGpa: 2.75, fields: ["egitim"] }, "Öğretmenlik programlarında okuyan öğrencilere burs ve atölye programı."),
  s("hukuk-genclik", "Hukuk Gençliği Bursu", "Adalet ve Hukuk Derneği", "Dernek", "Alan bursu", "Aylık 3.000 ₺", 30000, 38,
    { levels: ["lisans"], minGpa: 2.5, fields: ["hukuk"] }, "Hukuk fakültesi öğrencilerine burs ve stajyer avukatlık eğitimi."),
  s("sanat-tasarim", "Sanat ve Tasarım Destek Bursu", "Renkli Sokak Sanat Vakfı", "Vakıf", "Yetenek bursu", "Aylık 2.500 ₺", 25000, 30,
    { levels: ALL_UNI, requiresAny: ["sanat"] }, "Sanat, müzik ve tasarım alanında başarısını belgeleyen öğrencilere destek."),
  s("sporcu-ogrenci", "Sporcu Öğrenci Bursu", "Spor Kulüpleri Birliği", "Dernek", "Yetenek bursu", "Aylık 3.000 ₺", 30000, 14,
    { levels: ALL_UNI, minGpa: 2.0, requiresAny: ["spor"] }, "Lisanslı sporcu öğrencilere eğitim ve antrenman desteği."),
  s("bilim-olimpiyat", "Bilim Olimpiyatları Destek Bursu", "Merak Bilim Vakfı", "Vakıf", "Başarı bursu", "Aylık 6.000 ₺", 60000, 41,
    { levels: ["lisans", "yl"], minGpa: 3.0, requiresAny: ["olimpiyat"] }, "Ulusal ve uluslararası yarışmalarda derece alan öğrencilere yüksek tutarlı burs."),
  s("genc-girisimci", "Genç Girişimci Hibesi", "Kıvılcım Girişim Fonu", "Vakıf", "Hibe", "Tek sefer 25.000 ₺", 25000, 52,
    { levels: ["lisans", "yl"], requiresAny: ["girisim"] }, "Projesini ya da girişim fikrini hayata geçirmek isteyen öğrencilere tek seferlik hibe."),
  s("gonullu-genclik", "Gönüllü Gençlik Bursu", "El Ele Toplum Derneği", "Dernek", "Yetenek bursu", "Aylık 2.000 ₺", 20000, 11,
    { levels: ALL_UNI, minGpa: 2.0, requiresAny: ["gonullu"] }, "Sivil toplumda gönüllü çalışan öğrencilere destek."),
  s("oksuz-yetim", "Öksüz ve Yetim Öğrenci Bursu", "Şefkat Eğitim Vakfı", "Vakıf", "İhtiyaç bursu", "Aylık 4.000 ₺", 40000, null,
    { levels: ALL_UNI, requiresAny: ["oksuz"] }, "Anne veya babasını kaybeden öğrencilere sürekli başvuruya açık burs."),
  s("sehit-gazi", "Şehit ve Gazi Yakını Eğitim Bursu", "Vefa Eğitim Vakfı", "Vakıf", "Destek", "Aylık 4.500 ₺", 45000, null,
    { levels: ALL_UNI, requiresAny: ["sehit"] }, "Şehit ve gazi yakınlarına sürekli başvuruya açık eğitim desteği."),
  s("vakif-uni-destek", "Vakıf Üniversitesi Öğrenci Desteği", "Aydınlık Yarınlar Vakfı", "Vakıf", "Öğrenim ücreti", "Öğrenim ücretinin %25'i", 60000, 25,
    { levels: ["lisans"], minGpa: 2.5, maxIncome: 40000, uniTypes: ["vakif"] }, "Vakıf üniversitesinde okuyan düşük gelirli öğrencilere öğrenim ücreti indirimi."),
  s("yl-arastirma", "Yüksek Lisans Araştırma Bursu", "Ufuk Bilim Vakfı", "Vakıf", "Araştırma bursu", "Aylık 8.000 ₺", 80000, 33,
    { levels: ["yl", "dr"], minGpa: 3.0 }, "Tezli yüksek lisans ve doktora öğrencilerine araştırma desteği."),
  s("onlisans-meslek", "Meslek Yüksekokulu Bursu", "Esnaf ve Sanayici Derneği", "Dernek", "İhtiyaç bursu", "Aylık 2.200 ₺", 22000, 19,
    { levels: ["onlisans"], minGpa: 2.0, maxIncome: 40000 }, "Meslek yüksekokulu öğrencilerine istihdam odaklı burs."),
  s("yurt-barinma", "Yurt ve Barınma Desteği", "Kuzey Işığı Vakfı", "Vakıf", "Barınma", "Aylık 2.500 ₺", 25000, 6,
    { levels: ALL_UNI, maxIncome: 20000 }, "Yurt veya kira masrafı için düşük gelirli öğrencilere barınma desteği."),
  s("enerji-surdurulebilir", "Enerji ve Sürdürülebilirlik Bursu", "Gün Enerji A.Ş.", "Şirket", "Alan bursu", "Aylık 3.500 ₺", 35000, 26,
    { levels: ["lisans", "yl"], minGpa: 2.75, fields: ["muhendislik", "fen"] }, "Enerji, çevre ve sürdürülebilirlik alanındaki öğrencilere burs ve staj."),
  s("veri-yapay-zeka", "Veri ve Yapay Zekâ Bursu", "Veri Çağı Vakfı", "Vakıf", "Alan bursu", "Aylık 4.500 ₺", 45000, 29,
    { levels: ["lisans", "yl"], minGpa: 2.5, fields: ["bilisim", "isletme", "muhendislik", "fen"] }, "Veri analizi ve yapay zekâ ile ilgilenen öğrencilere burs ve mentorluk."),
];
/* son başvuru tarihini bugüne göre hesapla (örnek veri her zaman güncel görünsün) */
(function () {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  for (const b of SCHOLARSHIPS) {
    b.deadline = b.deadlineDays == null ? null : new Date(now.getTime() + b.deadlineDays * 86400000);
  }
})();
