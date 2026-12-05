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
  "documents",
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
window.addEventListener("hashchange", () => setActiveLink(window.location.hash || "#accueil"));

setActiveLink(window.location.hash || "#accueil");
updateActiveSection();

const projectsSection = document.getElementById("projets");
const projectItems = projectsSection?.querySelectorAll(".project-item") ?? [];

if (projectsSection && projectItems.length) {
  projectsSection.classList.add("is-ready");

  if ("IntersectionObserver" in window) {
    const projectsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          projectItems.forEach((item, index) => {
            window.setTimeout(() => item.classList.add("is-visible"), index * 180);
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18 }
    );

    projectsObserver.observe(projectsSection);
  } else {
    projectItems.forEach((item) => item.classList.add("is-visible"));
  }
}
