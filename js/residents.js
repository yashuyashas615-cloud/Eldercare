(function () {
  "use strict";

  var STORAGE_KEY = "residents";
  var residents = [];
  var elements = {};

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

  function formatDate(value) {
    if (!value) return "—";
    var parsed = new Date(value + "T00:00:00");
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString();
  }

  function showMessage(message, isError) {
    elements.message.textContent = message;
    elements.message.classList.toggle("is-error", Boolean(isError));
    elements.message.hidden = false;
  }

  function statusBadge(status) {
    var active = status === "Active";
    return '<span class="badge ' + (active ? "badge-active" : "badge-inactive") + '">' +
      escapeHtml(status) + "</span>";
  }

  function residentCell(resident) {
    var initial = resident.name.trim().charAt(0) || "?";
    return '<span class="resident-cell"><span class="resident-avatar" aria-hidden="true">' +
      escapeHtml(initial) + '</span><span><strong>' + escapeHtml(resident.name) +
      '</strong><small>' + escapeHtml(resident.address) + "</small></span></span>";
  }

  function getFilteredResidents() {
    var query = elements.search.value.trim().toLowerCase();
    var gender = elements.genderFilter.value;
    var status = elements.statusFilter.value;
    return residents.filter(function (resident) {
      var searchable = [resident.name, resident.phone, resident.roomNumber]
        .join(" ").toLowerCase();
      return (!query || searchable.indexOf(query) !== -1) &&
        (!gender || resident.gender === gender) &&
        (!status || resident.status === status);
    });
  }

  function render() {
    var filtered = getFilteredResidents();
    if (!filtered.length) {
      var message = residents.length ? "No residents match these filters." :
        "No residents yet. Add a resident to get started.";
      elements.list.innerHTML = '<tr><td class="empty-state" colspan="7">' +
        message + "</td></tr>";
    } else {
      elements.list.innerHTML = filtered.map(function (resident) {
        return "<tr>" +
          "<td>" + residentCell(resident) + "</td>" +
          "<td>" + escapeHtml(resident.age) + " / " + escapeHtml(resident.gender) + "</td>" +
          "<td>" + escapeHtml(resident.phone) + "</td>" +
          "<td>" + escapeHtml(resident.roomNumber) + "</td>" +
          "<td>" + escapeHtml(formatDate(resident.joiningDate)) + "</td>" +
          "<td>" + statusBadge(resident.status) + "</td>" +
          '<td><div class="row-actions">' +
          '<button class="action-button" type="button" data-action="view" data-id="' +
          escapeHtml(resident.id) + '">View</button>' +
          '<button class="action-button" type="button" data-action="edit" data-id="' +
          escapeHtml(resident.id) + '">Edit</button>' +
          '<button class="action-button delete" type="button" data-action="delete" data-id="' +
          escapeHtml(resident.id) + '">Delete</button></div></td></tr>';
      }).join("");
    }
    elements.count.textContent = filtered.length + (filtered.length === 1 ? " resident" : " residents");
    window.dispatchEvent(new CustomEvent("eldercare:residents-rendered", {
      detail: { residents: residents.slice() }
    }));
  }

  function readForm() {
    return {
      name: document.getElementById("resident-name").value.trim(),
      age: Number(document.getElementById("resident-age").value),
      gender: document.getElementById("resident-gender").value,
      phone: document.getElementById("resident-phone").value.trim(),
      address: document.getElementById("resident-address").value.trim(),
      roomNumber: document.getElementById("resident-room").value.trim(),
      joiningDate: document.getElementById("resident-joining-date").value,
      emergencyContact: document.getElementById("resident-emergency-contact").value.trim(),
      status: document.getElementById("resident-status").value
    };
  }

  function openForm(resident) {
    var form = elements.form;
    form.reset();
    document.getElementById("resident-id").value = resident ? resident.id : "";
    document.getElementById("resident-dialog-title").textContent =
      resident ? "Edit resident" : "Add resident";
    document.getElementById("save-resident-button").textContent =
      resident ? "Save changes" : "Save resident";
    if (resident) {
      Object.keys(resident).forEach(function (key) {
        var field = form.elements.namedItem(key);
        if (field) field.value = resident[key];
      });
    } else {
      document.getElementById("resident-status").value = "Active";
      document.getElementById("resident-joining-date").value =
        new Date().toISOString().slice(0, 10);
    }
    elements.dialog.showModal();
  }

  function openDetails(resident) {
    var labels = {
      name: "Full name", age: "Age", gender: "Gender", phone: "Phone",
      address: "Address", roomNumber: "Room number", joiningDate: "Joining date",
      emergencyContact: "Emergency contact", status: "Status"
    };
    document.getElementById("details-title").textContent = resident.name;
    document.getElementById("resident-details").innerHTML = Object.keys(labels)
      .map(function (key) {
        var value = key === "joiningDate" ? formatDate(resident[key]) : resident[key];
        return "<div><dt>" + labels[key] + "</dt><dd>" + escapeHtml(value) + "</dd></div>";
      }).join("");
    elements.detailsDialog.showModal();
  }

  function reload() {
    residents = window.EldercareStorage.getRecords(STORAGE_KEY);
    render();
  }

  function save(event) {
    event.preventDefault();
    if (!elements.form.reportValidity()) return;

    var id = document.getElementById("resident-id").value;
    var data = readForm();
    var existingIndex = residents.findIndex(function (resident) {
      return resident.id === id;
    });
    var timestamp = new Date().toISOString();
    var previousResidents = residents.slice();
    if (existingIndex === -1) {
      data.id = window.EldercareStorage.createId();
      data.createdAt = timestamp;
      data.updatedAt = timestamp;
      residents.unshift(data);
    } else {
      data.id = residents[existingIndex].id;
      data.createdAt = residents[existingIndex].createdAt;
      data.updatedAt = timestamp;
      residents[existingIndex] = data;
    }

    try {
      window.EldercareStorage.saveRecords(STORAGE_KEY, residents);
      elements.dialog.close();
      render();
      showMessage(existingIndex === -1 ? "Resident added successfully." : "Resident updated successfully.", false);
    } catch (error) {
      residents = previousResidents;
      showMessage("Could not save this resident: " + error.message, true);
    }
  }

  function handleActions(event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;
    var resident = residents.find(function (item) {
      return item.id === button.dataset.id;
    });
    if (!resident) return;

    if (button.dataset.action === "view") {
      openDetails(resident);
    } else if (button.dataset.action === "edit") {
      openForm(resident);
    } else if (button.dataset.action === "delete") {
      if (!window.confirm("Delete the resident record for " + resident.name + "?")) return;
      var previous = residents;
      residents = residents.filter(function (item) {
        return item.id !== resident.id;
      });
      try {
        window.EldercareStorage.saveRecords(STORAGE_KEY, residents);
        render();
        showMessage("Resident deleted successfully.", false);
      } catch (error) {
        residents = previous;
        showMessage("Could not delete this resident: " + error.message, true);
      }
    }
  }

  function init() {
    elements = {
      list: document.getElementById("resident-list"),
      count: document.getElementById("resident-count"),
      search: document.getElementById("resident-search"),
      genderFilter: document.getElementById("gender-filter"),
      statusFilter: document.getElementById("status-filter"),
      message: document.getElementById("resident-message"),
      dialog: document.getElementById("resident-dialog"),
      detailsDialog: document.getElementById("resident-details-dialog"),
      form: document.getElementById("resident-form")
    };

    document.getElementById("add-resident-button").addEventListener("click", function () {
      openForm(null);
    });
    elements.form.addEventListener("submit", save);
    elements.list.addEventListener("click", handleActions);
    elements.search.addEventListener("input", render);
    elements.genderFilter.addEventListener("change", render);
    elements.statusFilter.addEventListener("change", render);
    document.querySelectorAll("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", function () {
        document.getElementById(button.dataset.closeDialog).close();
      });
    });

    try {
      reload();
    } catch (error) {
      showMessage("Could not load resident records: " + error.message, true);
    }
  }

  window.Residents = {
    init: init,
    getAll: function () { return residents.slice(); },
    reload: reload,
    openForm: function () { openForm(null); }
  };
}());
