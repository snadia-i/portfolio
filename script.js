const page = document.body.dataset.page;
const menu = document.querySelector("#site-menu");
const menuButton = document.querySelector(".mobile-menu-button");
const clock = document.querySelector("#live-clock");

/* =========================================================
   ACTIVE NAVIGATION LINK
   ========================================================= */

document.querySelectorAll(".site-menu a[data-page]").forEach((link) => {
  if (link.dataset.page === page) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
});

/* =========================================================
   MOBILE MENU
   ========================================================= */

if (menuButton && menu) {
  menuButton.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");

    menuButton.setAttribute(
      "aria-expanded",
      String(isOpen)
    );
  });
}

/* =========================================================
   LIVE CLOCK
   ========================================================= */

function updateClock() {
  if (!clock) return;

  const now = new Date();

  clock.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

updateClock();
setInterval(updateClock, 30000);

/* =========================================================
   MAXIMIZE AND RESTORE WINDOWS
   ========================================================= */

function updatePageScrollLock() {
  const hasMaximizedWindow = Boolean(
    document.querySelector(".retro-window.is-maximized")
  );

  document.body.classList.toggle(
    "window-maximized",
    hasMaximizedWindow
  );
}

document.querySelectorAll("[data-window]").forEach((windowElement) => {
  const maximizeButton =
    windowElement.querySelector("[data-maximize]");

  if (!maximizeButton || maximizeButton.disabled) {
    return;
  }

  maximizeButton.addEventListener("click", () => {
    const isMaximized =
      windowElement.classList.toggle("is-maximized");

    maximizeButton.textContent = isMaximized ? "▣" : "□";

    maximizeButton.setAttribute(
      "aria-label",
      isMaximized
        ? "Restore window"
        : "Maximize window"
    );

    updatePageScrollLock();
  });
});

/* =========================================================
   PAGE FADE TRANSITIONS
   ========================================================= */

const transitionDuration = 500;

function showPage() {
  document.body.classList.remove("page-exit");

  requestAnimationFrame(() => {
    document.body.classList.add("page-loaded");
  });
}

showPage();

window.addEventListener("pageshow", showPage);

document.addEventListener("click", (event) => {
  const link = event.target.closest("a");

  if (!link) return;

  const destination = link.getAttribute("href");

  if (
    !destination ||
    destination.startsWith("#") ||
    destination.startsWith("mailto:") ||
    destination.startsWith("tel:") ||
    link.hasAttribute("download") ||
    link.target === "_blank" ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const destinationUrl = new URL(
    link.href,
    window.location.href
  );

  if (destinationUrl.origin !== window.location.origin) {
    return;
  }

  if (destinationUrl.href === window.location.href) {
    return;
  }

  event.preventDefault();

  document.body.classList.remove("page-loaded");
  document.body.classList.add("page-exit");

  window.setTimeout(() => {
    window.location.href = destinationUrl.href;
  }, transitionDuration);
});

/* =========================================================
   RESUME WINDOW
   ========================================================= */

const openResumeButton =
  document.querySelector("#open-resume");

const resumeOverlay =
  document.querySelector("#resume-overlay");

const closeResumeButton =
  document.querySelector(".resume-close");

function openResume(event) {
  event?.preventDefault();
  event?.stopPropagation();

  if (!resumeOverlay) return;

  resumeOverlay.hidden = false;
  document.body.classList.add("resume-open");

  closeResumeButton?.focus();
}

function closeResume() {
  if (!resumeOverlay) return;

  resumeOverlay.hidden = true;
  document.body.classList.remove("resume-open");

  openResumeButton?.focus();
}

openResumeButton?.addEventListener(
  "click",
  openResume
);

closeResumeButton?.addEventListener(
  "click",
  closeResume
);

resumeOverlay?.addEventListener("click", (event) => {
  if (event.target === resumeOverlay) {
    closeResume();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    resumeOverlay &&
    !resumeOverlay.hidden
  ) {
    closeResume();
  }
});

/* =========================================================
   PROJECT IMAGE GALLERIES
   ========================================================= */

document.querySelectorAll(".project-media").forEach((gallery) => {
  const imageContainer =
    gallery.querySelector(".project-image");

  const previousButton =
    gallery.querySelector(".gallery-prev");

  const nextButton =
    gallery.querySelector(".gallery-next");

  const dotsContainer =
    gallery.querySelector(".gallery-dots");

  const controls =
    gallery.querySelector(".gallery-controls");

  if (
    !imageContainer ||
    !previousButton ||
    !nextButton ||
    !dotsContainer
  ) {
    return;
  }

  const images = Array.from(
    imageContainer.querySelectorAll("img")
  );

  if (images.length === 0) {
    return;
  }

  let currentIndex = 0;

  /*
    Remove any manually written dots from the HTML.
    The JavaScript creates the correct number automatically.
  */
  dotsContainer.innerHTML = "";

  const dots = images.map((image, index) => {
    const dot = document.createElement("button");

    dot.type = "button";

    dot.setAttribute(
      "aria-label",
      `View image ${index + 1}`
    );

    dot.addEventListener("click", () => {
      currentIndex = index;
      updateGallery();
    });

    dotsContainer.appendChild(dot);

    return dot;
  });

  function updateGallery() {
    images.forEach((image, index) => {
      const isActive = index === currentIndex;

      image.hidden = !isActive;
      image.style.display = isActive ? "block" : "none";
    });

    dots.forEach((dot, index) => {
      const isActive = index === currentIndex;

      dot.classList.toggle("active", isActive);

      dot.setAttribute(
        "aria-current",
        isActive ? "true" : "false"
      );
    });
  }

  function showPreviousImage() {
    currentIndex =
      (currentIndex - 1 + images.length) %
      images.length;

    updateGallery();
  }

  function showNextImage() {
    currentIndex =
      (currentIndex + 1) %
      images.length;

    updateGallery();
  }

  if (images.length === 1) {
    previousButton.disabled = true;
    nextButton.disabled = true;

    controls?.classList.add("single-image");
  } else {
    previousButton.disabled = false;
    nextButton.disabled = false;

    controls?.classList.remove("single-image");

    previousButton.addEventListener(
      "click",
      showPreviousImage
    );

    nextButton.addEventListener(
      "click",
      showNextImage
    );
  }

  /* Return gallery buttons to normal after tapping on mobile */
  [previousButton, nextButton].forEach((button) => {
    button.addEventListener("touchend", () => {
      window.setTimeout(() => {
        button.blur();
      }, 100);
    });

    button.addEventListener("pointerup", () => {
      button.blur();
    });
  });

  updateGallery();
});