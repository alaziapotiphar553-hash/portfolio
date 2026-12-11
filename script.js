const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const navLinks = navigation?.querySelectorAll(".nav-link") ?? [];

const setActiveLink = (hash) => {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === hash;
    link.classList.toggle("is-active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

menuToggle?.addEventListener("click", () => {
  if (!navigation) return;
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
  navigation.classList.toggle("is-open", !isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setActiveLink(link.getAttribute("href") ?? "#accueil");
    navigation?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Ouvrir le menu");
  });
});

const trackedSections = [
  "accueil",
  "apropos",
  "competences",
  "projets",
  "formations",
  "contact",
]
  .map((id) => document.getElementById(id))
  .filter((section) => section !== null);

const updateActiveSection = () => {
  const headerOffset = (document.querySelector(".site-header")?.offsetHeight ?? 66) + 24;
  let currentHash = "#accueil";

  for (const section of trackedSections) {
    if (section.getBoundingClientRect().top <= headerOffset) {
      currentHash = `#${section.id}`;
    }
  }

  setActiveLink(currentHash);
};

window.addEventListener("scroll", updateActiveSection, { passive: true });
window.addEventListener("resize", updateActiveSection);
window.addEventListener("hashchange", () => {
  setActiveLink(window.location.hash || "#accueil");
  navigation?.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Ouvrir le menu");
});

setActiveLink(window.location.hash || "#accueil");
updateActiveSection();

const revealCards = document.querySelectorAll(
  ".profile-details > div, .skill-list > li, .project-item, .timeline > li, .language-list > li, .contact-card"
);

revealCards.forEach((card, index) => {
  card.classList.add("reveal-card");
  card.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 70}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
  );

  revealCards.forEach((card) => revealObserver.observe(card));
} else {
  revealCards.forEach((card) => card.classList.add("is-visible"));
}

const projectsSection = document.getElementById("projets");
const projectItems = projectsSection?.querySelectorAll(".project-item") ?? [];

if (projectsSection && projectItems.length) {
  if ("IntersectionObserver" in window) {
    const projectsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1 }
    );

    projectItems.forEach((item) => projectsObserver.observe(item));
  } else {
    projectItems.forEach((item) => item.classList.add("is-visible"));
  }
}

const contactForm = document.getElementById("contact-form");

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = String(formData.get("nom") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const website = String(formData.get("site_web") ?? "").trim();
  const subject = String(formData.get("sujet") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  const body = [
    `Nom: ${name}`,
    `Adresse e-mail: ${email}`,
    `Site web: ${website || "Non renseigné"}`,
    "",
    message,
  ].join("\n");

  window.location.href = `mailto:alaziapotiphar553@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const computerShowcase = document.querySelector(".computer-showcase");

if (computerShowcase) {
  const revealComputerShowcase = () => {
    computerShowcase.classList.add("is-visible");
    computerShowcase.dispatchEvent(new Event("computer-showcase:visible"));
  };

  if ("IntersectionObserver" in window) {
    const computerShowcaseObserver = new IntersectionObserver(
      (entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        revealComputerShowcase();
        observer.disconnect();
      },
      { threshold: 0.2 }
    );

    computerShowcaseObserver.observe(computerShowcase);
  } else {
    revealComputerShowcase();
  }
}
