document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("profileForm");
  if (!form) {
    return;
  }

  const fields = {
    fullName: document.getElementById("fullName"),
    username: document.getElementById("username"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone")
  };
  const photoInput = document.getElementById("profilePhoto");
  const photoPreview = document.getElementById("profilePhotoPreview");
  const editButton = document.getElementById("editProfileButton");
  const saveButton = document.getElementById("saveChangesButton");
  const cancelButton = document.getElementById("cancelChangesButton");
  const accountId = document.getElementById("accountId");
  const accountCreatedAt = document.getElementById("accountCreatedAt");
  const accountStatus = document.getElementById("accountStatus");

  let originalProfile = null;
  let previewUrl = null;
  let messageElement = null;

  function showMessage(message, type) {
    if (!messageElement) {
      messageElement = document.createElement("p");
      messageElement.className = "field-help";
      messageElement.setAttribute("role", type === "error" ? "alert" : "status");
      messageElement.style.margin = "0 0 18px";
      messageElement.style.fontWeight = "700";

      const heading = document.querySelector(".page-heading");
      if (heading) {
        heading.insertAdjacentElement("afterend", messageElement);
      } else {
        form.prepend(messageElement);
      }
    }

    messageElement.setAttribute("role", type === "error" ? "alert" : "status");
    messageElement.style.color =
      type === "error" ? "#b42318" : "var(--industrial-blue-dark)";
    messageElement.textContent = message;
  }

  function clearMessage() {
    if (messageElement) {
      messageElement.remove();
      messageElement = null;
    }
  }

  function setEditing(isEditing) {
    Object.values(fields).forEach((field) => {
      field.readOnly = !isEditing;
    });
    photoInput.disabled = !isEditing;

    editButton.style.display = isEditing ? "none" : "inline-flex";
    saveButton.style.display = isEditing ? "inline-flex" : "none";
    cancelButton.style.display = isEditing ? "inline-flex" : "none";
  }

  function getProfileFromResponse(responseData) {
    if (!responseData || typeof responseData !== "object" || Array.isArray(responseData)) {
      return null;
    }

    const profile = responseData.profile || responseData.user || responseData;
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
      return null;
    }

    const profileFields = [
      "full_name",
      "username",
      "email",
      "phone",
      "id",
      "user_id",
      "created_at",
      "account_status",
      "status"
    ];
    if (!profileFields.some((field) => Object.prototype.hasOwnProperty.call(profile, field))) {
      return null;
    }

    return profile;
  }

  function getErrorMessage(responseData, fallback) {
    if (responseData && typeof responseData.error === "string" && responseData.error.trim()) {
      return responseData.error;
    }
    if (responseData && typeof responseData.message === "string" && responseData.message.trim()) {
      return responseData.message;
    }
    return fallback;
  }

  function setAccountValue(element, value) {
    if (!element) {
      return;
    }
    element.textContent =
      typeof value === "string" || typeof value === "number"
        ? String(value)
        : "Not available";
  }

  function populateProfileFields(profile) {
    fields.fullName.value =
      typeof profile.full_name === "string" ? profile.full_name : "";
    fields.username.value =
      typeof profile.username === "string" ? profile.username : "";
    fields.email.value = typeof profile.email === "string" ? profile.email : "";
    fields.phone.value = typeof profile.phone === "string" ? profile.phone : "";
  }

  function populateAccountInfo(profile) {
    setAccountValue(accountId, profile.id ?? profile.user_id);
    setAccountValue(accountCreatedAt, profile.created_at);
    setAccountValue(accountStatus, profile.account_status ?? profile.status);
  }

  function saveOriginalProfile() {
    originalProfile = Object.fromEntries(
      Object.entries(fields).map(([key, field]) => [key, field.value])
    );
  }

  async function loadProfile() {
    clearMessage();
    editButton.disabled = true;

    try {
      const response = await fetch("http://localhost:5001/api/profile", {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json"
        }
      });

      let responseData;
      try {
        responseData = await response.json();
      } catch (error) {
        showMessage("The profile service returned an unreadable response.", "error");
        return;
      }

      if (!response.ok) {
        showMessage(
          getErrorMessage(responseData, `Could not load your profile (HTTP ${response.status}).`),
          "error"
        );
        return;
      }

      if (typeof responseData.error === "string" && responseData.error.trim()) {
        showMessage(responseData.error, "error");
        return;
      }

      const profile = getProfileFromResponse(responseData);
      if (
        !profile ||
        typeof profile.full_name !== "string" ||
        typeof profile.username !== "string" ||
        typeof profile.email !== "string"
      ) {
        showMessage("The profile response is missing required account details.", "error");
        return;
      }

      populateProfileFields(profile);
      populateAccountInfo(profile);
      saveOriginalProfile();
      setEditing(false);
      editButton.disabled = false;
    } catch (error) {
      showMessage(
        "Could not connect to the profile service. Please try again later.",
        "error"
      );
    }
  }

  async function saveProfile() {
    clearMessage();
    saveButton.disabled = true;

    try {
      const response = await fetch("http://localhost:5001/api/profile", {
        method: "PUT",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          full_name: fields.fullName.value.trim(),
          username: fields.username.value.trim(),
          email: fields.email.value.trim(),
          phone: fields.phone.value.trim()
        })
      });

      let responseData;
      try {
        responseData = await response.json();
      } catch (error) {
        showMessage("The profile service returned an unreadable response.", "error");
        return;
      }

      if (!response.ok) {
        showMessage(
          getErrorMessage(responseData, `Could not save your profile (HTTP ${response.status}).`),
          "error"
        );
        return;
      }

      if (typeof responseData.error === "string" && responseData.error.trim()) {
        showMessage(responseData.error, "error");
        return;
      }

      const updatedProfile = getProfileFromResponse(responseData);
      const submittedProfile = {
        full_name: fields.fullName.value.trim(),
        username: fields.username.value.trim(),
        email: fields.email.value.trim(),
        phone: fields.phone.value.trim()
      };
      populateProfileFields({ ...submittedProfile, ...(updatedProfile || {}) });

      saveOriginalProfile();
      setEditing(false);
      showMessage(
        typeof responseData.message === "string" && responseData.message.trim()
          ? responseData.message
          : "Your profile was saved.",
        "success"
      );
    } catch (error) {
      showMessage(
        "Could not connect to the profile service. Your changes were not saved.",
        "error"
      );
    } finally {
      saveButton.disabled = false;
    }
  }

  function discardPhotoPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }

    photoInput.value = "";
    photoPreview.replaceChildren();

    const placeholder = document.createElement("span");
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.textContent = "+";
    photoPreview.appendChild(placeholder);
    photoPreview.setAttribute("aria-label", "No profile photo selected");
  }

  editButton.addEventListener("click", () => {
    clearMessage();
    setEditing(true);
    fields.fullName.focus();
  });

  cancelButton.addEventListener("click", () => {
    if (originalProfile) {
      Object.entries(fields).forEach(([key, field]) => {
        field.value = originalProfile[key];
      });
    }

    discardPhotoPreview();
    setEditing(false);
    clearMessage();
  });

  saveButton.addEventListener("click", saveProfile);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!saveButton.disabled && saveButton.style.display !== "none") {
      saveProfile();
    }
  });

  photoInput.addEventListener("change", () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file) {
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    previewUrl = URL.createObjectURL(file);
    const image = document.createElement("img");
    image.src = previewUrl;
    image.alt = "Selected profile photo preview";
    photoPreview.replaceChildren(image);
    photoPreview.setAttribute("aria-label", "Selected profile photo preview");
  });

  setEditing(false);
  loadProfile();
});

