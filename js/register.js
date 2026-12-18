document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");

  if (!form) {
    return;
  }

  const fullName = document.getElementById("fullName");
  const username = document.getElementById("username");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const confirmPassword = document.getElementById("confirmPassword");
  const terms = document.getElementById("terms");
  const registerButton = document.getElementById("registerButton");

  const fieldErrorElements = new Map();

  function getFieldContainer(field) {
    return field.closest(".form-group") || field.closest(".form-options");
  }

  function getErrorElement(field) {
    if (fieldErrorElements.has(field)) {
      return fieldErrorElements.get(field);
    }

    const container = getFieldContainer(field);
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
    const errorElement = getErrorElement(field);

    field.setAttribute("aria-invalid", "true");
    field.classList.add("is-invalid");

    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  function clearError(field) {
    const errorElement = getErrorElement(field);

    field.removeAttribute("aria-invalid");
    field.classList.remove("is-invalid");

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

    const emailPattern =/^[^\s@]+@[^\s@]+\.[^\s@]+$/;;
    if (!emailPattern.test(value)) {
      setError(email, "Enter a valid email address.");
      return false;
    }

    clearError(email);
    return true;
  }

  function validateRequired(field, message) {
    if (!field.value.trim()) {
      setError(field, message);
      return false;
    }

    clearError(field);
    return true;
  }

  function validatePassword() {
    const value = password.value;

    if (!value) {
      setError(password, "Password is required.");
      return false;
    }

    if (value.length < 8) {
      setError(password, "Password must be at least 8 characters.");
      return false;
    }

    clearError(password);
    return true;
  }

  function validateConfirmPassword() {
    if (!confirmPassword.value) {
      setError(confirmPassword, "Please confirm your password.");
      return false;
    }

    if (confirmPassword.value !== password.value) {
      setError(confirmPassword, "Passwords do not match.");
      return false;
    }

    clearError(confirmPassword);
    return true;
  }

  function validateTerms() {
    if (!terms.checked) {
      setError(terms, "You must agree to the Terms of Service and Privacy Policy.");
      return false;
    }

    clearError(terms);
    return true;
  }

  function validateForm() {
    const validations = [
      validateRequired(fullName, "Full name is required."),
      validateRequired(username, "Username is required."),
      validateEmail(),
      validatePassword(),
      validateConfirmPassword(),
      validateTerms()
    ];

    return validations.every(Boolean);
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

    const registrationData = {
      full_name: fullName.value.trim(),
      username: username.value.trim(),
      email: email.value.trim(),
      password: password.value
    };

    registerButton.disabled = true;

    try {
      const response = await fetch("http://localhost:5001/api/auth/register", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  credentials: "include",
  body: JSON.stringify(registrationData)
});

      let result;
      try {
        result = await response.json();
      } catch (error) {
        showResultMessage("The server returned an unreadable response. Please try again.", "error");
        return;
      }

      if (!response.ok) {
        showResultMessage(
          result.error || `Registration failed (HTTP ${response.status}).`,
          "error"
        );
        return;
      }

      showResultMessage(
        result.message || "Registration completed successfully.",
        "success"
      );
    } catch (error) {
      showResultMessage(
        "Could not connect to the SharePlus server. Please try again."
      );
    } finally {
      registerButton.disabled = false;
    }
  });

  fullName.addEventListener("blur", () =>
    validateRequired(fullName, "Full name is required.")
  );
  username.addEventListener("blur", () =>
    validateRequired(username, "Username is required.")
  );
  email.addEventListener("blur", validateEmail);
  password.addEventListener("blur", validatePassword);

  confirmPassword.addEventListener("blur", validateConfirmPassword);
  confirmPassword.addEventListener("input", () => {
    if (confirmPassword.hasAttribute("aria-invalid")) {
      validateConfirmPassword();
    }
  });

  password.addEventListener("input", () => {
    if (password.hasAttribute("aria-invalid")) {
      validatePassword();
    }
    if (confirmPassword.hasAttribute("aria-invalid")) {
      validateConfirmPassword();
    }
  });

  [fullName, username, email].forEach((field) => {
    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) {
        if (field === email) {
          validateEmail();
        } else {
          validateRequired(
            field,
            field === fullName ? "Full name is required." : "Username is required."
          );
        }
      }
    });
  });

  terms.addEventListener("change", validateTerms);
});