document.addEventListener("DOMContentLoaded", () => {
  document.body.style.visibility = "hidden";

  fetch("http://localhost:5001/api/auth/me", {
    method: "GET",
    credentials: "include"
  })
    .then((response) => {
      if (!response.ok) {
        window.location.replace("/pages/login.html");
        return;
      }
      document.body.style.visibility = "visible";
    })
    .catch(() => {
      window.location.replace("/pages/login.html");
    });
  const userStorageKey = "shareplusUser";
  const userWelcome = document.querySelector(".user-welcome");
  const sidebar = document.querySelector(".sidebar");
  const sidebarNav = document.querySelector(".sidebar-nav");
  const sidebarFooter = document.querySelector(".sidebar-footer");
  const summaryGrid = document.querySelector(".summary-grid");

  function readStoredUser() {
    try {
      const savedUser =
        sessionStorage.getItem(userStorageKey) ||
        localStorage.getItem(userStorageKey);

      if (!savedUser) {
        return null;
      }

      const user = JSON.parse(savedUser);
      return user && typeof user === "object" ? user : null;
    } catch (error) {
      return null;
    }
  }

  function showWelcomeMessage() {
    if (!userWelcome) {
      return;
    }

    const welcomeLabel = userWelcome.querySelector(".welcome-label");
    const userName = userWelcome.querySelector(".user-copy strong");
    const userAvatar = userWelcome.querySelector(".user-avatar");
    const user = readStoredUser();
    const displayName = user
      ? [user.full_name, user.fullName, user.name, user.username].find(
          (value) => typeof value === "string" && value.trim()
        )
      : null;

    if (!displayName) {
      if (welcomeLabel) {
        welcomeLabel.textContent = "Welcome to SharePlus";
      }
      if (userName) {
        userName.hidden = true;
        userName.style.display = "none";
      }
      if (userAvatar) {
        userAvatar.hidden = true;
        userAvatar.style.display = "none";
      }
      return;
    }

    const name = displayName.trim();
    if (welcomeLabel) {
      welcomeLabel.textContent = "Welcome back,";
    }
    if (userName) {
      userName.textContent = name;
      userName.hidden = false;
      userName.style.display = "";
    }
    if (userAvatar) {
      const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase();
      userAvatar.textContent = initials;
      userAvatar.hidden = false;
      userAvatar.style.display = "";
    }
  }

  function setupMobileNavigation() {
    if (!sidebar || !sidebarNav) {
      return;
    }

    if (!sidebarNav.id) {
      sidebarNav.id = "dashboard-sidebar-navigation";
    }

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "nav-item";
    toggleButton.setAttribute("aria-label", "Toggle dashboard navigation");
    toggleButton.setAttribute("aria-controls", sidebarNav.id);
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.style.display = "none";
    toggleButton.style.background = "transparent";
    toggleButton.style.color = "inherit";
    toggleButton.style.cursor = "pointer";
    toggleButton.style.fontSize = "14px";
    toggleButton.style.fontWeight = "600";
    toggleButton.style.textAlign = "left";

    const icon = document.createElement("span");
    icon.className = "nav-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "☰";

    const label = document.createElement("span");
    label.textContent = "Menu";

    toggleButton.append(icon, label);
    sidebar.insertBefore(toggleButton, sidebarNav);

    const mobileScreen = window.matchMedia("(max-width: 820px)");
    let navigationOpen = false;

    function updateNavigation() {
      if (mobileScreen.matches) {
        toggleButton.style.display = "flex";
        toggleButton.setAttribute("aria-expanded", String(navigationOpen));
        sidebarNav.style.display = navigationOpen ? "flex" : "none";
        if (sidebarFooter) {
          sidebarFooter.style.display = navigationOpen ? "block" : "none";
        }
      } else {
        toggleButton.style.display = "none";
        toggleButton.setAttribute("aria-expanded", "true");
        sidebarNav.style.display = "";
        if (sidebarFooter) {
          sidebarFooter.style.display = "";
        }
      }
    }

    toggleButton.addEventListener("click", () => {
      navigationOpen = !navigationOpen;
      updateNavigation();
    });

    sidebarNav.addEventListener("click", (event) => {
      const link = event.target.closest("a.nav-item");
      if (!link) {
        return;
      }

      if (link.getAttribute("href") === "#") {
        event.preventDefault();
      }

      if (mobileScreen.matches) {
        navigationOpen = false;
        updateNavigation();
      }
    });

    window.addEventListener("resize", updateNavigation);
    updateNavigation();
  }

  function prepareSummaryCards() {
    if (!summaryGrid) {
      return null;
    }

    const fieldLabels = {
      total_resources: "total resources",
      active_resources: "active resources",


    };
    const cards = Array.from(summaryGrid.querySelectorAll(".summary-card"));
    const targets = {};

    Object.entries(fieldLabels).forEach(([field, labelText]) => {
      const card = cards.find((item) => {
        const label = item.querySelector(".card-label");
        return label && label.textContent.trim().toLowerCase() === labelText;
      });

      const value = card && card.querySelector(".card-value");
      if (value) {
        value.textContent = "—";
        targets[field] = value;
      }

      const note = card && card.querySelector(".card-note");
      if (note) {
        note.hidden = true;
      }
    });

    return targets;
  }

  function showSummaryUnavailable(messageText) {
    if (!summaryGrid) {
      return;
    }

    let message = summaryGrid.nextElementSibling;
    if (!message || !message.classList.contains("dashboard-data-message")) {
      message = document.createElement("p");
      message.className = "card-note dashboard-data-message";
      message.setAttribute("role", "alert");
      summaryGrid.insertAdjacentElement("afterend", message);
    }

    message.textContent =
      messageText || "Dashboard summary is unavailable right now. Please try again later.";
  }

  async function loadDashboardSummary() {
    const cardValues = prepareSummaryCards();
    const countFields = [
      "total_resources",
      "active_resources"
    ];

    if (!summaryGrid || !cardValues || countFields.some((field) => !cardValues[field])) {
      return;
    }

    try {
      const response = await fetch("http://localhost:5001/api/dashboard", {
        credentials: "include",
        headers: {
          Accept: "application/json"
        }
      });

      let summary;
      try {
        summary = await response.json();
      } catch (error) {
        showSummaryUnavailable(
          "The dashboard service returned an unreadable response. Please try again later."
        );
        return;
      }

      if (!summary || typeof summary !== "object" || Array.isArray(summary)) {
        showSummaryUnavailable(
          "The dashboard service returned invalid summary data. Please try again later."
        );
        return;
      }

      if (!response.ok) {
        const details = Array.isArray(summary.details)
          ? summary.details.join(" ")
          : "";
        const message = [summary.error, details].filter(Boolean).join(" ");
        showSummaryUnavailable(
          message || `Dashboard data could not be loaded (HTTP ${response.status}).`
        );
        return;
      }

      const hasAllCounts = countFields.every(
        (field) => Number.isSafeInteger(summary[field]) && summary[field] >= 0
      );

      if (!hasAllCounts) {
        showSummaryUnavailable(
          "The dashboard service did not return all summary counts. Please try again later."
        );
        return;
      }

      countFields.forEach((field) => {
        const value = cardValues[field];
        if (value) {
          value.textContent = String(summary[field]);
        }
      });
const message = summaryGrid.nextElementSibling;
      if (message && message.classList.contains("dashboard-data-message")) {
        message.remove();
      }
    } catch (error) {
      showSummaryUnavailable(
        "Could not connect to dashboard data. Please check your connection and try again."
      );
    }
  }

  function setupLogout() {
    const logoutLink = document.querySelector(".logout-link");
    if (!logoutLink) {
      return;
    }

    logoutLink.addEventListener("click", async (event) => {
      event.preventDefault();

      try {
        sessionStorage.removeItem(userStorageKey);
      } catch (error) {
        console.warn("Could not clear the SharePlus session storage.");
      }

      try {
        localStorage.removeItem(userStorageKey);
      } catch (error) {
        console.warn("Could not clear the SharePlus local storage.");
      }

      try {
        await fetch("http://localhost:5001/api/auth/logout", {
          method: "POST",
          credentials: "include"
        });
      } catch (error) {
        console.warn("Could not contact logout service.");
      }

      window.location.assign("/pages/login.html");
    });
  }

  showWelcomeMessage();
  setupMobileNavigation();
  setupLogout();
  loadDashboardSummary();
});




