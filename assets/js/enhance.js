// hiệu ứng nâng cao
(function () {
  "use strict";

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const canHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  // loader
  function initLoader() {
    const loader = document.querySelector(".loader");
    if (!loader) return;
    const hide = () => loader.classList.add("is-done");
    window.addEventListener("load", () => setTimeout(hide, 450));
    // Fallback nếu 'load' đã bắn trước đó
    setTimeout(hide, 2500);
  }

  // con trỏ tuỳ biến + particle nền
  function initCursor() {
    if (!canHover) return; // bỏ qua trên thiết bị cảm ứng

    const cursor = document.createElement("div");
    cursor.className = "cursor-arrow";
    document.body.appendChild(cursor);
    document.body.classList.add("has-custom-cursor");

    document.addEventListener("pointermove", (e) => {
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    });

    document
      .querySelectorAll(
        "a, button, .btn, .btn-rounded-full, .cursor-pointer, " +
          ".portfolio__filter-item, .according-btn, .search-btn, " +
          ".offcanvaTragger, .offcanvaClose, .dropdown, input",
      )
      .forEach((el) => {
        el.addEventListener("mouseenter", () => cursor.classList.add("hand"));
        el.addEventListener("mouseleave", () =>
          cursor.classList.remove("hand"),
        );
      });

    document.addEventListener("mouseleave", () => (cursor.style.opacity = "0"));
    document.addEventListener("mouseenter", () => (cursor.style.opacity = "1"));

    // --- particle nền lơ lửng ---
    if (prefersReduced) return; // không tạo particle nếu người dùng muốn giảm chuyển động

    const layer = document.createElement("div");
    layer.className = "particle-layer";
    document.body.appendChild(layer);

    for (let i = 0; i < 50; i++) {
      const particle = document.createElement("div");
      particle.classList.add("particle");
      particle.style.left = Math.random() * 100 + "vw";
      particle.style.animationDuration = 8 + Math.random() * 10 + "s";
      particle.style.animationDelay = Math.random() * 5 + "s";
      layer.appendChild(particle);
    }
  }

  // gán data-reveal tự động rồi để IntersectionObserver lo
  function tagReveals() {
    const map = [
      [".section-head", "up"],
      [".counter__intro", "left"],
      [".counter__cards", "stagger"],
      [".about__media", "left"],
      [".about__content", "right"],
      [".programs__grid", "stagger"],
      [".portfolio__filter", "up"],
      [".portfolio__stage", "zoom"],
      [".services__head-left", "left"],
      [".services__head-right", "right"],
      [".services__slider-wrap", "up"],
      [".faq__media", "left"],
      [".faq__head", "right"],
      [".accordion-item", "up"],
      [".team__grid", "stagger"],
      [".student-age__intro", "left"],
      [".student-age__boxes", "stagger"],
      [".testimonial__intro", "left"],
      [".testimonial__desc", "right"],
      [".blog__head", "up"],
      [".blog__grid", "stagger"],
      [".newsletter__media", "left"],
      [".newsletter__content", "right"],
      [".footer__grid", "stagger"],
    ];

    const clearWow = (root) => {
      root.querySelectorAll(".wow").forEach((w) => {
        w.classList.remove("wow", "fadeInUp", "fadeInLeft", "fadeInRight");
        w.style.visibility = "visible";
      });
      root.classList.remove("wow", "fadeInUp", "fadeInLeft", "fadeInRight");
    };

    map.forEach(([sel, type]) => {
      document.querySelectorAll(sel).forEach((el) => {
        clearWow(el);
        if (type === "stagger") {
          el.setAttribute("data-stagger", "");
        } else {
          el.setAttribute("data-reveal", type);
        }
      });
    });

    // Tiêu đề section: bọc nội dung để trượt lên theo dòng.
    // Gỡ 'wow' để không xung đột với animate.css/WOW (tránh ẩn kép).
    document.querySelectorAll(".section-head__title").forEach((title) => {
      title.classList.remove("wow", "fadeInUp");
      title.style.visibility = "visible";
      title.classList.add("reveal-title");
      const inner = document.createElement("span");
      inner.className = "line-inner";
      while (title.firstChild) inner.appendChild(title.firstChild);
      title.appendChild(inner);
    });
  }

  function initReveal() {
    const items = document.querySelectorAll(
      "[data-reveal], [data-stagger], .reveal-title",
    );
    if (!items.length) return;

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;

          if (el.hasAttribute("data-stagger")) {
            Array.from(el.children).forEach((child, i) => {
              child.style.transitionDelay =
                (prefersReduced ? 0 : i * 0.09) + "s";
            });
          }
          el.classList.add("is-visible");
          obs.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    items.forEach((el) => io.observe(el));
  }

  function initParallax() {
    if (prefersReduced) return;

    const layers = [];
    const add = (sel, speed) =>
      document
        .querySelectorAll(sel)
        .forEach((el) => layers.push({ el, speed }));

    add(".banner__painting", -0.06);
    add(".banner__circle--tl", 0.12);
    add(".banner__circle--ml", 0.18);
    add(".banner__circle--br", -0.14);
    add(".programs__shape", 0.16);
    add(".services__shape", 0.12);
    add(".student-age__shape--animal", 0.2);
    add(".student-age__shape--tree", -0.08);
    add(".about__badges", 0.06);

    let ticking = false;
    function update() {
      const vh = window.innerHeight;
      layers.forEach(({ el, speed }) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const offset = (center - vh / 2) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    }
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true },
    );
    update();
  }

  function initMagnetic() {
    if (!canHover || prefersReduced) return;
    const targets = document.querySelectorAll(
      ".btn:not(.liquid-btn), .btn-rounded-full:not(.liquid-btn), " +
        ".footer__scroll-up, .portfolio-card__link",
    );
    const strength = 0.35;

    targets.forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  function initRipple() {
    const targets = document.querySelectorAll(
      ".btn:not(.liquid-btn), .btn-rounded-full:not(.liquid-btn), " +
        ".newsletter__submit, .portfolio__filter-item",
    );
    targets.forEach((el) => {
      el.addEventListener("click", (e) => {
        const r = el.getBoundingClientRect();
        const size = Math.max(r.width, r.height);
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.width = ripple.style.height = size + "px";
        ripple.style.left = e.clientX - r.left - size / 2 + "px";
        ripple.style.top = e.clientY - r.top - size / 2 + "px";
        el.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
    });
  }

  // tilt 3d
  function initTilt() {
    if (!canHover || prefersReduced) return;
    const cards = document.querySelectorAll(
      ".program-card, .team-card, .blog-card, .blog-card--feature, .counter-card",
    );
    const max = 8; // độ nghiêng tối đa

    cards.forEach((card) => {
      card.addEventListener("mouseenter", () => {
        // Khi bắt đầu tilt: transform theo chuột tức thời (không trễ),
        // nhưng vẫn cho box-shadow/màu mượt.
        card.style.transition = "transform 0s linear";
      });
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (py - 0.5) * -2 * max;
        const ry = (px - 0.5) * 2 * max;
        card.style.transform =
          "perspective(900px) rotateX(" +
          rx.toFixed(2) +
          "deg) rotateY(" +
          ry.toFixed(2) +
          "deg) translateY(-6px)";
      });
      card.addEventListener("mouseleave", () => {
        // Rời chuột: bật lại transition để card "đàn hồi" về phẳng,
        // vẫn giữ chuyển màu viền/bóng mượt.
        card.style.transition =
          "transform 0.5s var(--ease-bounce), " +
          "box-shadow 0.35s ease, border-color 0.5s ease";
        card.style.transform = "";
      });
    });
  }

  function initScrollProgress() {
    const btn = document.getElementById("scroll-up");
    if (!btn) return;

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 52 52");
    svg.style.cssText =
      "position:absolute;inset:-3px;width:calc(100% + 6px);height:calc(100% + 6px);transform:rotate(-90deg);pointer-events:none;";
    const circle = document.createElementNS(ns, "circle");
    const R = 24;
    const C = 2 * Math.PI * R;
    circle.setAttribute("cx", "26");
    circle.setAttribute("cy", "26");
    circle.setAttribute("r", String(R));
    circle.setAttribute("fill", "none");
    circle.setAttribute("stroke", "var(--secondary)");
    circle.setAttribute("stroke-width", "3");
    circle.setAttribute("stroke-linecap", "round");
    circle.style.strokeDasharray = String(C);
    circle.style.strokeDashoffset = String(C);
    circle.style.transition = "stroke-dashoffset 0.1s linear";
    svg.appendChild(circle);
    btn.appendChild(svg);

    function update() {
      const scrollTop = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const pct = height > 0 ? scrollTop / height : 0;
      circle.style.strokeDashoffset = String(C - C * pct);
      // Ẩn/hiện nút theo vị trí cuộn
      if (scrollTop > 400) {
        btn.style.opacity = "1";
        btn.style.pointerEvents = "auto";
      } else {
        btn.style.opacity = "0";
        btn.style.pointerEvents = "none";
      }
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // counter: bản gốc chỉ chạy 1 lần, thêm observer cho chắc
  function initCounters() {
    const numbers = document.querySelectorAll(".counter-card__number");
    if (!numbers.length) return;

    const parse = (txt) => {
      const m = txt.trim().match(/^([\d.]+)\s*(\D*)$/);
      if (!m) return null;
      return { value: parseFloat(m[1]), suffix: m[2] || "" };
    };

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const parsed = parse(el.textContent);
          obs.unobserve(el);
          if (!parsed) return;

          const { value, suffix } = parsed;
          const dur = 1600;
          const start = performance.now();
          const ease = (t) => 1 - Math.pow(1 - t, 3);

          function step(now) {
            const p = Math.min((now - start) / dur, 1);
            const cur = value * ease(p);
            const shown = value % 1 === 0 ? Math.round(cur) : cur.toFixed(1);
            el.textContent = shown + suffix;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = value + suffix;
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.6 },
    );
    numbers.forEach((n) => io.observe(n));
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      const id = a.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      a.addEventListener("click", (e) => {
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function boot() {
    tagReveals();
    initLoader();
    initCursor();
    initReveal();
    initParallax();
    initMagnetic();
    initRipple();
    initTilt();
    initScrollProgress();
    initCounters();
    initSmoothAnchors();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
