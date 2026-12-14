"use strict";
/* Ortak: küçük DOM yardımcıları, üst menü, alt bilgi. */

function h(tag, props, ...kids) {
  const n = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === false || v == null) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid);
  return n;
}
const $ = (sel, root) => (root || document).querySelector(sel);

const LOGO_SVG =
  '<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#1e4fd6"/><path d="M9 16.5l5 5 9-11" fill="none" stroke="#ffd84a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function mountChrome(active) {
  const head = $("#site-head");
  if (head) {
    const nav = h("nav", { class: "nav", id: "nav", "aria-label": "Ana menü" },
      h("a", { href: "burslar.html", "aria-current": active === "burslar" ? "page" : null, text: "Burslar" }),
      h("a", { href: "index.html#nasil", text: "Nasıl çalışır" }),
      h("a", { href: "index.html#sss", text: "Sık sorulanlar" }),
      h("a", { class: "btn btn-primary", href: "profil.html", text: loadProfile() ? "Profilimi düzenle" : "Profilini oluştur" }));
    const btn = h("button", { class: "btn btn-ghost btn-sm menu-btn", type: "button", "aria-expanded": "false", "aria-controls": "nav", text: "Menü",
      onclick: (e) => { const open = nav.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", String(open)); } });
    const logo = h("a", { class: "logo", href: "index.html", "aria-label": "BursBul ana sayfa" });
    logo.innerHTML = LOGO_SVG; // sabit, güvenilir SVG
    logo.append(h("span", null, "Burs", h("b", { text: "Bul" })));
    head.append(h("div", { class: "wrap head-in" }, logo, btn, nav));
    head.after(h("div", { class: "demo-note", role: "note", text: "Bu sürümde gösterilen burslar ve kurumlar örnek (kurgusal) veridir. Gerçek burs verisi bir sonraki aşamada bağlanacak." }));
  }
  const foot = $("#site-foot");
  if (foot) {
    foot.append(h("div", { class: "wrap foot-in" },
      h("div", null, h("strong", { text: "BursBul" }), h("p", { text: "Her öğrencinin hak ettiği fırsata ulaşması için." })),
      h("div", null, h("p", { text: "Profilin yalnızca bu cihazdaki tarayıcında saklanır; sunucuya gönderilmez." }),
        h("p", null, h("a", { href: "index.html#sss", text: "Verilerim nasıl korunuyor?" })))));
  }
}

/* Şart listesini çizer. Durum yalnızca simgeyle değil, ekran okuyucu metniyle de verilir. */
function renderChecklist(ul, checks) {
  const icon = { pass: "✓", fail: "✕", unknown: "?" };
  const word = { pass: "Sağlıyor: ", fail: "Sağlamıyor: ", unknown: "Bilgi eksik: " };
  ul.textContent = "";
  for (const c of checks) {
    const title = h("strong", null, h("span", { class: "sr-only", text: word[c.state] }));
    if (c.state === "pass") title.append(h("mark", { text: c.label })); else title.append(c.label);
    ul.append(h("li", { class: c.state },
      h("span", { class: "ico", "aria-hidden": "true", text: icon[c.state] }),
      h("div", null, title, h("span", { class: "d", text: c.detail }))));
  }
}
