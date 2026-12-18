document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");

  if (!form) {
    return;
  }

  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const showPassword = document.getElementById("showPassword");
  const loginButton = document.getElementById("loginButton");
  const fieldErrorElements = new Map();

  // Use the custom messages below instead of the browser's built-in messages.
  form.noValidate = true;

  function getErrorElement(field) {
    if (fieldErrorElements.has(field)) {
      return fieldErrorElements.get(field);
    }

    const container = field.closest(".form-group");
    if (!container) {
      return null;
    }

    let errorElement = container.querySelector(".field-error");
    if (!errorElement) {
      errorElement = document.createElement("p");
      errorElement.className = "field-error";
      errorElement.setAttribute("role", "alert");
      container.appendChild(errorElement);
    }

    fieldErrorElements.set(field, errorElement);
    return errorElement;
  }

  function setError(field, message) {
    field.setAttribute("aria-invalid", "true");
    field.classList.add("is-invalid");

    const errorElement = getErrorElement(field);
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  function clearError(field) {
    field.removeAttribute("aria-invalid");
    field.classList.remove("is-invalid");

    const errorElement = fieldErrorElements.get(field);
    if (errorElement) {
      errorElement.textContent = "";
    }
  }

  function removeResultMessage() {
    const existingMessage = form.querySelector(".validation-message");
    if (existingMessage) {
      existingMessage.remove();
    }
  }

  function showResultMessage(message, type) {
    removeResultMessage();

    const resultMessage = document.createElement("p");
    resultMessage.className =
      type === "success" ? "validation-message success-message" : "validation-message";
    resultMessage.setAttribute("role", type === "success" ? "status" : "alert");
    resultMessage.textContent = message;
    form.prepend(resultMessage);
  }

  function validateEmail() {
    const value = email.value.trim();

    if (!value) {
      setError(email, "Email address is required.");
      return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) {
      setError(email, "Enter a valid email address.");
      return false;
    }

    clearError(email);
    return true;
  }

  function validatePassword() {
    if (!password.value) {
      setError(password, "Password is required.");
      return false;
    }

    clearError(password);
    return true;
  }

  function validateForm() {
    const emailIsValid = validateEmail();
    const passwordIsValid = validatePassword();
    return emailIsValid && passwordIsValid;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    removeResultMessage();

    if (!validateForm()) {
      showResultMessage("Please correct the highlighted fields.", "error");

      const firstInvalidField = form.querySelector('[aria-invalid="true"]');
      if (firstInvalidField) {
        firstInvalidField.focus();
      }
      return;
    }

    loginButton.disabled = true;

    try {
      const response = await fetch("http://localhost:5001/api/auth/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  credentials: "include",
  body: JSON.stringify({
    identifier: email.value.trim(),
    password: password.value
  })
});

      let result;
      try {
        result = await response.json();
      } catch (error) {
        showResultMessage("The server returned an unreadable response. Please try again.", "error");
        return;
      }

      if (!response.ok || result.error) {
        showResultMessage(
          result.error || result.message || `Login failed (HTTP ${response.status}).`,
          "error"
        );
        return;
      }

      showResultMessage("Login successful! Redirecting to dashboard...", "success");
      window.location.href = "/pages/dashboard.html";
    } catch (error) {
      showResultMessage(
        "Could not connect to the login server. Please try again later.",
        "error"
      );
    } finally {
      loginButton.disabled = false;
    }
  });

  [email, password].forEach((field) => {
    field.addEventListener("input", () => {
      removeResultMessage();
      if (!field.hasAttribute("aria-invalid")) {
        return;
      }

      if (field === email) {
        validateEmail();
      } else {
        validatePassword();
      }
    });
  });

  showPassword.addEventListener("change", () => {
    password.type = showPassword.checked ? "text" : "password";
  });
});

