function initInteractiveMap() {
  var offices = [];
  var countries = [];
  var mapPathsObj = {};

  var activeMapStyle = "grouped"; // "grouped" = Euro-Center Network, "simple" = Medical Network
  var _activeOfficeId = null;
  var currentZoomScale = 1;
  var mapRoot = document.querySelector(".homepage-map");
  var statusEl = mapRoot && mapRoot.querySelector(".interactive-map__status");
  var statusMessage =
    statusEl && statusEl.querySelector(".interactive-map__status-message");
  var retryButton =
    statusEl && statusEl.querySelector(".interactive-map__retry");
  var loading = false;
  var mapBasePath = "/map";
  // The embedded map supplies only its active locale; standalone stays English.
  var labels = {
    headline: "Euro-Center network",
    medicalTab: "Medical network",
    loading: "Loading map…",
    error: "The map could not be loaded. Please try again.",
    totalProviders: "Total provider partners",
    countryProviders: "Provider partners (per country)",
    providerPartners: "provider partners",
    partners: "partners",
    office: "Office",
    details: {},
  };
  if (mapRoot && mapRoot.getAttribute("data-map-i18n")) {
    try {
      Object.assign(labels, JSON.parse(mapRoot.getAttribute("data-map-i18n")));
    } catch (error) {
      console.warn(
        "Euro-Center map: invalid UI translations; using English",
        error,
      );
    }
  }

  function detailLabel(value) {
    return labels.details[value.toLowerCase()] || value;
  }

  function officeHoursLabel(value) {
    if (/^Outside office hours calls are answered/.test(value)) {
      return labels.afterHours || value;
    }
    if (
      /^Out of office emergency medical assistance calls are answered/.test(
        value,
      )
    ) {
      return labels.emergencyAfterHours || value;
    }
    return value;
  }

  function officeLabel(office) {
    return (
      office.name +
      " — " +
      (office.type ? detailLabel(office.type) : labels.office)
    );
  }

  function getMapUrl(path) {
    return mapBasePath + "/" + path;
  }

  // SVG icon URLs
  var icons = {
    darkBlue: getMapUrl("assets/dark-blue.svg"),
    green: getMapUrl("assets/pin-green.svg"),
  };

  // Cached DOM References
  var mapSvg = document.getElementById("worldMap");
  var mapContainer = document.querySelector(".interactive-map__canvas");
  var tooltipEl = document.getElementById("map-tooltip");
  var btnClearSelection = document.getElementById("btn-clear-selection");
  var groupDetailEl = document.querySelector(".groupDetail");
  var groupDefaultEl = document.querySelector(".groupDefault");
  var groupNameEl = document.querySelector(
    ".homepage-map__country-detail__grouped__name",
  );
  var groupAddressEl = document.querySelector(
    ".homepage-map__country-detail__grouped__address",
  );

  var btnZoomIn = document.getElementById("btn-zoom-in");
  var btnZoomOut = document.getElementById("btn-zoom-out");
  var btnZoomReset = document.getElementById("btn-zoom-reset");

  // Use the embedded locale, but keep the standalone map English.
  function formatNumber(num) {
    return Number(num || 0).toLocaleString((mapRoot && mapRoot.lang) || "en");
  }

  // Helper: project GPS coordinates to standard world_countries SVG plane
  function getCoords(lat, lon) {
    return {
      x: 2.775076875916 * lon + 471.505926315,
      y: -2.8112860731578 * lat + 235.89691962022,
    };
  }

  // Floating Tooltip Positioning Helpers
  function showTooltip(text, evt) {
    if (!tooltipEl || !mapContainer) return;
    tooltipEl.textContent = text;
    tooltipEl.classList.add("visible");
    tooltipEl.setAttribute("aria-hidden", "false");
    updateTooltipPosition(evt);
  }

  function hideTooltip() {
    if (!tooltipEl) return;
    tooltipEl.classList.remove("visible");
    tooltipEl.setAttribute("aria-hidden", "true");
  }

  function updateTooltipPosition(evt) {
    if (!tooltipEl || !mapContainer) return;
    var rect = mapContainer.getBoundingClientRect();
    var x = evt.clientX - rect.left;
    var y = evt.clientY - rect.top;
    tooltipEl.style.left = x + "px";
    tooltipEl.style.top = y + "px";
  }

  // --- 1. Async Data Fetching ---
  if (retryButton) retryButton.addEventListener("click", initData);
  initData();

  async function initData() {
    if (loading) return;
    loading = true;
    if (mapRoot) mapRoot.setAttribute("data-map-state", "loading");
    if (mapSvg) mapSvg.setAttribute("aria-busy", "true");
    if (statusEl) statusEl.removeAttribute("hidden");
    if (statusEl) statusEl.setAttribute("role", "status");
    if (statusMessage) statusMessage.textContent = labels.loading;
    if (retryButton) retryButton.hidden = true;

    try {
      var data = await Promise.all(
        ["map-paths.json", "offices-structured.json", "countries.json"].map(
          async function (file) {
            var response = await fetch(getMapUrl(file));
            if (!response.ok) {
              throw new Error(file + ": HTTP " + response.status);
            }
            try {
              return await response.json();
            } catch (error) {
              throw new Error(file + ": invalid JSON", { cause: error });
            }
          },
        ),
      );
      if (
        !data[0] ||
        typeof data[0] !== "object" ||
        Array.isArray(data[0]) ||
        !Object.keys(data[0]).length ||
        !Array.isArray(data[1]) ||
        !Array.isArray(data[2])
      ) {
        throw new Error("Invalid map data structure");
      }
      mapPathsObj = data[0];
      offices = data[1];
      countries = data[2];
      renderMap();
      if (mapRoot) {
        mapRoot.setAttribute("data-map-state", "ready");
        mapRoot
          .querySelectorAll(".homepage-map__switch_buttons button")
          .forEach(function (button) {
            button.disabled = false;
          });
      }
      if (mapSvg) mapSvg.setAttribute("aria-busy", "false");
      if (statusEl) statusEl.hidden = true;
    } catch (error) {
      console.error("Euro-Center map: failed to load map data", error);
      if (mapRoot) mapRoot.setAttribute("data-map-state", "error");
      if (mapSvg) mapSvg.setAttribute("aria-busy", "false");
      if (statusEl) statusEl.setAttribute("role", "alert");
      if (statusMessage) statusMessage.textContent = labels.error;
      if (retryButton) retryButton.hidden = false;
    } finally {
      loading = false;
    }
  }

  function renderMap() {
    if (!mapSvg) return;
    mapSvg.innerHTML = ""; // Clear existing SVG contents

    // Render Country paths
    Object.keys(mapPathsObj).forEach(function (code) {
      var pathData = mapPathsObj[code];
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", pathData);
      path.setAttribute("data-id", code);
      path.setAttribute("class", "country");
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");

      var country = countries.find(function (c) {
        return c.country_code === code;
      });
      var name = country ? country.country_name : code;
      var total = country ? country.total : 0;
      path.setAttribute(
        "aria-label",
        name + " (" + formatNumber(total) + " " + labels.providerPartners + ")",
      );

      mapSvg.appendChild(path);
    });

    // Render Office Pins
    var pinsGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
    pinsGroup.setAttribute("id", "map-pins");

    offices.forEach(function (office) {
      var coords = getCoords(
        office.coordinates.latitude,
        office.coordinates.longitude,
      );
      var iconUrl = icons.darkBlue;

      var img = document.createElementNS("http://www.w3.org/2000/svg", "image");
      img.setAttribute("href", iconUrl);
      img.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", iconUrl);
      img.setAttribute("x", coords.x - 11);
      img.setAttribute("y", coords.y - 28);
      img.setAttribute("width", 22);
      img.setAttribute("height", 28);
      img.setAttribute("class", "pin");
      img.setAttribute("data-id", office.id);
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", officeLabel(office));

      pinsGroup.appendChild(img);
    });

    mapSvg.appendChild(pinsGroup);

    // Bind delegated event listeners for optimal performance
    setupDelegatedEvents();
  }

  // --- 2. Event Delegation on SVG Container (High Performance) ---
  function setupDelegatedEvents() {
    if (!mapSvg) return;

    // Click handler (Delegated)
    mapSvg.addEventListener("click", function (e) {
      var pin = e.target.closest("image.pin");
      if (pin && activeMapStyle === "grouped") {
        var officeId = pin.getAttribute("data-id");
        handlePinClick(officeId, pin);
      }
    });

    // Keyboard handler (Delegated Enter / Space)
    mapSvg.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        var pin = e.target.closest("image.pin");
        if (pin && activeMapStyle === "grouped") {
          e.preventDefault();
          var officeId = pin.getAttribute("data-id");
          handlePinClick(officeId, pin);
        }
      }
    });

    // Mouseover / Hover handler (Delegated)
    mapSvg.addEventListener("mouseover", function (e) {
      var pin = e.target.closest("image.pin");
      if (pin && activeMapStyle === "grouped") {
        var officeId = pin.getAttribute("data-id");
        var office = offices.find(function (o) {
          return o.id === officeId;
        });
        if (office) {
          showTooltip(officeLabel(office), e);
        }
        return;
      }

      var countryPath = e.target.closest("path.country");
      if (countryPath && activeMapStyle === "simple") {
        countryPath.classList.add("active");
        var code = countryPath.getAttribute("data-id");
        var country = countries.find(function (c) {
          return c.country_code === code;
        });
        var nameEl = document.querySelector(
          ".homepage-map__country-detail__simple__name",
        );
        var countEl = document.querySelector(
          ".homepage-map__country-detail__count",
        );
        var labelEl = document.querySelector(
          ".homepage-map__country-detail__prov",
        );

        var name = country ? country.country_name : code;
        var total = country ? country.total : 0;

        if (nameEl) nameEl.innerHTML = name;
        if (countEl) countEl.innerHTML = formatNumber(total);
        if (labelEl) labelEl.textContent = labels.countryProviders;

        showTooltip(
          name + ": " + formatNumber(total) + " " + labels.partners,
          e,
        );
      }
    });

    // Mousemove handler (Delegated Tooltip positioning)
    mapSvg.addEventListener("mousemove", function (e) {
      if (tooltipEl && tooltipEl.classList.contains("visible")) {
        updateTooltipPosition(e);
      }
    });

    // Mouseout handler (Delegated)
    mapSvg.addEventListener("mouseout", function (e) {
      var pin = e.target.closest("image.pin");
      if (pin && activeMapStyle === "grouped") {
        hideTooltip();
        return;
      }

      var countryPath = e.target.closest("path.country");
      if (countryPath && activeMapStyle === "simple") {
        countryPath.classList.remove("active");
        hideTooltip();
        resetSimpleStatsToGlobal();
      }
    });
  }

  function handlePinClick(officeId, clickedImg) {
    _activeOfficeId = officeId;

    // Reset pins to the shared dark-blue icon
    var allPins = document.querySelectorAll("#map-pins image.pin");
    allPins.forEach(function (pinEl) {
      pinEl.setAttribute("href", icons.darkBlue);
      pinEl.setAttributeNS(
        "http://www.w3.org/1999/xlink",
        "xlink:href",
        icons.darkBlue,
      );
    });

    // Highlight active clicked pin green
    clickedImg.setAttribute("href", icons.green);
    clickedImg.setAttributeNS(
      "http://www.w3.org/1999/xlink",
      "xlink:href",
      icons.green,
    );

    // Highlight network coverage countries
    var countryPaths = document.querySelectorAll("#worldMap path.country");
    countryPaths.forEach(function (path) {
      path.classList.remove("active");
    });

    var office = offices.find(function (o) {
      return o.id === officeId;
    });
    if (office && office.network_coverage) {
      office.network_coverage.forEach(function (code) {
        var path = document.querySelector(
          '#worldMap path.country[data-id="' + code + '"]',
        );
        if (path) {
          path.classList.add("active");
        }
      });
    }

    // Show sidebar office details
    if (office) {
      if (groupDetailEl) {
        groupDetailEl.classList.remove("is-hidden");
        groupDetailEl.classList.add("is-visible");
      }
      if (groupDefaultEl) {
        groupDefaultEl.classList.add("is-hidden");
        groupDefaultEl.classList.remove("is-visible");
      }
      if (groupNameEl) groupNameEl.innerHTML = office.name;
      if (groupAddressEl) groupAddressEl.innerHTML = generateOfficeHTML(office);
      if (btnClearSelection) {
        btnClearSelection.classList.remove("is-hidden");
        btnClearSelection.classList.add("is-visible");
      }
    }
  }

  // Clear Selection Event Listener
  if (btnClearSelection) {
    btnClearSelection.addEventListener("click", function () {
      resetMapHighlights();
    });
  }

  function resetSimpleStatsToGlobal() {
    var totalProvidersGlobal = countries.reduce(function (acc, c) {
      return acc + c.total;
    }, 0);
    var nameEl = document.querySelector(
      ".homepage-map__country-detail__simple__name",
    );
    var countEl = document.querySelector(
      ".homepage-map__country-detail__count",
    );
    var labelEl = document.querySelector(".homepage-map__country-detail__prov");
    if (nameEl) nameEl.innerHTML = "&nbsp;";
    if (countEl) countEl.innerHTML = formatNumber(totalProvidersGlobal);
    if (labelEl) labelEl.textContent = labels.totalProviders;
  }

  // --- 3. Interactive SVG Map Zoom & Drag-to-Pan ---
  var panX = 0;
  var panY = 0;
  var isDragging = false;
  var dragStartX = 0;
  var dragStartY = 0;

  function updateMapTransform() {
    if (!mapSvg) return;
    if (currentZoomScale === 1) {
      panX = 0;
      panY = 0;
      mapSvg.classList.remove("is-zoomed");
    } else {
      mapSvg.classList.add("is-zoomed");
    }
    mapSvg.style.transform =
      "translate(" +
      panX +
      "px, " +
      panY +
      "px) scale(" +
      currentZoomScale +
      ")";
  }

  function setMapZoom(scale) {
    currentZoomScale = Math.min(Math.max(scale, 1), 2.5); // Clamp zoom scale between 1x and 2.5x
    updateMapTransform();
  }

  if (btnZoomIn && btnZoomOut && btnZoomReset) {
    btnZoomIn.addEventListener("click", function () {
      setMapZoom(currentZoomScale + 0.25);
    });

    btnZoomOut.addEventListener("click", function () {
      setMapZoom(currentZoomScale - 0.25);
    });

    btnZoomReset.addEventListener("click", function () {
      setMapZoom(1);
    });
  }

  // Drag-to-pan implementation (Mouse & Touch)
  if (mapContainer && mapSvg) {
    // Mouse Dragging
    mapContainer.addEventListener("mousedown", function (e) {
      if (currentZoomScale <= 1 || e.button !== 0) return;
      isDragging = true;
      dragStartX = e.clientX - panX;
      dragStartY = e.clientY - panY;
      mapSvg.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", function (e) {
      if (!isDragging) return;
      panX = e.clientX - dragStartX;
      panY = e.clientY - dragStartY;
      updateMapTransform();
    });

    window.addEventListener("mouseup", function () {
      if (isDragging) {
        isDragging = false;
        mapSvg.classList.remove("is-dragging");
      }
    });

    // Touch Dragging for Mobile
    mapContainer.addEventListener(
      "touchstart",
      function (e) {
        if (currentZoomScale <= 1 || e.touches.length !== 1) return;
        isDragging = true;
        dragStartX = e.touches[0].clientX - panX;
        dragStartY = e.touches[0].clientY - panY;
        mapSvg.classList.add("is-dragging");
      },
      { passive: true },
    );

    window.addEventListener(
      "touchmove",
      function (e) {
        if (!isDragging || e.touches.length !== 1) return;
        panX = e.touches[0].clientX - dragStartX;
        panY = e.touches[0].clientY - dragStartY;
        updateMapTransform();
      },
      { passive: true },
    );

    window.addEventListener("touchend", function () {
      if (isDragging) {
        isDragging = false;
        mapSvg.classList.remove("is-dragging");
      }
    });
  }

  // --- 4. Tab Switching logic ---
  var tabGroupedBtn = document.getElementById("map_grouped");
  var tabSimpleBtn = document.getElementById("map_simple");
  var sectionEl = mapRoot;

  if (tabGroupedBtn && tabSimpleBtn) {
    tabGroupedBtn.addEventListener("click", function () {
      activeMapStyle = "grouped";
      tabGroupedBtn.classList.add("active");
      tabGroupedBtn.setAttribute("aria-selected", "true");
      tabSimpleBtn.classList.remove("active");
      tabSimpleBtn.setAttribute("aria-selected", "false");

      if (sectionEl) sectionEl.classList.remove("medical-network-active");

      var headline = document.getElementById("map-headline");
      if (headline) headline.textContent = labels.headline;

      var groupedInner = document.querySelector(
        ".homepage-map__country-detail__inner__grouped",
      );
      var simpleInner = document.querySelector(
        ".homepage-map__country-detail__inner__simple",
      );
      if (groupedInner) {
        groupedInner.classList.remove("is-hidden");
        groupedInner.classList.add("is-visible");
      }
      if (simpleInner) {
        simpleInner.classList.add("is-hidden");
        simpleInner.classList.remove("is-visible");
      }

      var pinsGroup = document.getElementById("map-pins");
      if (pinsGroup) {
        pinsGroup.classList.remove("is-hidden");
        pinsGroup.classList.add("is-visible");
      }

      resetMapHighlights();
      hideTooltip();
    });

    tabSimpleBtn.addEventListener("click", function () {
      activeMapStyle = "simple";
      tabSimpleBtn.classList.add("active");
      tabSimpleBtn.setAttribute("aria-selected", "true");
      tabGroupedBtn.classList.remove("active");
      tabGroupedBtn.setAttribute("aria-selected", "false");

      if (sectionEl) sectionEl.classList.add("medical-network-active");

      var headline = document.getElementById("map-headline");
      if (headline) headline.textContent = labels.medicalTab;

      var simpleInner = document.querySelector(
        ".homepage-map__country-detail__inner__simple",
      );
      var groupedInner = document.querySelector(
        ".homepage-map__country-detail__inner__grouped",
      );
      if (simpleInner) {
        simpleInner.classList.remove("is-hidden");
        simpleInner.classList.add("is-visible");
      }
      if (groupedInner) {
        groupedInner.classList.add("is-hidden");
        groupedInner.classList.remove("is-visible");
      }

      var pinsGroup = document.getElementById("map-pins");
      if (pinsGroup) {
        pinsGroup.classList.add("is-hidden");
        pinsGroup.classList.remove("is-visible");
      }

      resetMapHighlights();
      resetSimpleStatsToGlobal();
      hideTooltip();
    });
  }

  function resetMapHighlights() {
    var countryPaths = document.querySelectorAll("#worldMap path.country");
    countryPaths.forEach(function (path) {
      path.classList.remove("active");
    });

    var allPins = document.querySelectorAll("#map-pins image.pin");
    allPins.forEach(function (pinEl) {
      pinEl.setAttribute("href", icons.darkBlue);
      pinEl.setAttributeNS(
        "http://www.w3.org/1999/xlink",
        "xlink:href",
        icons.darkBlue,
      );
    });

    if (groupDetailEl) {
      groupDetailEl.classList.add("is-hidden");
      groupDetailEl.classList.remove("is-visible");
    }
    if (groupDefaultEl) {
      groupDefaultEl.classList.remove("is-hidden");
      groupDefaultEl.classList.add("is-visible");
    }
    if (btnClearSelection) {
      btnClearSelection.classList.add("is-hidden");
      btnClearSelection.classList.remove("is-visible");
    }
    _activeOfficeId = null;
  }

  // --- 5. HTML Column Template Builder for offices info display ---
  function generateOfficeHTML(office) {
    var html = "";

    var col1 = "";
    if (office.id === "prague") {
      col1 +=
        "<strong>" + detailLabel("Medical assistance center") + "</strong><br>";
      if (
        office.contact.medical_phone &&
        office.contact.medical_phone !== "000"
      )
        col1 +=
          "<strong>" +
          detailLabel("phone") +
          ":</strong> " +
          office.contact.medical_phone +
          "<br>";
      if (
        office.contact.medical_email &&
        office.contact.medical_email !== "000"
      )
        col1 +=
          "<strong>" +
          detailLabel("email") +
          ":</strong> " +
          office.contact.medical_email +
          "<br>";
      if (office.contact.fax && office.contact.fax !== "000")
        col1 +=
          "<strong>" +
          detailLabel("fax") +
          ":</strong> " +
          office.contact.fax +
          "<br>";
      var generalManager =
        office.management &&
        office.management.find(function (manager) {
          return manager.role === "General manager";
        });
      if (generalManager && generalManager.name) {
        col1 +=
          "<strong>" +
          detailLabel("General manager") +
          ":</strong> " +
          generalManager.name +
          "<br>";
      }

      col1 +=
        "<br><strong>" +
        detailLabel("Network and claims department") +
        "</strong><br>";
      if (office.contact.phone && office.contact.phone !== "000")
        col1 +=
          "<strong>" +
          detailLabel("phone") +
          ":</strong> " +
          office.contact.phone +
          "<br>";
      if (office.contact.email && office.contact.email !== "000")
        col1 +=
          "<strong>" +
          detailLabel("email") +
          ":</strong> " +
          office.contact.email +
          "<br>";
      var regionalManager =
        office.management &&
        office.management.find(function (manager) {
          return manager.role === "Regional General Manager";
        });
      if (regionalManager && regionalManager.name) {
        col1 +=
          "<strong>" +
          detailLabel("Regional General Manager") +
          ":</strong> " +
          regionalManager.name +
          "<br>";
      }
    } else {
      if (office.id === "bangkok") {
        col1 += "<strong>" + detailLabel("24/7 Assistance") + "</strong><br>";
      } else if (office.id === "c_town") {
        col1 +=
          "<strong>" +
          detailLabel("Medical assistance center") +
          "</strong><br>";
      }
      if (
        office.contact &&
        office.contact.phone &&
        office.contact.phone !== "000"
      ) {
        col1 +=
          "<strong>" +
          detailLabel("phone") +
          ":</strong> " +
          office.contact.phone +
          "<br>";
      }
      if (
        office.contact &&
        office.contact.tollfree &&
        office.contact.tollfree !== "000"
      ) {
        col1 +=
          "<strong>" +
          detailLabel("tollfree") +
          ":</strong> " +
          office.contact.tollfree +
          "<br>";
      }
      if (
        office.contact &&
        office.contact.email &&
        office.contact.email !== "000"
      ) {
        col1 +=
          "<strong>" +
          detailLabel("email") +
          ":</strong> " +
          office.contact.email +
          "<br>";
      }
      if (
        office.contact &&
        office.contact.fax &&
        office.contact.fax !== "000"
      ) {
        col1 +=
          "<strong>" +
          detailLabel("fax") +
          ":</strong> " +
          office.contact.fax +
          "<br>";
      }
      if (office.management && office.management.length > 0) {
        var mgr = office.management[0];
        if (mgr.name && mgr.name !== "000") {
          col1 +=
            "<strong>" +
            detailLabel(mgr.role) +
            ":</strong><br>" +
            mgr.name +
            "<br>";
        }
      }
    }

    var col2 = "";
    if (office.address) {
      if (office.address.legal_name)
        col2 += "<strong>" + office.address.legal_name + "</strong><br>";
      if (office.id === "florida") {
        if (office.address.street) col2 += office.address.street + ",<br>";
        var floridaCityParts = (office.address.city || "").split(",");
        col2 +=
          (office.address.floor_suite || "") +
          " " +
          (floridaCityParts[0] || "") +
          ",<br>";
        col2 +=
          (floridaCityParts[1] || "").trim() +
          " " +
          (office.address.postal_code || "") +
          "<br>";
        col2 += (office.address.country || "") + "<br>";
      } else if (office.id === "bangkok") {
        if (office.address.street) col2 += office.address.street + "<br>";
        if (office.address.floor_suite)
          col2 += office.address.floor_suite + "<br>";
        var bangkokCityParts = (office.address.city || "").split(",");
        col2 += (bangkokCityParts[0] || "") + "<br>";
        col2 +=
          (bangkokCityParts[1] || "").trim() +
          " " +
          (office.address.postal_code || "") +
          "<br>";
        if (office.address.country) col2 += office.address.country + "<br>";
      } else if (office.id === "spaolo") {
        if (office.address.street) col2 += office.address.street + ",<br>";
        if (office.address.floor_suite)
          col2 += office.address.floor_suite + "<br>";
        if (office.address.city) col2 += office.address.city + "<br>";
        col2 +=
          "São Paulo, CEP: " + (office.address.postal_code || "") + ",<br>";
        if (office.address.country) col2 += office.address.country + "<br>";
      } else if (office.id === "mallorca") {
        if (office.address.street) col2 += office.address.street + "<br>";
        col2 +=
          (office.address.city || "") +
          ", " +
          (office.address.postal_code || "") +
          "<br>";
        if (office.address.country) col2 += office.address.country + "<br>";
      } else if (office.id === "istanbul") {
        if (office.address.street) col2 += office.address.street + "<br>";
        if (office.address.floor_suite)
          col2 += office.address.floor_suite + "<br>";
        var istanbulCityParts = (office.address.city || "").split(",");
        col2 +=
          (office.address.postal_code || "") +
          ", " +
          (istanbulCityParts[0] || "") +
          ",<br>";
        col2 +=
          (istanbulCityParts[1] || "").trim() +
          ", " +
          (office.address.country || "") +
          "<br>";
      } else if (office.id === "larnaca") {
        if (office.address.street) col2 += office.address.street + "<br>";
        col2 +=
          (office.address.floor_suite || "") +
          ", " +
          (office.address.postal_code || "") +
          ",<br>";
        if (office.address.city) col2 += office.address.city + ",<br>";
        if (office.address.country) col2 += office.address.country + "<br>";
      } else if (office.id === "sydney") {
        if (office.address.street) col2 += office.address.street + "<br>";
        if (office.address.floor_suite)
          col2 += office.address.floor_suite + "<br>";
        var sydneyCityParts = (office.address.city || "").split(",");
        if (sydneyCityParts[0]) col2 += sydneyCityParts[0] + "<br>";
        if (sydneyCityParts[1]) col2 += sydneyCityParts[1].trim() + "<br>";
        if (sydneyCityParts[2]) col2 += sydneyCityParts[2].trim() + "<br>";
        if (office.address.country) col2 += office.address.country + "<br>";
      } else {
        if (office.address.street) col2 += office.address.street + "<br>";
        if (office.address.floor_suite)
          col2 += office.address.floor_suite + "<br>";
        col2 +=
          (office.address.postal_code
            ? office.address.postal_code + ", "
            : "") +
          (office.address.city || "") +
          "<br>";
        if (office.address.country) col2 += office.address.country + "<br>";
      }
    }
    if (office.office_hours && office.office_hours !== "000") {
      if (
        office.id === "florida" ||
        office.id === "spaolo" ||
        office.id === "mallorca" ||
        office.id === "c_town" ||
        office.id === "istanbul" ||
        office.id === "larnaca" ||
        office.id === "bejing" ||
        office.id === "sydney"
      ) {
        col2 += "<br>" + officeHoursLabel(office.office_hours) + "<br>";
      } else if (office.id === "bangkok") {
        col2 +=
          "<br><strong>" +
          detailLabel("Office hours") +
          "</strong> " +
          officeHoursLabel(office.office_hours) +
          "<br>";
      } else {
        col2 +=
          "<br><strong>" +
          detailLabel("Office hours") +
          ":</strong> " +
          officeHoursLabel(office.office_hours) +
          "<br>";
      }
    }

    var col3 = "";
    if (
      office.id === "prague" &&
      office.contact &&
      office.contact.holding_phone
    ) {
      col3 += "<strong>Euro-Center Holding</strong><br>";
      col3 +=
        "<strong>" +
        detailLabel("phone") +
        ":</strong> " +
        office.contact.holding_phone +
        "<br>";
      if (office.contact.holding_emails) {
        col3 +=
          "<strong>" +
          detailLabel("Commercial") +
          ":</strong> " +
          office.contact.holding_emails[0] +
          "<br>";
        col3 +=
          "<strong>" +
          detailLabel("Operations") +
          ":</strong> " +
          office.contact.holding_emails[1] +
          "<br>";
        col3 +=
          "<strong>" +
          detailLabel("Finance") +
          ":</strong> " +
          office.contact.holding_emails[2] +
          "<br>";
      }
    }

    if (col3) {
      html += '<div class="col-12 col-md-4">' + col1 + "</div>";
      html += '<div class="col-12 col-md-4">' + col2 + "</div>";
      html += '<div class="col-12 col-md-4">' + col3 + "</div>";
    } else if (!col1.trim()) {
      html += '<div class="col-12">' + col2 + "</div>";
    } else {
      html += '<div class="col-12 col-md-6">' + col1 + "</div>";
      html += '<div class="col-12 col-md-6">' + col2 + "</div>";
    }

    return html;
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initInteractiveMap);
} else {
  initInteractiveMap();
}
