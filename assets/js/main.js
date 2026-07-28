/* 
   Ascent - main.js (viết lại cho markup BEM, không phụ thuộc Tailwind)
    */

/*  Offcanvas (menu tablet/mobile)  */
const offcanvases = document.querySelectorAll(".offcanvas");
const offcanvasTriggers = document.querySelectorAll(".offcanvaTragger");
const offcanvasCloses = document.querySelectorAll(".offcanvaClose");
const offcanvasOverlays = document.querySelectorAll(".offcanvas-overlay");

const openOffcanvas = () => {
  offcanvases.forEach((el) => el.classList.add("is-open"));
  offcanvasOverlays.forEach((el) => el.classList.add("is-visible"));
};
const closeOffcanvas = () => {
  offcanvases.forEach((el) => el.classList.remove("is-open"));
  offcanvasOverlays.forEach((el) => el.classList.remove("is-visible"));
};

offcanvasTriggers.forEach((item) =>
  item.addEventListener("click", openOffcanvas),
);
offcanvasCloses.forEach((item) =>
  item.addEventListener("click", closeOffcanvas),
);
offcanvasOverlays.forEach((item) =>
  item.addEventListener("click", closeOffcanvas),
);

/*  Dropdown trong offcanvas  */
const dropdowns = document.querySelectorAll(".dropdown");
const dropdownItems = document.querySelectorAll(".dropdown-item");

dropdowns.forEach((trigger, i) => {
  trigger.addEventListener("click", (e) => {
    e.preventDefault();
    dropdownItems.forEach((item, index) => {
      if (i === index) {
        item.classList.toggle("is-open");
      } else {
        item.classList.remove("is-open");
      }
    });
  });
});

/*  Sticky header on scroll  */
const header = document.getElementById("header");
const topHeader = document.getElementById("top-header");

/* Dùng NGƯỠNG CỐ ĐỊNH + vùng đệm (hysteresis) thay cho so sánh hướng cuộn.
   Cách này tránh hiện tượng giật/nhảy khi top-bar co giãn làm đổi chiều
   cao trang (nguyên nhân header "loạn"). */
const COLLAPSE_AT = 120; // cuộn quá mức này → thu gọn top-bar + ghim
const EXPAND_AT = 40; // về dưới mức này → bung top-bar lại
let ticking = false;

function onHeaderScroll() {
  const y = window.scrollY;

  if (y > COLLAPSE_AT) {
    header.classList.add("header-pinned", "is-collapsed");
  } else if (y < EXPAND_AT) {
    header.classList.remove("header-pinned", "is-collapsed");
  }
  // vùng 40–120px: giữ nguyên trạng thái hiện tại → không rung

  header.style.top = "0px"; // luôn dính đỉnh, không bao giờ âm
  ticking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      requestAnimationFrame(onHeaderScroll);
      ticking = true;
    }
  },
  { passive: true },
);

// chạy 1 lần lúc tải để đặt trạng thái đúng
onHeaderScroll();

/*  Search form toggle  */
const searchBtn = document.querySelector(".search-btn");
const searchForm = document.querySelector(".search-form");
const searchClose = document.querySelector(".search-close");

if (searchBtn && searchForm) {
  searchBtn.addEventListener("click", () =>
    searchForm.classList.add("is-open"),
  );
}
if (searchClose && searchForm) {
  searchClose.addEventListener("click", () =>
    searchForm.classList.remove("is-open"),
  );
}
window.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && searchForm) {
    searchForm.classList.remove("is-open");
  }
});

/*  Accordion (FAQ)  */
const accordionItems = document.querySelectorAll(".according-item");
const accordionButtons = document.querySelectorAll(".according-btn");

accordionButtons.forEach((btn) => {
  btn.addEventListener("click", (event) => {
    accordionItems.forEach((item) => item.setAttribute("data-open", "false"));
    event.currentTarget.parentNode.setAttribute("data-open", "true");
  });
});

/*  Portfolio gallery tabs  */
const targetTabs = document.querySelectorAll(".target-tab");
const targetCards = document.querySelectorAll(".target-card");

const displayGroup = (targetName) => {
  targetCards.forEach((card) => {
    if (card.getAttribute("data-target") === targetName) {
      card.classList.add("is-shown");
      card.classList.remove("is-hidden-card");
    } else {
      card.classList.add("is-hidden-card");
      card.classList.remove("is-shown");
    }
  });
};

targetTabs.forEach((tab) => {
  tab.addEventListener("click", (e) => {
    targetTabs.forEach((t) => t.classList.remove("is-active"));
    e.currentTarget.classList.add("is-active");
    displayGroup(e.currentTarget.getAttribute("data-target"));
  });
});

/*  Counter (đếm số khi cuộn tới)  */
const counters = document.querySelectorAll(".counter");

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        startCounting(entry.target);
        observer.unobserve(entry.target);
      }
    });
  },
  { root: null, rootMargin: "0px", threshold: 0.5 },
);

counters.forEach((counter) => {
  if (counter.hasAttribute("data-target")) counterObserver.observe(counter);
});

function startCounting(element) {
  const target = +element.getAttribute("data-target");
  const increment = target / 200;
  let count = 0;

  const update = () => {
    count += increment;
    if (count < target) {
      element.innerText = Math.ceil(count);
      requestAnimationFrame(update);
    } else {
      element.innerText = target;
    }
  };
  update();
}

/*  Scroll to top  */
const scrollUp = document.getElementById("scroll-up");
if (scrollUp) {
  scrollUp.addEventListener("click", () => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  });
}

/*  Swiper sliders  */
const testimonialSwiper = new Swiper(".testimonial-swiper", {
  autoplay: { delay: 5000 },
  loop: true,
  spaceBetween: 30,
  slidesPerView: 1,
});

const partnerSwiper = new Swiper(".partner-swiper", {
  autoplay: { delay: 5000 },
  loop: true,
  spaceBetween: 30,
  centeredSlides: true,
  breakpoints: {
    575: { slidesPerView: 1 },
    700: { slidesPerView: 3 },
    1024: { slidesPerView: 4 },
    1290: { slidesPerView: 5 },
  },
});

/* Service swiper: cần đủ slide để loop + centeredSlides chạy mượt.
   Bản gốc chỉ có 4 slide → nhân bản cho tới khi >= 8 slide, rồi mới
   khởi tạo Swiper với centeredSlides (kiểu card giữa nổi bật như cũ). */
(function ensureServiceSlides() {
  const wrapper = document.querySelector(".service-swiper .swiper-wrapper");
  if (!wrapper) return;
  const originals = Array.from(wrapper.children);
  if (!originals.length) return;
  const MIN_SLIDES = 8;
  let i = 0;
  while (wrapper.children.length < MIN_SLIDES) {
    const clone = originals[i % originals.length].cloneNode(true);
    wrapper.appendChild(clone);
    i++;
  }
})();

const serviceSwiper = new Swiper(".service-swiper", {
  autoplay: {
    delay: 5000,
  },
  loop: true,
  spaceBetween: 0,
  centeredSlides: true,
  pagination: {
    el: ".service-pagination",
    clickable: true,
  },
  breakpoints: {
    320: { slidesPerView: 1 },
    576: { slidesPerView: 2 },
    1024: { slidesPerView: 3 },
    1290: { slidesPerView: 3 },
  },
});

/*  WOW animations  */
if (typeof WOW !== "undefined") {
  new WOW().init();
}
