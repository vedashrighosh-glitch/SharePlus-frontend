document.addEventListener("DOMContentLoaded", () => {
  const resourceList = document.getElementById("resourceList");
  const resourceTable = document.getElementById("resourceTable");
  const resourceTemplate = document.getElementById("resourceItemTemplate");
  const resourceSearch = document.getElementById("resourceSearch");
  const resourceMessage = document.getElementById("resourceMessage");
  const emptyState = document.getElementById("resourceEmptyState");
  const addResourceButton = document.getElementById("addResourceButton");
  const emptyStateAddButton = document.getElementById("emptyStateAddResourceButton");

  if (
    !resourceList ||
    !resourceTable ||
    !resourceTemplate ||
    !resourceSearch ||
    !resourceMessage ||
    !emptyState ||
    !addResourceButton ||
    !emptyStateAddButton
  ) {
    console.error("The My Resources page is missing required elements.");
    return;
  }

  const emptyStateTitle = emptyState.querySelector("h3");
  const emptyStateDescription = emptyState.querySelector("p");
  const defaultEmptyTitle = emptyStateTitle ? emptyStateTitle.textContent : "";
  const defaultEmptyDescription = emptyStateDescription
    ? emptyStateDescription.textContent
    : "";
  const resourceFields = [
    "title",
    "category",
    "quantity",
    "unit",
    "price",
    "area",
    "status"
  ];
  let resources = [];

  function showMessage(message, type) {
    resourceMessage.textContent = message;
    resourceMessage.setAttribute("role", type === "error" ? "alert" : "status");
    resourceMessage.style.color =
      type === "error" ? "#b42318" : "var(--muted)";
  }

  function clearMessage() {
    resourceMessage.textContent = "";
    resourceMessage.setAttribute("role", "status");
    resourceMessage.style.color = "";
  }

  async function readResponse(response) {
    if (response.status === 204) {
      return { data: null, validJson: true };
    }

    try {
      return { data: await response.json(), validJson: true };
    } catch (error) {
      return { data: null, validJson: false };
    }
  }

  function getApiMessage(data, fallback) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return fallback;
    }

    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
    return fallback;
  }

  async function requestApi(url, options, failureMessage) {
    const response = await fetch(`http://localhost:5001${url}`, {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options && options.headers ? options.headers : {})
      }
    });
    const { data, validJson } = await readResponse(response);

    if (response.redirected) {
      throw new Error("Your session may have expired. Please sign in again.");
    }

    if (!response.ok) {
      throw new Error(
        getApiMessage(data, `${failureMessage} (HTTP ${response.status}).`)
      );
    }

    if (!validJson) {
      throw new Error("The resources service returned an unreadable response.");
    }

    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      typeof data.error === "string" &&
      data.error.trim()
    ) {
      throw new Error(data.error);
    }

    return data;
  }

  function resourceId(resource) {
    const id = resource.id ?? resource.resource_id;
    if ((typeof id !== "string" && typeof id !== "number") || String(id).trim() === "") {
      return null;
    }
    return String(id);
  }

  function resourceListFromResponse(data) {
    const list = Array.isArray(data) ? data : data && data.resources;
    if (!Array.isArray(list)) {
      throw new Error("The resources service returned an invalid resource list.");
    }

    const seenIds = new Set();
    return list.map((resource) => {
      if (!resource || typeof resource !== "object" || Array.isArray(resource)) {
        throw new Error("The resources service returned an invalid resource record.");
      }

      const id = resourceId(resource);
      if (id === null || seenIds.has(id)) {
        throw new Error("The resources service returned a resource with an invalid ID.");
      }
      seenIds.add(id);
      return resource;
    });
  }

  function displayValue(value) {
    if (value === null || value === undefined || value === "") {
      return "—";
    }
    return String(value);
  }

  function visibleResources() {
    const query = resourceSearch.value.trim().toLocaleLowerCase();
    if (!query) {
      return resources;
    }

    return resources.filter((resource) =>
      resourceFields.some((field) =>
        displayValue(resource[field]).toLocaleLowerCase().includes(query)
      )
    );
  }

  function updateEmptyState(filteredResources) {
    const hasMatches = filteredResources.length > 0;
    resourceTable.hidden = !hasMatches;
    emptyState.hidden = hasMatches;

    if (hasMatches) {
      return;
    }

    if (resources.length === 0 || !resourceSearch.value.trim()) {
      if (emptyStateTitle) {
        emptyStateTitle.textContent = defaultEmptyTitle;
      }
      if (emptyStateDescription) {
        emptyStateDescription.textContent = defaultEmptyDescription;
      }
      return;
    }

    if (emptyStateTitle) {
      emptyStateTitle.textContent = "No matching resources";
    }
    if (emptyStateDescription) {
      emptyStateDescription.textContent =
        "No resources match your search. Try a different title, category, or search term.";
    }
  }

  function renderResources() {
    const matchingResources = visibleResources();
    resourceList.replaceChildren();

    matchingResources.forEach((resource) => {
      const row = resourceTemplate.content.firstElementChild.cloneNode(true);
      row.dataset.resourceId = resourceId(resource);

      resourceFields.forEach((field) => {
        const element = row.querySelector(`[data-field="${field}"]`);
        if (element) {
          element.textContent = displayValue(resource[field]);
        }
      });

      const title = displayValue(resource.title);
      const editButton = row.querySelector('[data-action="edit"]');
      const deleteButton = row.querySelector('[data-action="delete"]');
      if (editButton) {
        editButton.setAttribute("aria-label", `Edit ${title}`);
      }
      if (deleteButton) {
        deleteButton.setAttribute("aria-label", `Delete ${title}`);
      }

      resourceList.appendChild(row);
    });

    updateEmptyState(matchingResources);
  }

  async function loadResources() {
    showMessage("Loading your resources...", "status");
    resourceTable.hidden = true;
    emptyState.hidden = true;

    try {
      // The session-authenticated API must scope this list to its logged-in owner.
      const data = await requestApi(
        "/api/resources",
        { method: "GET" },
        "Could not load your resources"
      );
      resources = resourceListFromResponse(data);
      clearMessage();
      renderResources();
    } catch (error) {
      resourceList.replaceChildren();
      resourceTable.hidden = true;
      emptyState.hidden = true;
      showMessage(
        error instanceof Error
          ? error.message
          : "Could not connect to the resources service. Please try again later.",
        "error"
      );
    }
  }

  function goToAddResource() {
    window.location.assign("/resources/add");
  }

  function promptForText(label, currentValue) {
    const value = window.prompt(label, currentValue);
    return value === null ? null : value.trim();
  }

  function promptForNumber(label, currentValue) {
    const value = window.prompt(label, currentValue);
    if (value === null) {
      return null;
    }

    const trimmedValue = value.trim();
    const number = Number(trimmedValue);
    if (!trimmedValue || !Number.isFinite(number) || number < 0) {
      throw new Error(`${label} must be a valid number greater than or equal to zero.`);
    }
    return number;
  }

  async function editResource(resource) {
    const changes = {};
    const textFields = ["title", "category", "unit", "area", "status"];

    for (const field of textFields) {
      const label = field.charAt(0).toUpperCase() + field.slice(1);
      const value = promptForText(
        `Update ${label}:`,
        resource[field] === null || resource[field] === undefined
          ? ""
          : String(resource[field])
      );
      if (value === null) {
        return;
      }
      if (!value) {
        showMessage(`${label} is required. No changes were saved.`, "error");
        return;
      }
      changes[field] = value;
    }

    try {
      changes.quantity = promptForNumber(
        "Update Quantity:",
        displayValue(resource.quantity) === "—" ? "" : String(resource.quantity)
      );
      if (changes.quantity === null) {
        return;
      }
      changes.price = promptForNumber(
        "Update Price:",
        displayValue(resource.price) === "—" ? "" : String(resource.price)
      );
      if (changes.price === null) {
        return;
      }
    } catch (error) {
      showMessage(error.message, "error");
      return;
    }

    const id = resourceId(resource);
    try {
      const data = await requestApi(
        `/api/resources/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(changes)
        },
        "Could not update this resource"
      );
      const updatedResource =
        data && typeof data === "object" && data.resource &&
        typeof data.resource === "object" && !Array.isArray(data.resource)
          ? { ...resource, ...data.resource }
          : { ...resource, ...changes };

      resources = resources.map((item) =>
        resourceId(item) === id ? updatedResource : item
      );
      clearMessage();
      renderResources();
      showMessage(getApiMessage(data, "Resource updated successfully."), "status");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Could not update this resource. Please try again.",
        "error"
      );
    }
  }

  async function deleteResource(resource) {
    const title = displayValue(resource.title);
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) {
      return;
    }

    const id = resourceId(resource);
    try {
      const data = await requestApi(
        `/api/resources/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Could not delete this resource"
      );
      resources = resources.filter((item) => resourceId(item) !== id);
      clearMessage();
      renderResources();
      showMessage(getApiMessage(data, "Resource deleted successfully."), "status");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Could not delete this resource. Please try again.",
        "error"
      );
    }
  }

  addResourceButton.addEventListener("click", goToAddResource);
  emptyStateAddButton.addEventListener("click", goToAddResource);
  resourceSearch.addEventListener("input", () => {
    clearMessage();
    renderResources();
  });

  resourceList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    const row = button.closest("[data-resource-id]");
    if (!row) {
      return;
    }

    const resource = resources.find(
      (item) => resourceId(item) === row.dataset.resourceId
    );
    if (!resource) {
      showMessage("This resource is no longer available. Reload the list and try again.", "error");
      return;
    }

    if (button.dataset.action === "edit") {
      editResource(resource);
    } else if (button.dataset.action === "delete") {
      deleteResource(resource);
    }
  });

  loadResources();
});

