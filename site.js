// Shared behaviour for inner pages: smooth scroll, footer wordmark, hero reveal, hash links.
// Load after GSAP, ScrollTrigger and Lenis. Exposes window.lenis.
gsap.registerPlugin(ScrollTrigger);

// ---- footer wordmark: split into letters, fit to width, drop in on scroll ----
document.querySelectorAll("[data-split]").forEach(el => {
  el.innerHTML = ["Allura", "Events"].map(w =>
    `<span class="word">${[...w].map(c => `<span class="mask"><span class="letter">${c}</span></span>`).join("")}</span>`).join("");
  el.lastElementChild.insertAdjacentHTML("beforeend", "<sup>®</sup>");
});
function fitLogos() {
  document.querySelectorAll(".logo").forEach(el => {
    el.style.fontSize = "100px";
    const avail = el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) * 2;
    el.style.fontSize = (98 * avail / el.scrollWidth) + "px";
  });
}
fitLogos();
document.fonts.ready.then(() => { fitLogos(); ScrollTrigger.refresh(); });
addEventListener("resize", fitLogos);

// ---- smooth scroll ----
const lenis = window.lenis = new Lenis({ lerp: 0.1 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// in-page links (and arriving with #hash) scroll smoothly, clearing the fixed header
const HEADER_OFFSET = -90;
const goTo = (hash, immediate) => {
  const el = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (el) lenis.scrollTo(el, { offset: HEADER_OFFSET, immediate, duration: 1.4, easing: gsap.parseEase("expo.inOut") });
};
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a) return;
  const url = new URL(a.href, location.href);
  if (url.pathname === location.pathname && url.hash) {
    e.preventDefault();
    history.pushState("", "", url.hash);
    goTo(url.hash);
  }
});
// back/forward or an edited address that only changes the #hash. The browser's own anchor jump
// lands first; resync Lenis to it, then glide to the target on the next frame.
const goToAfterJump = () => requestAnimationFrame(() => {
  lenis.scrollTo(scrollY, { immediate: true, force: true });
  requestAnimationFrame(() => goTo(location.hash));
});
addEventListener("hashchange", goToAfterJump);
addEventListener("popstate", goToAfterJump);

// on arrival: stop the browser restoring an old scroll position, wait for fonts/layout, then glide to the hash
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const loaded = new Promise(r => document.readyState === "complete" ? r() : addEventListener("load", r, { once: true }));
Promise.all([loaded, document.fonts.ready]).then(() => setTimeout(() => {
  ScrollTrigger.refresh();
  goTo(location.hash);
}, 150));

// ---- reveals ----
gsap.from(".page-hero .mask > span", { yPercent: 130, duration: 1.8, ease: "expo.out", stagger: .1, delay: .1 });
gsap.from(".page-hero .sub > *", { opacity: 0, y: 20, duration: 1.2, ease: "expo.out", stagger: .08, delay: .5, clearProps: "opacity,transform" });
gsap.utils.toArray(".cta-band h2 .mask > span").forEach(s =>
  gsap.from(s, { yPercent: 130, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: s, start: "top 90%" } }));

