(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function updateDashboard() {
    var residents = window.EldercareStorage.getRecords("residents");
    var rooms = window.EldercareStorage.getRecords("rooms");
    var medicines = window.EldercareStorage.getRecords("medicines");
    var active = residents.filter(function (resident) {
      return resident.status === "Active";
    });
    var recent = residents.slice().sort(function (left, right) {
      return (right.joiningDate || "").localeCompare(left.joiningDate || "");
    }).slice(0, 5);

    document.getElementById("total-residents").textContent = residents.length;
    document.getElementById("active-residents").textContent = active.length;
    document.getElementById("total-rooms").textContent = rooms.length;
    document.getElementById("available-rooms").textContent = rooms.filter(function (room) {
      return room.status === "Available";
    }).length;
    document.getElementById("total-medicines").textContent = medicines.length;

    var recentBody = document.getElementById("recent-residents");
    if (!recent.length) {
      recentBody.innerHTML = '<tr><td class="empty-state" colspan="4">No residents have been registered yet.</td></tr>';
      return;
    }
    recentBody.innerHTML = recent.map(function (resident) {
      var initial = String(resident.name || "?").trim().charAt(0) || "?";
      var date = resident.joiningDate ? new Date(resident.joiningDate + "T00:00:00") : null;
      var dateLabel = date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : "—";
      var statusClass = resident.status === "Active" ? "badge-active" : "badge-inactive";
      return "<tr><td><span class=\"resident-cell\"><span class=\"resident-avatar\" aria-hidden=\"true\">" +
        escapeHtml(initial) + "</span><span><strong>" + escapeHtml(resident.name) +
        "</strong><small>" + escapeHtml(resident.phone) + "</small></span></span></td><td>" +
        escapeHtml(resident.roomNumber) + "</td><td>" + escapeHtml(dateLabel) +
        "</td><td><span class=\"badge " + statusClass + "\">" +
        escapeHtml(resident.status) + "</span></td></tr>";
    }).join("");
  }

  function showDashboardError(error) {
    var message = document.getElementById("dashboard-message");
    message.textContent = "Could not load dashboard records: " + error.message;
    message.hidden = false;
  }

  var initializedModules = {};
  var moduleGlobals = {
    rooms: "Rooms",
    medicines: "Medicines",
    care: "CareRecords",
    reports: "Reports"
  };

  function initializeModule(name) {
    var globalName = moduleGlobals[name];
    if (!globalName || initializedModules[name]) return;

    var module = window[globalName];
    if (module && typeof module.init === "function") {
      module.init({
        root: document.getElementById(name + "-view"),
        storage: window.EldercareStorage
      });
    }
    initializedModules[name] = true;
  }

  function showView(name) {
    document.querySelectorAll(".view-panel").forEach(function (panel) {
      panel.hidden = panel.id !== name + "-view";
    });
    document.querySelectorAll(".nav-link").forEach(function (button) {
      var active = button.dataset.view === name;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    var title = document.getElementById("page-title");
    title.textContent = {
      dashboard: "Dashboard",
      residents: "Residents",
      rooms: "Rooms",
      medicines: "Medicines",
      care: "Care Records",
      reports: "Reports"
    }[name];
    initializeModule(name);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".nav-link").forEach(function (button) {
      button.addEventListener("click", function () {
        showView(button.dataset.view);
      });
    });
    document.querySelectorAll("[data-go]").forEach(function (button) {
      button.addEventListener("click", function () {
        showView(button.dataset.go);
      });
    });
    document.querySelectorAll("[data-add-resident]").forEach(function (button) {
      button.addEventListener("click", function () {
        showView("residents");
        window.Residents.openForm();
      });
    });

    window.Residents.init();
    try {
      updateDashboard();
    } catch (error) {
      console.error("Could not load dashboard records.", error);
      showDashboardError(error);
    }
    window.addEventListener("eldercare:records-changed", function (event) {
      if (event.detail.key === "residents" || event.detail.key === "rooms" ||
          event.detail.key === "medicines") {
        try {
          updateDashboard();
        } catch (error) {
          console.error("Could not update dashboard records.", error);
          showDashboardError(error);
        }
      }
    });
  });
}());
