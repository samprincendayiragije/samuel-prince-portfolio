(function () {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav-links");
  const navigationLinks = document.querySelectorAll(".nav-links a");

  function closeMenu() {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  }

  if (menuButton && navigation) {
    menuButton.addEventListener("click", function () {
      const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isExpanded));
      menuButton.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
      navigation.classList.toggle("is-open", !isExpanded);
    });

    navigationLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
  }

  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  const revealElements = document.querySelectorAll("[data-reveal]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  const statusElement = document.getElementById("action-status");
  let statusTimeout;

  function showStatus(message, isError) {
    if (!statusElement) return;
    statusElement.textContent = message;
    statusElement.classList.toggle("is-error", Boolean(isError));
    statusElement.classList.add("is-visible");
    window.clearTimeout(statusTimeout);
    statusTimeout = window.setTimeout(function () {
      statusElement.classList.remove("is-visible");
    }, 4200);
  }

  async function copyText(value, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const temporaryInput = document.createElement("textarea");
        temporaryInput.value = value;
        temporaryInput.setAttribute("readonly", "");
        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";
        document.body.appendChild(temporaryInput);
        temporaryInput.select();
        const copied = document.execCommand("copy");
        temporaryInput.remove();
        if (!copied) throw new Error("Copy command was not successful.");
      }
      showStatus(successMessage, false);
      return true;
    } catch (error) {
      showStatus("Copy was blocked by your browser. Please copy the text manually.", true);
      return false;
    }
  }

  const copyEmailButtons = document.querySelectorAll("[data-copy-email]");
  copyEmailButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      copyText("ndayiragijesamprince@gmail.com", "Email address copied.");
    });
  });

  const shareButtons = document.querySelectorAll("[data-share-page]");
  shareButtons.forEach(function (button) {
    button.addEventListener("click", async function () {
      const shareData = {
        title: "Samuel Prince — Software Developer",
        text: "Explore Samuel Prince's portfolio.",
        url: window.location.href.split("#")[0]
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch (error) {
          if (error.name !== "AbortError") {
            showStatus("Sharing was unavailable. Copying the website link instead.", true);
            await copyText(shareData.url, "Portfolio link copied.");
          }
        }
      } else {
        await copyText(shareData.url, "Portfolio link copied.");
      }
    });
  });

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!contactForm.reportValidity()) return;

      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const subjectInput = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!name || !email || message.length < 8) {
        showStatus("Please complete the required fields before continuing.", true);
        return;
      }

      const subject = subjectInput || "Portfolio enquiry from " + name;
      const body = [
        "Hello Samuel,",
        "",
        message,
        "",
        "Name: " + name,
        "Email: " + email
      ].join("\n");

      const mailtoUrl = "mailto:ndayiragijesamprince@gmail.com"
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(body);

      showStatus("Opening your email app with the message ready to send.", false);
      window.location.href = mailtoUrl;
    });
  }
})();