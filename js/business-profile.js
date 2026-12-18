document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("businessProfileForm");
  if (!form) return;

  const fields = {
    business_name: document.getElementById("businessName"),
    industry: document.getElementById("industry"),
    city: document.getElementById("city"),
    area: document.getElementById("area")
  };

  const saveButton = document.getElementById("saveBusinessProfileButton");
  const messageElement = document.getElementById("businessProfileMessage");

  function showMessage(message, type = "error") {
    messageElement.textContent = message;
    messageElement.className = type === "success"
      ? "form-message success-message"
      : "form-message error-message";
    messageElement.hidden = false;
  }

  try {
    const response = await fetch("http://localhost:5001/api/business-profile", {
      credentials: "include"
    });

    if (response.status === 401) {
      window.location.replace("/pages/login.html");
      return;
    }

    const data = await response.json();

    if (response.ok && data && data.business) {
      Object.entries(fields).forEach(([key, input]) => {
        if (input) input.value = data.business[key] ?? "";
      });
      showMessage("Your existing business profile is loaded.", "success");
    } else if (!response.ok) {
      showMessage(data.error || "Could not load business profile.");
    }
  } catch (error) {
    showMessage("Could not connect to the business profile service.");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const businessProfile = Object.fromEntries(
      Object.entries(fields).map(([key, input]) => [key, input.value.trim()])
    );

    saveButton.disabled = true;

    try {
      const response = await fetch("http://localhost:5001/api/business-profile", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(businessProfile)
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.error || "Could not save business profile.");
      } else {
        showMessage("Business profile saved successfully.", "success");
      }
    } catch (error) {
      showMessage("Could not connect to the business profile service.");
    } finally {
      saveButton.disabled = false;
    }
  });
});

