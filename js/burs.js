"use strict";
mountChrome("burslar");

const profile = loadProfile();
const root = $("#icerik");
const id = new URLSearchParams(location.search).get("id");
const b = SCHOLARSHIPS.find((x) => x.id === id);

const TRAIT_DOC = {
  "ilk-nesil": "Ebeveynlerin öğrenim durumunu gösteren belge",
  engelli: "Engelli sağlık kurulu raporu",
  oksuz: "Vefat belgesi veya aile kayıt örneği",
  sehit: "Şehit veya gazi yakınlığını gösteren belge",
  olimpiyat: "Derece belgesi",
  spor: "Sporcu lisansı",
  sanat: "Başarını gösteren belge veya portfolyo",
  girisim: "Proje veya girişim özeti",
  gonullu: "Gönüllülük belgesi veya referans",
};

function docsFor(x) {
  const docs = ["Öğrenci belgesi", "Güncel transkript", "Kimlik fotokopisi"];
  if (x.crit.maxIncome != null) docs.push("Aile gelir beyanı veya gelir belgesi");
  if (x.crit.cities && x.crit.cities.length) docs.push("Nüfus kayıt örneği veya yerleşim yeri belgesi");
  for (const t of x.crit.requiresAny || []) if (TRAIT_DOC[t] && !docs.includes(TRAIT_DOC[t])) docs.push(TRAIT_DOC[t]);
  return docs;
}

function notFound() {
  document.title = "Burs bulunamadı – BursBul";
  root.append(h("div", { class: "wrap detail-head" },
    h("div", { class: "empty" }, h("h1", { style: "font-size:1.6rem", text: "Bu burs bulunamadı" }),
      h("p", { text: "Bağlantı eski olabilir ya da burs listeden kaldırılmış olabilir." }),
      h("a", { class: "btn btn-primary", href: "burslar.html", text: "Burs listesine dön" }))));
}

function render() {
  document.title = b.name + " – " + b.provider + " – BursBul";
  const m = profile ? match(profile, b) : null;
  const dleft = daysLeft(b);

  const head = h("div", { class: "wrap detail-head" },
    h("p", { class: "crumb" }, h("a", { href: "burslar.html", text: "Burslar" }), " / " + b.name),
    h("h1", { style: "font-size:clamp(1.9rem,4vw,2.7rem)", text: b.name }),
    h("p", { class: "muted", style: "margin-top:8px" }, b.provider + " (" + b.ptype + ") ", h("span", { class: "badge", text: "Örnek veri" })));

  /* uygunluk */
  const fit = h("section", null, h("h2", { text: "Senin için uygunluk" }));
  if (m) {
    const label = m.status === "eligible" ? (m.unknown ? "Büyük olasılıkla uygunsun; bazı bilgiler eksik." : "Tüm şartları sağlıyorsun.")
      : m.status === "almost" ? "Neredeyse uygunsun; ortalaman az farkla kısa kalıyor." : "Bu burs için şartları sağlamıyorsun.";
    fit.append(h("p", { class: "verdict " + m.status, text: label }));
    const ul = h("ul", { class: "checklist" });
    renderChecklist(ul, m.checks);
    fit.append(ul);
  } else {
    fit.append(h("p", { class: "verdict none", text: "Uygun olup olmadığını görmek için profilini oluştur." }),
      h("a", { class: "btn btn-primary btn-sm", href: "profil.html", text: "Profilini oluştur" }),
      h("p", { class: "muted", style: "margin:16px 0 6px", text: "Bu bursun şartları:" }));
    const ul = h("ul", { class: "checklist" });
    renderChecklist(ul, match({ level: "", traits: [] }, b).checks.map((c) => ({ ...c, state: "unknown", detail: "" })).map((c) => ({ ...c, detail: "Şartı kontrol etmek için profil gerekli." })));
    fit.append(ul);
  }

  const about = h("section", null, h("h2", { text: "Bu burs hakkında" }), h("p", { text: b.summary }),
    h("p", { class: "hint", style: "margin-top:10px", text: "Bu sayfadaki bilgiler örnek veridir. Gerçek verilerde kurumun resmi ilanına bağlantı verilecek." }));
  const docs = h("section", null, h("h2", { text: "Başvuru için hazırlaman gerekenler" }), h("ul", { class: "docs" }, docsFor(b).map((d) => h("li", { text: d }))));
  const steps = h("section", null, h("h2", { text: "Nasıl başvurulur?" }),
    h("ol", { class: "apply-steps" }, h("li", { text: "Yukarıdaki şartları ve son başvuru tarihini kontrol et." }), h("li", { text: "Belgelerini dijital olarak hazırla." }),
      h("li", { text: "Kurumun resmi başvuru sayfasına geç ve formu doldur." }), h("li", { text: "Başvuru onay e-postasını sakla." })));

  /* yan kutu */
  const isSaved = loadSaved().includes(b.id);
  const saveBtn = h("button", { class: "btn", type: "button", "aria-pressed": String(isSaved), text: isSaved ? "Kaydedildi" : "Kaydet",
    onclick: (e) => { const now = toggleSaved(b.id); e.currentTarget.textContent = now ? "Kaydedildi" : "Kaydet"; e.currentTarget.setAttribute("aria-pressed", String(now)); } });
  const aside = h("aside", { class: "aside-box", "aria-label": "Burs özeti" },
    h("dl", null,
      h("div", null, h("dt", { text: "Tutar" }), h("dd", { text: b.amountText })),
      h("div", null, h("dt", { text: "Burs türü" }), h("dd", { text: b.kind })),
      h("div", null, h("dt", { text: "Son başvuru" }), h("dd", { class: dleft != null && dleft <= 7 ? "deadline soon" : "", text: b.deadline ? fmtDate(b.deadline) : "Sürekli açık" }),
        b.deadline ? h("span", { class: "hint", text: deadlineText(b) }) : null)),
    h("button", { class: "btn btn-primary", type: "button", disabled: true, "aria-disabled": "true", text: "Başvuru sayfasına git" }),
    h("p", { class: "hint", style: "margin:6px 0 10px", text: "Örnek veride gerçek bir başvuru bağlantısı yok." }),
    saveBtn);

  /* benzer burslar */
  const similar = matchAll(profile).filter((x) => x.b.id !== b.id && (x.b.kind === b.kind || x.b.ptype === b.ptype) && (!x.m || x.m.status !== "not")).slice(0, 3);
  const more = similar.length ? h("section", null, h("h2", { text: "Benzer burslar" }),
    h("ul", { class: "docs", style: "list-style:none;padding:0" }, similar.map(({ b: s }) => h("li", null, h("a", { href: "burs.html?id=" + encodeURIComponent(s.id), text: s.name }), " – " + s.provider)))) : null;

  root.append(head, h("div", { class: "wrap detail-grid" }, h("div", null, fit, about, docs, steps, more), aside));
}

if (b) render(); else notFound();
