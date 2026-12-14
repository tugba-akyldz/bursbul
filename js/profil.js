"use strict";
mountChrome("profil");

const TITLES = ["Eğitim durumun", "Ortalama ve konum", "Gelir aralığı", "Başarılar ve özel durumlar", "Kontrol et ve bitir"];
const form = $("#wiz");
let step = 0;
const data = Object.assign({ level: "", uniType: "", field: "", gpa: null, noGpa: false, city: "", income: "", traits: [] }, loadProfile() || {});
data.noGpa = data.gpa == null && !!loadProfile();
data.traits = Array.isArray(data.traits) ? data.traits : [];

function radioGroup(name, legend, options, current, cols) {
  return h("fieldset", { class: "field" }, h("legend", { text: legend }),
    h("div", { class: "choices" + (cols ? " two" : "") },
      options.map((o) => h("label", { class: "choice" },
        h("input", { type: "radio", name, value: o.id, checked: current === o.id ? true : null, onchange: (e) => { data[name] = e.target.value; } }),
        h("span", { text: o.label })))));
}
function selectField(id, label, options, current, placeholder) {
  const sel = h("select", { id, onchange: (e) => { data[id] = e.target.value; } }, h("option", { value: "", text: placeholder }),
    options.map((o) => h("option", { value: o.id, text: o.label })));
  sel.value = current || "";
  return h("div", { class: "field" }, h("label", { for: id, text: label }), sel);
}
function checkGroup(legend, options, hint) {
  return h("fieldset", { class: "field" }, h("legend", { text: legend }), hint ? h("p", { class: "hint", text: hint, style: "margin:0 0 8px" }) : null,
    h("div", { class: "choices" },
      options.map((o) => h("label", { class: "choice" },
        h("input", { type: "checkbox", value: o.id, checked: data.traits.includes(o.id) ? true : null,
          onchange: (e) => { const i = data.traits.indexOf(o.id); if (e.target.checked && i < 0) data.traits.push(o.id); if (!e.target.checked && i >= 0) data.traits.splice(i, 1); } }),
        h("span", { text: o.label })))));
}

function stepBody() {
  if (step === 0) {
    return [
      radioGroup("level", "Eğitim seviyen", LEVELS, data.level, true),
      selectField("uniType", "Üniversite türü", UNI_TYPES, data.uniType, "Seç"),
      selectField("field", "Bölümünün alanı", FIELDS, data.field, "Seç"),
      h("p", { class: "hint", text: "Şimdilik üniversite öğrencileri için burs eşleştiriyoruz. Ortaokul ve lise sonra eklenecek." }),
    ];
  }
  if (step === 1) {
    const gpaInput = h("input", { id: "gpa", type: "text", inputmode: "decimal", autocomplete: "off", placeholder: "Örn. 2,97", "aria-describedby": "gpa-hint",
      value: data.gpa != null ? String(data.gpa).replace(".", ",") : "", disabled: data.noGpa ? true : null });
    gpaInput.addEventListener("input", () => { data.gpa = parseGpa(gpaInput.value); });
    const none = h("input", { type: "checkbox", id: "nogpa", checked: data.noGpa ? true : null,
      onchange: (e) => { data.noGpa = e.target.checked; gpaInput.disabled = data.noGpa; if (data.noGpa) { data.gpa = null; gpaInput.value = ""; } } });
    const citySel = h("select", { id: "city", onchange: (e) => { data.city = e.target.value; } }, h("option", { value: "", text: "Seç" }), CITIES.map((c) => h("option", { value: c, text: c })));
    citySel.value = data.city || "";
    return [
      h("div", { class: "field" }, h("label", { for: "gpa", text: "Genel not ortalaman (4'lük sistem)" }), gpaInput,
        h("p", { class: "hint", id: "gpa-hint", text: "Virgül ya da nokta kullanabilirsin. 0 ile 4 arasında olmalı." }),
        h("label", { class: "choice", style: "margin-top:10px" }, none, h("span", { text: "Henüz ortalamam yok (hazırlık veya 1. sınıf ilk dönem)" }))),
      h("div", { class: "field" }, h("label", { for: "city", text: "Memleket veya ikamet ilin" }), citySel,
        h("p", { class: "hint", text: "Bazı burslar belirli illerdeki öğrencilere verilir." })),
    ];
  }
  if (step === 2) {
    return [radioGroup("income", "Ailenin toplam aylık net geliri", INCOME_BANDS, data.income, false),
      h("p", { class: "hint", text: "Yaklaşık bir aralık yeterli. Belirtmek istemezsen atlayabilirsin; gelir şartı olan burslar \"bilgi eksik\" olarak işaretlenir." })];
  }
  if (step === 3) {
    return [
      checkGroup("Başarılar ve ilgi alanların", ACHIEVEMENTS, "İsteğe bağlı. Bazı burslar belirli başarıları arar."),
      checkGroup("Özel durumlar", SPECIAL, "İsteğe bağlı. Bu bilgiler yalnızca bu cihazda, tarayıcında kalır."),
    ];
  }
  const rows = [
    ["Eğitim seviyesi", labelOf(LEVELS, data.level)],
    ["Üniversite türü", labelOf(UNI_TYPES, data.uniType)],
    ["Bölüm alanı", labelOf(FIELDS, data.field)],
    ["Not ortalaması", data.gpa != null ? fmtGpa(data.gpa) : "Belirtilmedi"],
    ["İl", data.city || "Belirtilmedi"],
    ["Aylık hane geliri", data.income ? labelOf(INCOME_BANDS, data.income) : "Belirtilmedi"],
    ["Başarılar ve özel durumlar", data.traits.length ? data.traits.map((t) => TRAIT_LABEL[t]).join(", ") : "Yok"],
  ];
  const dl = h("dl", { class: "summary-list" });
  for (const [k, v] of rows) dl.append(h("dt", { text: k }), h("dd", { text: v }));
  return [dl, h("p", { class: "hint", style: "margin-top:14px", text: "Bu bilgileri istediğin zaman \"Profilimi düzenle\" ile değiştirebilirsin." })];
}

function parseGpa(v) {
  const n = parseFloat(String(v).trim().replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function validate() {
  if (step === 0) {
    if (!data.level) return "Eğitim seviyeni seç.";
    if (!data.uniType) return "Üniversite türünü seç.";
    if (!data.field) return "Bölümünün alanını seç.";
  }
  if (step === 1) {
    if (!data.noGpa && (data.gpa == null || data.gpa < 0 || data.gpa > 4)) return "Not ortalamanı 0 ile 4 arasında gir ya da \"Henüz ortalamam yok\"u işaretle.";
    if (!data.city) return "İlini seç.";
  }
  if (step === 2 && !data.income) return "Bir gelir aralığı seç. İstemezsen \"Belirtmek istemiyorum\"u seçebilirsin.";
  return "";
}

function render() {
  form.textContent = "";
  $("#step-count").textContent = `Adım ${step + 1} / ${TITLES.length}`;
  const bar = $("#progress");
  bar.textContent = "";
  TITLES.forEach((_, i) => bar.append(h("i", { class: i < step ? "done" : i === step ? "cur" : "" })));
  const title = h("h1", { class: "step-title", tabindex: "-1", style: "font-size:clamp(1.7rem,4vw,2.3rem)", text: TITLES[step] });
  const err = h("p", { class: "err", role: "alert", id: "err", hidden: true });
  const last = step === TITLES.length - 1;
  const actions = h("div", { class: "wiz-actions" },
    step > 0 ? h("button", { class: "btn", type: "button", text: "Geri", onclick: () => { step--; render(); } }) : h("span"),
    h("button", { class: "btn btn-primary", type: "submit", text: last ? "Uygun burslarımı göster" : "Devam" }));
  form.append(title, h("div", { class: "paper" }, stepBody(), err), actions);
  title.focus({ preventScroll: false });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = validate();
  const err = $("#err");
  if (msg) { err.textContent = msg; err.hidden = false; return; }
  if (step < TITLES.length - 1) { step++; render(); return; }
  const profile = { level: data.level, uniType: data.uniType, field: data.field, gpa: data.noGpa ? null : data.gpa, city: data.city, income: data.income, traits: data.traits.slice() };
  if (!saveProfile(profile)) { err.textContent = "Profil kaydedilemedi. Tarayıcın depolamayı engelliyor olabilir (gizli sekme veya çerez engeli)."; err.hidden = false; return; }
  location.href = "burslar.html";
});

render();
