"use strict";
mountChrome("home");

/* ---- canlı eşleştirici ---- */
(function () {
  const gpa = $("#m-gpa"), income = $("#m-income"), field = $("#m-field"), city = $("#m-city");
  for (const b of INCOME_BANDS.filter((x) => x.id !== "none")) income.append(h("option", { value: b.id, text: b.label }));
  income.value = "b2";
  for (const f of FIELDS) field.append(h("option", { value: f.id, text: f.label }));
  field.value = "isletme";
  for (const c of CITIES) city.append(h("option", { value: c, text: c }));
  city.value = "İstanbul";

  function run() {
    const value = parseFloat(gpa.value);
    $("#m-gpa-out").textContent = fmtGpa(value);
    const profile = { level: "lisans", uniType: "devlet", gpa: value, income: income.value, field: field.value, city: city.value, traits: [] };
    const all = matchAll(profile);
    const eligible = all.filter((x) => x.m.status === "eligible").sort((a, b) => b.b.amount - a.b.amount);
    const almost = all.filter((x) => x.m.status === "almost").length;
    $("#m-num").textContent = String(eligible.length);
    $("#m-text").textContent = eligible.length === 1 ? "burs şartlarına uyuyor" : "burs şartlarına uyuyor";
    const list = $("#m-list");
    list.textContent = "";
    for (const x of eligible.slice(0, 3)) {
      list.append(h("li", null, h("span", { text: x.b.name + " · " + x.b.provider }), h("span", { class: "amt", text: x.b.amountText })));
    }
    if (!eligible.length) list.append(h("li", null, h("span", { text: "Bu bilgilerle şartlarına uyan örnek burs yok." })));
    $("#m-note").textContent = almost
      ? `${almost} burs ise ortalamanın az farkla altında kalıyor. Örnek veri üzerinde, lisans öğrencisi olarak hesaplanır.`
      : "Örnek veri üzerinde canlı eşleştirme. Lisans öğrencisi olarak hesaplanır.";
  }
  for (const el of [gpa, income, field, city]) el.addEventListener("input", run);
  run();
})();

/* ---- şart listesi örneği ---- */
(function () {
  const demo = { level: "lisans", uniType: "devlet", gpa: 2.9, income: "b2", field: "isletme", city: "Ankara", traits: [] };
  const b = SCHOLARSHIPS.find((x) => x.id === "bilge-bilisim");
  const m = match(demo, b);
  $("#ex-title").textContent = b.name + " (" + b.provider + ")";
  $("#ex-sub").textContent = "Örnek profil: lisans öğrencisi, ortalama 2,90, İktisat / İşletme / YBS.";
  renderChecklist($("#ex-list"), m.checks);
})();
