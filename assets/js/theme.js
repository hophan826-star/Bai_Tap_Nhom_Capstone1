(function () {
  "use strict";

  const STORE_KEY = "ascent-theme";

  /* 
       1. Áp theme + lưu
        */
  function applyTheme(mode) {
    const dark = mode === "dark";
    document.body.classList.toggle("dark", dark);
    try {
      localStorage.setItem(STORE_KEY, mode);
    } catch (e) {}
    redistributeParticles(dark);
    toggleShootingStars(dark);
  }

  function currentTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORE_KEY);
    } catch (e) {}
    if (saved) return saved;
    // lần đầu: theo hệ thống
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }

  /* 
       2. Particle: bóng bóng và sao
        */
  function redistributeParticles(dark) {
    const particles = document.querySelectorAll(".particle");
    particles.forEach((p) => {
      if (dark) {
        // sao: đặt vị trí dọc ngẫu nhiên, dừng "bay"
        p.style.top = Math.random() * 100 + "vh";
        p.style.bottom = "auto";
        p.style.animationDuration = 1.5 + Math.random() * 2.5 + "s";
        p.style.animationDelay = Math.random() * 3 + "s";
      } else {
        // bong bóng: trả về đáy, bay lên như cũ
        p.style.top = "auto";
        p.style.bottom = "-24px";
        p.style.animationDuration = 8 + Math.random() * 10 + "s";
        p.style.animationDelay = Math.random() * 5 + "s";
      }
    });
  }

  /* 
       2b. SAO BĂNG 
        */
  let shootingTimer = null;
  let starLayer = null;

  function ensureStarLayer() {
    if (!starLayer) {
      starLayer = document.createElement("div");
      starLayer.className = "shooting-star-layer";
      document.body.appendChild(starLayer);
    }
    return starLayer;
  }

  function spawnShootingStar() {
    const layer = ensureStarLayer();
    const star = document.createElement("div");
    star.className =
      "shooting-star" + (Math.random() < 0.35 ? " shooting-star--gold" : "");
    // xuất phát ở nửa trên màn, lệch ngang ngẫu nhiên
    star.style.left = Math.random() * 90 + "vw";
    star.style.top = Math.random() * 40 + "vh";
    // thời lượng bay 0.7–1.4s
    const dur = 0.7 + Math.random() * 0.7;
    star.style.animationDuration = dur + "s";
    layer.appendChild(star);
    // xoá sau khi bay xong
    setTimeout(() => star.remove(), dur * 1000 + 100);
  }

  function scheduleNextStar() {
    // khoảng cách giữa các lần
    const gap = 500 + Math.random() * 300;
    shootingTimer = setTimeout(() => {
      // đôi khi bắn 2 cái liền cho đẹp
      spawnShootingStar();
      if (Math.random() < 0.6) {
        setTimeout(spawnShootingStar, 250);
      }
      scheduleNextStar();
    }, gap);
  }

  function toggleShootingStars(dark) {
    if (dark) {
      if (!shootingTimer) {
        ensureStarLayer();
        // bắn một cái ngay cho có, rồi lên lịch tiếp
        setTimeout(spawnShootingStar, 400);
        scheduleNextStar();
      }
    } else {
      if (shootingTimer) {
        clearTimeout(shootingTimer);
        shootingTimer = null;
      }
      if (starLayer) starLayer.innerHTML = "";
    }
  }

  /* 
       3. Tạo nút toggle + kéo thả
        */
  function buildToggle() {
    const btn = document.createElement("button");
    btn.className = "theme-toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Chuyển chế độ sáng/tối");
    btn.innerHTML =
      '<span class="theme-toggle__knob">' +
      '<i class="fa-solid fa-sun"></i>' +
      '<i class="fa-solid fa-moon"></i>' +
      "</span>";
    document.body.appendChild(btn);

    // Khôi phục vị trí đã lưu (nếu có)
    try {
      const pos = JSON.parse(
        localStorage.getItem(STORE_KEY + "-pos") || "null",
      );
      if (pos && typeof pos.left === "number") {
        btn.style.left = pos.left + "px";
        btn.style.top = pos.top + "px";
        btn.style.right = "auto";
      }
    } catch (e) {}

    /*  kéo thả  */
    let dragging = false;
    let moved = false;
    let offsetX = 0;
    let offsetY = 0;

    const pointerDown = (e) => {
      dragging = true;
      moved = false;
      btn.classList.add("is-dragging");
      const rect = btn.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      offsetX = pt.clientX - rect.left;
      offsetY = pt.clientY - rect.top;
      // chuyển sang định vị theo left/top
      btn.style.left = rect.left + "px";
      btn.style.top = rect.top + "px";
      btn.style.right = "auto";
      e.preventDefault();
    };

    const pointerMove = (e) => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      let x = pt.clientX - offsetX;
      let y = pt.clientY - offsetY;
      // giữ trong màn hình
      const maxX = window.innerWidth - btn.offsetWidth;
      const maxY = window.innerHeight - btn.offsetHeight;
      x = Math.max(0, Math.min(maxX, x));
      y = Math.max(0, Math.min(maxY, y));
      btn.style.left = x + "px";
      btn.style.top = y + "px";
      moved = true;
    };

    const pointerUp = () => {
      if (!dragging) return;
      dragging = false;
      btn.classList.remove("is-dragging");
      // lưu vị trí
      try {
        localStorage.setItem(
          STORE_KEY + "-pos",
          JSON.stringify({
            left: parseInt(btn.style.left, 10) || 0,
            top: parseInt(btn.style.top, 10) || 0,
          }),
        );
      } catch (e) {}
    };

    btn.addEventListener("mousedown", pointerDown);
    window.addEventListener("mousemove", pointerMove);
    window.addEventListener("mouseup", pointerUp);
    btn.addEventListener("touchstart", pointerDown, { passive: false });
    window.addEventListener("touchmove", pointerMove, { passive: false });
    window.addEventListener("touchend", pointerUp);

    // Click để đổi theme - chỉ khi KHÔNG kéo
    btn.addEventListener("click", () => {
      if (moved) return; // vừa kéo xong thì bỏ qua click
      const next = document.body.classList.contains("dark") ? "light" : "dark";
      applyTheme(next);
    });

    // Vùng toggle: tạm hiện con trỏ hệ thống để kéo tự nhiên
    btn.addEventListener("mouseenter", () => showSystemCursor(true));
    btn.addEventListener("mouseleave", () => {
      if (!dragging) showSystemCursor(false);
    });
  }

  /* 4. Con trỏ: khi rê lên vùng kéo được / thanh cuộn → hiện lại
          con trỏ hệ thống (bỏ ẩn) để thao tác như bình thường.*/
  function showSystemCursor(on) {
    if (!document.body.classList.contains("has-custom-cursor")) return;
    document.body.classList.toggle("show-system-cursor", on);
    const arrow = document.querySelector(".cursor-arrow");
    if (arrow) arrow.style.opacity = on ? "0" : "1";
  }

  //  con trỏ tới sát mép phải (vùng thanh cuộn) → hiện cursor thường
  function watchScrollbarZone() {
    if (!document.body.classList.contains("has-custom-cursor")) return;
    window.addEventListener(
      "mousemove",
      (e) => {
        const nearScrollbar = e.clientX >= window.innerWidth - 16;
        showSystemCursor(nearScrollbar);
      },
      { passive: true },
    );
  }

  /* BOOT */
  function boot() {
    applyTheme(currentTheme());
    buildToggle();
    watchScrollbarZone();

    //  theo dõi đổi theme hệ thống
    if (window.matchMedia) {
      window
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", (e) => {
          let saved = null;
          try {
            saved = localStorage.getItem(STORE_KEY);
          } catch (err) {}
          if (!saved) applyTheme(e.matches ? "dark" : "light");
        });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.setTheme = applyTheme;
})();
