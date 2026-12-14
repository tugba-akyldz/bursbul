"use strict";
mountChrome("burslar");

const profile = loadProfile();
const root = $("#icerik");
const state = { q: "", fit: profile ? "ok" : "all", kind: "", ptype: "", soon: false, saved: false, sort: profile ? "fit" : "deadline" };

const KINDS = [...new Set(SCHOLARSHIPS.map((b) => b.kind))].sort((a, b) => a.localeCompare(b, "tr"));
const PTYPES = [...new Set(SCHOLARSHIPS.map((b) => b.ptype))].sort((a, b) => a.localeCompare(b, "tr"));

function profileChips() {
  const chips = [labelOf(LEVELS, profile.level), labelOf(FIELDS, profile.field), profile.gpa != null ? "Ortalama " + fmtGpa(profile.gpa) : "Ortalama yok", profile.city];
  if (profile.income && profile.income !== "none") chips.push("Gelir " + labelOf(INCOME_BANDS, profile.income));
  return chips.map((c) => h("span", { class: "chip", text: c }));
}

function selectBox(id, label, options, current, onchange) {
  const sel = h("select", { id, onchange: (e) => onchange(e.target.value) }, options.map((o) => h("option", { value: o.v, text: o.t })));
  sel.value = current;
  return h("div", { class: "field" }, h("label", { for: id, text: label }), sel);
}

function buildShell() {
  const head = h("div", { class: "wrap page-head" }, h("h1", { style: "font-size:clamp(1.9rem,4vw,2.6rem)", text: "Burslar" }));
  if (profile) {
    head.append(h("div", { class: "profile-bar" }, h("div", { class: "chips", "aria-label": "Profilin" }, profileChips()),
      h("a", { class: "btn btn-sm", href: "profil.html", text: "Profilimi düzenle" })));
  }
  const fitOptions = profile
    ? [{ v: "ok", t: "Uygun ve neredeyse uygun olanlar" }, { v: "eligible", t: "Yalnızca uygun olanlar" }, { v: "all", t: "Tümü" }]
    : [{ v: "all", t: "Tümü" }];
  const filters = h("aside", { class: "filters", "aria-label": "Filtreler" }, h("h2", { text: "Filtrele" }),
    h("div", { class: "field" }, h("label", { for: "q", text: "Ara" }),
      h("input", { id: "q", type: "search", placeholder: "Burs veya kurum adı", oninput: (e) => { state.q = e.target.value; draw(); } })),
    profile ? selectBox("fit", "Uygunluk", fitOptions, state.fit, (v) => { state.fit = v; draw(); }) : null,
    selectBox("kind", "Burs türü", [{ v: "", t: "Tümü" }, ...KINDS.map((k) => ({ v: k, t: k }))], "", (v) => { state.kind = v; draw(); }),
    selectBox("ptype", "Veren kurum", [{ v: "", t: "Tümü" }, ...PTYPES.map((k) => ({ v: k, t: k }))], "", (v) => { state.ptype = v; draw(); }),
    h("label", { class: "choice" }, h("input", { type: "checkbox", onchange: (e) => { state.soon = e.target.checked; draw(); } }), h("span", { text: "Son başvurusu 30 gün içinde olanlar" })),
    h("label", { class: "choice", style: "margin-top:8px" }, h("input", { type: "checkbox", onchange: (e) => { state.saved = e.target.checked; draw(); } }), h("span", { text: "Yalnızca kaydettiklerim" })));

  const sortOptions = [...(profile ? [{ v: "fit", t: "En uygun" }] : []), { v: "deadline", t: "Son başvuru tarihi" }, { v: "amount", t: "Tutar (yüksekten düşüğe)" }];
  const toolbar = h("div", { class: "toolbar" }, h("p", { class: "count", id: "count", "aria-live": "polite" }),
    h("div", null, h("label", { class: "sr-only", for: "sort", text: "Sırala" }),
      (() => { const s = h("select", { id: "sort", onchange: (e) => { state.sort = e.target.value; draw(); } }, sortOptions.map((o) => h("option", { value: o.v, text: o.t }))); s.value = state.sort; return s; })()));
  const body = h("div", { class: "wrap layout" }, filters, h("div", null,
    profile ? null : h("div", { class: "banner" }, h("p", null, h("strong", { text: "Sana uygun olanları görmek için profilini oluştur." }), " Şimdilik tüm örnek burslar listeleniyor."),
      h("a", { class: "btn btn-primary btn-sm", href: "profil.html", text: "Profilini oluştur" })),
    toolbar, h("div", { class: "rows", id: "rows" })));
  root.append(head, body);
}

function visible() {
  const q = state.q.trim().toLocaleLowerCase("tr");
  const saved = loadSaved();
  let list = matchAll(profile).filter(({ b, m }) => {
    if (q && !(b.name + " " + b.provider + " " + b.summary).toLocaleLowerCase("tr").includes(q)) return false;
    if (state.kind && b.kind !== state.kind) return false;
    if (state.ptype && b.ptype !== state.ptype) return false;
    if (state.soon) { const d = daysLeft(b); if (d == null || d > 30) return false; }
    if (state.saved && !saved.includes(b.id)) return false;
    if (m && state.fit === "ok" && m.status === "not") return false;
    if (m && state.fit === "eligible" && m.status !== "eligible") return false;
    return true;
  });
  const dl = (b) => (b.deadline ? b.deadline.getTime() : Infinity);
  list.sort((x, y) => {
    if (state.sort === "fit" && x.m && y.m) return y.m.score - x.m.score || dl(x.b) - dl(y.b);
    if (state.sort === "amount") return y.b.amount - x.b.amount;
    return dl(x.b) - dl(y.b);
  });
  return list;
}

function matchBox(m) {
  if (!m) return null;
  const label = m.status === "eligible" ? (m.unknown ? "Büyük olasılıkla uygun" : "Uygun") : m.status === "almost" ? "Neredeyse uygun" : "Uygun değil";
  return h("div", { class: "match " + m.status }, h("div", { class: "pct", text: "%" + m.score }), h("span", { class: "lbl", text: label }));
}

function why(m) {
  if (!m) return null;
  if (m.status === "eligible" && !m.unknown) return h("p", { class: "why", text: "Tüm şartları sağlıyorsun." });
  if (m.status === "eligible") {
    const u = m.checks.filter((c) => c.state === "unknown").map((c) => c.label).join("; ");
    return h("p", { class: "why", text: "Bilgi eksik: " + u });
  }
  return h("p", { class: "why" }, h("b", { text: m.status === "almost" ? "Eksik kalan şart: " : "Uygun olmama nedeni: " }), m.fails.map((c) => c.detail).join(" "));
}

function row(b, m) {
  const dleft = daysLeft(b);
  const isSaved = loadSaved().includes(b.id);
  const save = h("button", { class: "save", type: "button", "aria-pressed": String(isSaved), "aria-label": (isSaved ? "Kaydedilenlerden çıkar: " : "Kaydet: ") + b.name, text: isSaved ? "Kaydedildi" : "Kaydet",
    onclick: () => { toggleSaved(b.id); draw(); } });
  return h("article", { class: "row " + (m ? m.status : "") },
    h("div", null, h("h3", null, h("a", { href: "burs.html?id=" + encodeURIComponent(b.id), text: b.name })),
      h("p", { class: "prov" }, b.provider + " (" + b.ptype + ") ", h("span", { class: "badge", text: "Örnek" }))),
    h("div", { class: "side" }, matchBox(m), save),
    h("p", { class: "sum", text: b.summary }),
    h("dl", { class: "facts", style: "margin:0" },
      h("div", null, h("dt", { text: "Tutar:" }), h("dd", { text: b.amountText })),
      h("div", null, h("dt", { text: "Tür:" }), h("dd", { text: b.kind })),
      h("div", null, h("dt", { text: "Son başvuru:" }), h("dd", { class: "deadline" + (dleft != null && dleft <= 7 ? " soon" : ""), text: b.deadline ? fmtDate(b.deadline) + " (" + deadlineText(b) + ")" : "Sürekli açık" }))),
    why(m));
}

function draw() {
  const list = visible();
  const rows = $("#rows");
  rows.textContent = "";
  const hidden = profile && state.fit !== "all" ? matchAll(profile).filter((x) => x.m.status === "not").length : 0;
  $("#count").textContent = list.length + " burs listeleniyor";
  if (!list.length) {
    rows.append(h("div", { class: "empty" }, h("h3", { text: "Bu filtrelerle burs bulunamadı" }),
      h("p", { text: "Filtreleri gevşetmeyi dene" + (profile && state.fit !== "all" ? " ya da uygun olmayanları da göster." : ".") }),
      profile && state.fit !== "all" ? h("button", { class: "btn", type: "button", text: "Tümünü göster", onclick: () => { state.fit = "all"; $("#fit").value = "all"; draw(); } }) : null));
    return;
  }
  for (const { b, m } of list) rows.append(row(b, m));
  if (hidden) rows.append(h("p", { class: "hint", text: `${hidden} burs profiline uymadığı için gizlendi. "Uygunluk" filtresinden "Tümü"nü seçerek görebilirsin.` }));
}

buildShell();
draw();
