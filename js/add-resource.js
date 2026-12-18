document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("resourceForm");
  if (!form) {
    return;
  }

  const fields = {
    title: document.getElementById("resourceTitle"),
    category: document.getElementById("resourceCategory"),
    description: document.getElementById("resourceDescription"),
    quantity: document.getElementById("resourceQuantity"),
    unit: document.getElementById("resourceUnit"),
    price: document.getElementById("resourcePrice"),
    area: document.getElementById("resourceArea")
  };
  const submitButton = document.getElementById("submitResourceButton");
  const messageElement = document.getElementById("formMessage");

  if (Object.values(fields).some((field) => !field) || !submitButton || !messageElement) {
    console.error("The Add Resource form is missing required elements.");
    return;
  }

  function showMessage(message, type) {
    messageElement.textContent = message;
    messageElement.className =
      type === "success"
        ? "form-message success-message"
        : "form-message error-message";
    messageElement.setAttribute("role", type === "success" ? "status" : "alert");
    messageElement.hidden = false;
  }

  function getErrorMessage(data, fallback) {
    if (data && typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
    if (data && typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
    return fallback;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    messageElement.hidden = true;

    if (!form.reportValidity()) {
      return;
    }

    const quantity = Number(fields.quantity.value);
    if (!Number.isFinite(quantity) || quantity < 0) {
      showMessage("Enter a valid quantity greater than or equal to zero.", "error");
      fields.quantity.focus();
      return;
    }

    const resource = {
      title: fields.title.value.trim(),
      category: fields.category.value.trim(),
      description: fields.description.value.trim(),
      quantity,
      unit: fields.unit.value.trim(),
      area: fields.area.value.trim()
    };

    if (fields.price.value.trim()) {
      const price = Number(fields.price.value);
      if (!Number.isFinite(price) || price < 0) {
        showMessage("Enter a valid price greater than or equal to zero.", "error");
        fields.price.focus();
        return;
      }
      resource.price = price;
    }

    submitButton.disabled = true;

    try {
      const response = await fetch("http://localhost:5001/api/resources", {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(resource)
      });

      if (response.redirected) {
        showMessage("Your session may have expired. Please sign in again.", "error");
        return;
      }

      let responseData = {};
      if (response.status !== 204) {
        try {
          responseData = await response.json();
        } catch (error) {
          showMessage(
            response.ok
              ? "The resource service returned an unreadable response."
              : `Could not submit the resource (HTTP ${response.status}).`,
            "error"
          );
          return;
        }
      }

      if (!response.ok) {
        showMessage(
          getErrorMessage(responseData, `Could not submit the resource (HTTP ${response.status}).`),
          "error"
        );
        return;
      }

      if (
        responseData &&
        typeof responseData.error === "string" &&
        responseData.error.trim()
      ) {
        showMessage(responseData.error, "error");
        return;
      }

      showMessage(
        getErrorMessage(responseData, "Resource submitted successfully."),
        "success"
      );
      window.setTimeout(() => {
        window.location.assign("/pages/resources.html");
      }, 700);
    } catch (error) {
      showMessage(
        "Could not connect to the resource service. Please try again later.",
        "error"
      );
    } finally {
      if (messageElement.classList.contains("error-message")) {
        submitButton.disabled = false;
      }
    }
  });
});



