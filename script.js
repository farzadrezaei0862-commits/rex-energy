const tabs = document.querySelectorAll(".capability-tab");
const panels = document.querySelectorAll(".capability-card");
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const revealTargets = document.querySelectorAll(".reveal");
const visual = document.querySelector(".refinery-card");
const progressLine = document.querySelector(".progress-line");
const parallaxCard = document.querySelector(".parallax-card");
const scrollFloatElements = document.querySelectorAll("[data-scroll-speed]");
const activePage = document.body.dataset.page;
const descriptionMeta = document.getElementById("page-description");
const translations = window.REX_TRANSLATIONS || {};

const getLanguage = () => localStorage.getItem("rex-language") || "en";

const setLanguage = (language) => {
  const pack = translations[language] || translations.en;
  if (!pack) {
    return;
  }

  const isRtl = language === "ar" || language === "fa";
  document.documentElement.lang = language;
  document.documentElement.dir = isRtl ? "rtl" : "ltr";
  localStorage.setItem("rex-language", language);

  const meta = pack.meta?.[activePage];
  if (meta) {
    document.title = meta.title;
    if (descriptionMeta) {
      descriptionMeta.setAttribute("content", meta.description);
    }
  }

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (pack.text?.[key]) {
      node.textContent = pack.text[key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    const key = node.dataset.i18nPlaceholder;
    if (pack.text?.[key]) {
      node.setAttribute("placeholder", pack.text[key]);
    }
  });

  document.querySelectorAll("[data-lang-btn]").forEach((button) => {
    button.classList.toggle("active", button.dataset.langBtn === language);
  });
};

for (const button of document.querySelectorAll("[data-lang-btn]")) {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.langBtn);
  });
}

for (const link of document.querySelectorAll("[data-nav]")) {
  link.classList.toggle("active", link.dataset.nav === activePage);
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 }
  );

  for (const target of revealTargets) {
    observer.observe(target);
  }
} else {
  for (const target of revealTargets) {
    target.classList.add("visible");
  }
}

for (const tab of tabs) {
  tab.addEventListener("click", () => {
    const targetPanel = tab.dataset.target;

    for (const button of tabs) {
      button.classList.toggle("active", button === tab);
    }

    for (const panel of panels) {
      panel.classList.toggle("active", panel.dataset.panel === targetPanel);
    }
  });
}

const updateProgress = () => {
  if (!progressLine) {
    return;
  }

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressLine.style.width = `${Math.min(progress, 100)}%`;
};

const updateParallax = () => {
  if (!parallaxCard) {
    return;
  }

  const rect = parallaxCard.getBoundingClientRect();
  const distance = rect.top + rect.height / 2 - window.innerHeight / 2;
  parallaxCard.style.transform = `translateY(${distance * -0.04}px)`;
};

const updateScrollFloats = () => {
  for (const element of scrollFloatElements) {
    const speed = Number(element.dataset.scrollSpeed || 0.1);
    const rect = element.getBoundingClientRect();
    const offset = rect.top + rect.height / 2 - window.innerHeight / 2;
    element.style.transform = `translateY(${offset * -speed}px)`;
  }
};

updateProgress();
updateParallax();
updateScrollFloats();

window.addEventListener("scroll", () => {
  updateProgress();
  updateParallax();
  updateScrollFloats();
});

if (visual) {
  window.addEventListener("pointermove", (event) => {
    const offsetX = (event.clientX / window.innerWidth - 0.5) * 10;
    const offsetY = (event.clientY / window.innerHeight - 0.5) * 8;
    visual.style.transform = `rotateX(${8 - offsetY}deg) rotateY(${-10 + offsetX}deg)`;
  });
}

form?.addEventListener("submit", (event) => {
  const pack = translations[getLanguage()] || translations.en;
  const data = new FormData(form);
  const values = Object.fromEntries(data.entries());
  const missingField = Object.entries(values).find(([, value]) => !String(value).trim());
  const email = String(values.email || "").trim();

  formStatus.className = "form-status";

  if (missingField) {
    event.preventDefault();
    formStatus.textContent = pack.text["status.missing"];
    formStatus.classList.add("error");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    event.preventDefault();
    formStatus.textContent = pack.text["status.email"];
    formStatus.classList.add("error");
    return;
  }

  formStatus.textContent = pack.text["status.submitting"];
  formStatus.classList.add("success");
});

setLanguage(getLanguage());
