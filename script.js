const tabs = document.querySelectorAll(".capability-tab");
const panels = document.querySelectorAll(".capability-card");
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const revealTargets = document.querySelectorAll(".reveal");
const visual = document.querySelector(".refinery-card");
const progressLine = document.querySelector(".progress-line");
const parallaxCard = document.querySelector(".parallax-card");
const activePage = document.body.dataset.page;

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

updateProgress();
updateParallax();

window.addEventListener("scroll", () => {
  updateProgress();
  updateParallax();
});

if (visual) {
  window.addEventListener("pointermove", (event) => {
    const offsetX = (event.clientX / window.innerWidth - 0.5) * 10;
    const offsetY = (event.clientY / window.innerHeight - 0.5) * 8;
    visual.style.transform = `rotateX(${8 - offsetY}deg) rotateY(${-10 + offsetX}deg)`;
  });
}

form?.addEventListener("submit", (event) => {
  const data = new FormData(form);
  const values = Object.fromEntries(data.entries());
  const missingField = Object.entries(values).find(([, value]) => !String(value).trim());
  const email = String(values.email || "").trim();

  formStatus.className = "form-status";

  if (missingField) {
    event.preventDefault();
    formStatus.textContent = "Please complete all fields before sending your inquiry.";
    formStatus.classList.add("error");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    event.preventDefault();
    formStatus.textContent = "Please enter a valid email address.";
    formStatus.classList.add("error");
    return;
  }

  formStatus.textContent = "Submitting your inquiry...";
  formStatus.classList.add("success");
});
