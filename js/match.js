"use strict";
/* BursBul – profil saklama ve eşleştirme motoru (data.js'ten sonra yüklenir) */

const PROFILE_KEY = "bursbul:profil:v1";
const SAVED_KEY = "bursbul:kayitli:v1";

function loadProfile() {
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    return p && typeof p === "object" && p.level ? p : null;
  } catch (e) { return null; }
}
function saveProfile(p) {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); return true; } catch (e) { return false; }
}
function clearProfile() {
  try { localStorage.removeItem(PROFILE_KEY); } catch (e) { /* yoksay */ }
}
function loadSaved() {
  try {
    const a = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  } catch (e) { return []; }
}
function toggleSaved(id) {
  const list = loadSaved();
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1); else list.push(id);
  try { localStorage.setItem(SAVED_KEY, JSON.stringify(list)); } catch (e) { /* yoksay */ }
  return i < 0;
}

const labelOf = (list, id) => (list.find((x) => x.id === id) || { label: id }).label;
const fmtGpa = (n) => n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtTl = (n) => n.toLocaleString("tr-TR") + " ₺";

/* Bir bursu bir profille karşılaştırır.
   Her şart: pass (sağlıyor), fail (sağlamıyor), unknown (profilde bilgi yok). */
function match(profile, b) {
  const c = b.crit;
  const checks = [];
  const add = (key, label, state, detail) => checks.push({ key, label, state, detail });

  const levelNames = c.levels.map((id) => labelOf(LEVELS, id)).join(" / ");
  add("level", "Eğitim seviyesi: " + levelNames,
    c.levels.includes(profile.level) ? "pass" : "fail",
    c.levels.includes(profile.level) ? "Seviyen bu burs için uygun." : `Bu burs ${levelNames.toLowerCase()} öğrencilerine açık; sen ${labelOf(LEVELS, profile.level).toLowerCase()} seçtin.`);

  if (c.minGpa != null) {
    const label = "Not ortalaması: en az " + fmtGpa(c.minGpa);
    if (profile.gpa == null) add("gpa", label, "unknown", "Ortalamanı girmedin; başvuruda transkriptin istenecek.");
    else if (profile.gpa >= c.minGpa) add("gpa", label, "pass", `Ortalaman ${fmtGpa(profile.gpa)}, şartı karşılıyor.`);
    else add("gpa", label, "fail", `Ortalaman ${fmtGpa(profile.gpa)}; gereken en az ${fmtGpa(c.minGpa)}.`);
  }

  if (c.maxIncome != null) {
    const band = INCOME_BANDS.find((x) => x.id === profile.income);
    const label = "Aylık hane geliri: en çok " + fmtTl(c.maxIncome);
    if (!band || band.max == null) add("income", label, "unknown", "Gelir aralığını belirtmedin; başvuruda gelir belgesi istenebilir.");
    else if (band.max <= c.maxIncome) add("income", label, "pass", `Seçtiğin aralık (${band.label}) şartın altında.`);
    else add("income", label, "fail", `Seçtiğin aralık (${band.label}) üst sınırın üzerinde.`);
  }

  if (c.cities && c.cities.length) {
    const label = "Memleket veya ikamet ili: " + (c.cities.length > 4 ? c.cities.slice(0, 4).join(", ") + " ve diğerleri" : c.cities.join(", "));
    if (!profile.city) add("city", label, "unknown", "İlini girmedin.");
    else if (c.cities.includes(profile.city)) add("city", label, "pass", `${profile.city} listede.`);
    else add("city", label, "fail", `${profile.city} bu burs için listelenen iller arasında değil.`);
  }

  if (c.fields && c.fields.length) {
    const names = c.fields.map((id) => labelOf(FIELDS, id));
    const label = "Bölüm alanı: " + names.join(", ");
    if (!profile.field) add("field", label, "unknown", "Bölüm alanını girmedin.");
    else if (c.fields.includes(profile.field)) add("field", label, "pass", `${labelOf(FIELDS, profile.field)} alanı kapsamda.`);
    else add("field", label, "fail", `${labelOf(FIELDS, profile.field)} alanı bu burs kapsamında değil.`);
  }

  if (c.uniTypes && c.uniTypes.length) {
    const names = c.uniTypes.map((id) => labelOf(UNI_TYPES, id));
    const label = "Üniversite türü: " + names.join(" / ");
    if (!profile.uniType) add("uni", label, "unknown", "Üniversite türünü girmedin.");
    else if (c.uniTypes.includes(profile.uniType)) add("uni", label, "pass", "Üniversite türün uygun.");
    else add("uni", label, "fail", `Bu burs yalnızca ${names.join(" / ").toLowerCase()} öğrencilerine.`);
  }

  if (c.requiresAny && c.requiresAny.length) {
    const names = c.requiresAny.map((id) => TRAIT_LABEL[id]);
    const label = "Aranan durum: " + names.join(" veya ");
    const traits = profile.traits || [];
    if (c.requiresAny.some((id) => traits.includes(id))) add("traits", label, "pass", "Profilinde bu durum işaretli.");
    else add("traits", label, "fail", "Profilinde bu durum işaretli değil.");
  }

  const pass = checks.filter((x) => x.state === "pass").length;
  const unknown = checks.filter((x) => x.state === "unknown").length;
  const fails = checks.filter((x) => x.state === "fail");
  let score = Math.round((100 * (pass + 0.5 * unknown)) / checks.length);
  /* "Neredeyse uygun": tek eksik şart ortalama ve fark en fazla 0,30 ise. Değiştirilemeyen şartlar (alan, il, durum) "uygun değil" sayılır. */
  const nearGpa = fails.length === 1 && fails[0].key === "gpa" && c.minGpa - profile.gpa <= 0.3;
  let status = fails.length === 0 ? "eligible" : nearGpa ? "almost" : "not";
  if (status === "almost") score = Math.min(score, 79);
  if (status === "not") score = Math.min(score, 59);
  return { status, score, checks, fails, unknown, pass };
}

/* Profil yoksa her burs "none" durumunda döner. */
function matchAll(profile, list) {
  return (list || SCHOLARSHIPS).map((b) => ({ b, m: profile ? match(profile, b) : null }));
}

/* son başvuru metni */
function daysLeft(b) {
  if (!b.deadline) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((b.deadline - today) / 86400000);
}
function fmtDate(d) { return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }); }
function deadlineText(b) {
  const d = daysLeft(b);
  if (d == null) return "Sürekli açık";
  if (d < 0) return "Süresi doldu";
  if (d === 0) return "Bugün son gün";
  return d + " gün kaldı";
}
