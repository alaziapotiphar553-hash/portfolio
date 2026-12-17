const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const navLinks = navigation?.querySelectorAll(".nav-link") ?? [];
const navigationTrail = document.querySelector(".navigation-trail");
const navigationTrailLine = navigationTrail?.querySelector(".navigation-trail-line");
const navigationTrailProgress = navigationTrail?.querySelector(".navigation-trail-progress");
const navigationTrailLight = navigationTrail?.querySelector(".navigation-trail-light");
const brandImage = document.querySelector(".computer-logo");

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
  menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  navigation.classList.toggle("is-open", !isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setActiveLink(link.getAttribute("href") ?? "#accueil");
    navigation?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open menu");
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

const updateNavigationTrail = () => {
  if (!(navigationTrail instanceof SVGSVGElement) ||
      !(navigationTrailLine instanceof SVGPolylineElement) ||
      !(navigationTrailProgress instanceof SVGPolylineElement) ||
      !(navigationTrailLight instanceof SVGCircleElement) ||
      !(brandImage instanceof HTMLElement) ||
      navLinks.length === 0) return;

  const header = navigationTrail.parentElement;
  if (!header) return;

  const headerRect = header.getBoundingClientRect();
  const logoRect = brandImage.getBoundingClientRect();
  const points = [
    { x: logoRect.right - headerRect.left, y: logoRect.top + logoRect.height / 2 - headerRect.top },
    ...Array.from(navLinks, (link) => {
      const rect = link.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - headerRect.left,
        y: rect.top + rect.height / 2 - headerRect.top,
      };
    }),
  ];

  navigationTrail.setAttribute("viewBox", `0 0 ${headerRect.width} ${headerRect.height}`);
  navigationTrailLine.setAttribute("points", points.map(({ x, y }) => `${x},${y}`).join(" "));

  const scrollPosition = window.scrollY;
  const sectionAnchors = [
    { position: 0, linkIndex: -1 },
    ...trackedSections.slice(1).map((section) => ({
      position: section.getBoundingClientRect().top + window.scrollY,
      linkIndex: Array.from(navLinks).findIndex((link) => link.getAttribute("href") === `#${section.id}`),
    })),
  ].filter((anchor) => anchor.linkIndex >= 0 || (anchor.position === 0 && anchor.linkIndex === -1));

  if (!sectionAnchors.length) return;

  let currentAnchor = 0;
  while (currentAnchor < sectionAnchors.length - 1 &&
         sectionAnchors[currentAnchor + 1].position <= scrollPosition) {
    currentAnchor += 1;
  }

  const from = sectionAnchors[currentAnchor];
  const to = sectionAnchors[Math.min(currentAnchor + 1, sectionAnchors.length - 1)];
  const segmentLength = to.position - from.position;
  const progress = segmentLength > 0
    ? Math.max(0, Math.min(1, (scrollPosition - from.position) / segmentLength))
    : 0;
  const fromPoint = points[from.linkIndex + 1];
  const toPoint = points[to.linkIndex + 1];
  const lightPoint = {
    x: fromPoint.x + (toPoint.x - fromPoint.x) * progress,
    y: fromPoint.y + (toPoint.y - fromPoint.y) * progress,
  };
  const progressPoints = points.slice(0, from.linkIndex + 2);
  progressPoints.push(lightPoint);

  navigationTrailProgress.setAttribute("points", progressPoints.map(({ x, y }) => `${x},${y}`).join(" "));
  navigationTrailLight.setAttribute("cx", String(lightPoint.x));
  navigationTrailLight.setAttribute("cy", String(lightPoint.y));
};

const updateActiveSection = () => {
  const headerOffset = (document.querySelector(".site-header")?.offsetHeight ?? 66) + 24;
  let currentHash = "#accueil";

  for (const section of trackedSections) {
    if (section.getBoundingClientRect().top <= headerOffset) {
      currentHash = `#${section.id}`;
    }
  }

  setActiveLink(currentHash);
  updateNavigationTrail();
};

window.addEventListener("scroll", updateActiveSection, { passive: true });
window.addEventListener("resize", updateActiveSection);
window.addEventListener("hashchange", () => {
  setActiveLink(window.location.hash || "#accueil");
  navigation?.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open menu");
});

setActiveLink(window.location.hash || "#accueil");
updateActiveSection();

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const cursorGlow = document.createElement("span");
  cursorGlow.className = "cursor-glow";
  cursorGlow.setAttribute("aria-hidden", "true");
  document.body.append(cursorGlow);

  window.addEventListener("pointermove", (event) => {
    cursorGlow.style.setProperty("--cursor-x", `${event.clientX}px`);
    cursorGlow.style.setProperty("--cursor-y", `${event.clientY}px`);
    cursorGlow.classList.add("is-visible");
  });

  document.documentElement.addEventListener("pointerleave", () => {
    cursorGlow.classList.remove("is-visible");
  });
}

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
  projectsSection.classList.add("is-ready");

  projectItems.forEach((item) => {
    const welcomeMessage = document.createElement("span");
    welcomeMessage.className = "project-welcome";
    welcomeMessage.setAttribute("aria-hidden", "true");
    welcomeMessage.textContent = item.querySelector(".project-link")
      ? "Welcome! Select the link to explore this project."
      : "Welcome! This project is currently in development.";
    item.append(welcomeMessage);
  });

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
    `Name: ${name}`,
    `Email address: ${email}`,
    `Website: ${website || "Not provided"}`,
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
