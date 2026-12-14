(function () {
  "use strict";

  var CATEGORIES = ["General Care", "Food", "Exercise", "Other"];
  var storage;
  var root;
  var records = [];
  var residents = [];
  var searchQuery = "";
  var residentFilter = "";
  var dateFilter = "";
  var message;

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

  function residentName(residentId) {
    var resident = residents.find(function (item) {
      return item.id === residentId;
    });
    return resident ? resident.name : "Resident no longer registered";
  }

  function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle("is-error", Boolean(isError));
    message.hidden = false;
  }

  function getFilteredRecords() {
    return records.filter(function (record) {
      var searchable = [
        residentName(record.residentId),
        record.category,
        record.description
      ].join(" ").toLowerCase();
      return (!searchQuery || searchable.indexOf(searchQuery) !== -1) &&
        (!residentFilter || record.residentId === residentFilter) &&
        (!dateFilter || record.date === dateFilter);
    }).sort(function (left, right) {
      var dateOrder = (right.date || "").localeCompare(left.date || "");
      return dateOrder || (right.updatedAt || right.createdAt || "")
        .localeCompare(left.updatedAt || left.createdAt || "");
    });
  }

  function renderList() {
    var list = root.querySelector("[data-care-list]");
    var count = root.querySelector("[data-care-count]");
    if (!list || !count) return;

    var filtered = getFilteredRecords();
    if (!filtered.length) {
      list.innerHTML = '<tr><td class="empty-state" colspan="5">' +
        (records.length ? "No care records match these filters." :
          "No care records yet. Add a record to get started.") +
        "</td></tr>";
    } else {
      list.innerHTML = filtered.map(function (record) {
        return "<tr><td>" + escapeHtml(residentName(record.residentId)) +
          "</td><td>" + escapeHtml(record.date) + "</td><td>" +
          escapeHtml(record.category) + "</td><td>" +
          escapeHtml(record.description) + '</td><td><div class="row-actions">' +
          '<button class="action-button" type="button" data-action="edit" data-id="' +
          escapeHtml(record.id) + '">Edit</button>' +
          '<button class="action-button delete" type="button" data-action="delete" data-id="' +
          escapeHtml(record.id) + '">Delete</button></div></td></tr>';
      }).join("");
    }
    count.textContent = filtered.length +
      (filtered.length === 1 ? " care record" : " care records");
  }

  function render() {
    var residentOptions = residents.map(function (resident) {
      return '<option value="' + escapeHtml(resident.id) + '">' +
        escapeHtml(resident.name) + "</option>";
    }).join("");
    var filterOptions = residents.map(function (resident) {
      return '<option value="' + escapeHtml(resident.id) + '"' +
        (residentFilter === resident.id ? " selected" : "") + ">" +
        escapeHtml(resident.name) + "</option>";
    }).join("");
    var categoryOptions = CATEGORIES.map(function (category) {
      return "<option>" + escapeHtml(category) + "</option>";
    }).join("");

    root.innerHTML =
      '<div class="welcome-row"><div><h2>Daily care records</h2>' +
      '<p class="muted">Record and review daily activities for each resident.</p></div>' +
      '<button class="button button-primary" type="button" data-action="add">＋ Add care record</button></div>' +
      '<p class="message" role="status" aria-live="polite" hidden></p>' +
      '<section class="content-card"><div class="filters-row">' +
      '<label class="search-field"><span class="visually-hidden">Search care records</span>' +
      '<span aria-hidden="true">⌕</span><input type="search" data-search ' +
      'placeholder="Search resident, category or description" autocomplete="off" ' +
      'value="' + escapeHtml(searchQuery) + '"></label>' +
      '<label class="filter-field">Resident<select data-resident-filter>' +
      '<option value="">All residents</option>' + filterOptions + "</select></label>" +
      '<label class="filter-field">Date<input data-date-filter type="date" value="' +
      escapeHtml(dateFilter) + '"></label></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Resident</th><th>Date</th>' +
      "<th>Category</th><th>Description</th><th>Actions</th></tr></thead>" +
      '<tbody data-care-list></tbody></table></div>' +
      '<p class="table-footnote" data-care-count></p></section>' +
      '<dialog class="modal" data-care-dialog><form class="modal-form" data-care-form>' +
      '<div class="modal-heading"><div><p class="eyebrow">DAILY CARE</p>' +
      '<h2 data-dialog-title>Add care record</h2></div>' +
      '<button class="icon-button" type="button" data-close-dialog aria-label="Close">×</button></div>' +
      '<input type="hidden" name="id"><div class="form-grid">' +
      '<label class="form-field full-width">Resident <span aria-hidden="true">*</span>' +
      '<select name="residentId" required><option value="">Select resident</option>' +
      residentOptions + "</select></label>" +
      '<label class="form-field">Activity date <span aria-hidden="true">*</span>' +
      '<input name="date" type="date" required></label>' +
      '<label class="form-field">Category <span aria-hidden="true">*</span>' +
      '<select name="category" required><option value="">Select category</option>' +
      categoryOptions + "</select></label>" +
      '<label class="form-field full-width">Description <span aria-hidden="true">*</span>' +
      '<textarea name="description" rows="3" maxlength="300" required ' +
      'placeholder="Briefly describe the activity"></textarea></label></div>' +
      '<div class="modal-actions"><button class="button button-secondary" type="button" data-cancel-dialog>Cancel</button>' +
      '<button class="button button-primary" type="submit">Save record</button></div></form></dialog>';

    message = root.querySelector(".message");
    renderList();
  }

  function refresh() {
    residents = storage.getRecords("residents");
    records = storage.getRecords("careRecords");
    render();
  }

  function openForm(record) {
    if (!residents.length) {
      showMessage("Register a resident before adding care records.", true);
      return;
    }
    var form = root.querySelector("[data-care-form]");
    form.reset();
    form.elements.id.value = record ? record.id : "";
    root.querySelector("[data-dialog-title]").textContent =
      record ? "Edit care record" : "Add care record";
    if (record) {
      form.elements.residentId.value = record.residentId;
      form.elements.date.value = record.date;
      form.elements.category.value = record.category;
      form.elements.description.value = record.description;
    } else {
      var today = new Date();
      var month = String(today.getMonth() + 1);
      var day = String(today.getDate());
      form.elements.date.value = today.getFullYear() + "-" +
        (month.length === 1 ? "0" + month : month) + "-" +
        (day.length === 1 ? "0" + day : day);
    }
    root.querySelector("[data-care-dialog]").showModal();
  }

  function saveRecord(event) {
    event.preventDefault();
    var form = event.target;
    if (!form.reportValidity()) return;

    var data = {
      residentId: form.elements.residentId.value,
      date: form.elements.date.value,
      category: form.elements.category.value,
      description: form.elements.description.value.trim()
    };
    if (!residents.some(function (resident) {
      return resident.id === data.residentId;
    })) {
      showMessage("Select an existing registered resident.", true);
      return;
    }
    if (CATEGORIES.indexOf(data.category) === -1 || !data.description) {
      showMessage("Choose a category and enter an activity description.", true);
      return;
    }

    var id = form.elements.id.value;
    var index = records.findIndex(function (record) {
      return record.id === id;
    });
    var timestamp = new Date().toISOString();
    var updatedRecords = records.slice();
    if (index === -1) {
      updatedRecords.unshift(Object.assign({
        id: storage.createId(),
        createdAt: timestamp
      }, data, { updatedAt: timestamp }));
    } else {
      updatedRecords[index] = Object.assign({}, records[index], data, {
        updatedAt: timestamp
      });
    }

    try {
      storage.saveRecords("careRecords", updatedRecords);
      records = updatedRecords;
      root.querySelector("[data-care-dialog]").close();
      renderList();
      showMessage(index === -1 ? "Care record added successfully." :
        "Care record updated successfully.", false);
    } catch (error) {
      showMessage("Could not save this care record: " + error.message, true);
    }
  }

  function deleteRecord(record) {
    if (!window.confirm("Delete this care record for " +
        residentName(record.residentId) + "?")) return;
    var updatedRecords = records.filter(function (item) {
      return item.id !== record.id;
    });
    try {
      storage.saveRecords("careRecords", updatedRecords);
      records = updatedRecords;
      renderList();
      showMessage("Care record deleted.", false);
    } catch (error) {
      showMessage("Could not delete this care record: " + error.message, true);
    }
  }

  function handleInput(event) {
    if (event.target.matches("[data-search]")) {
      searchQuery = event.target.value.trim().toLowerCase();
      renderList();
    } else if (event.target.matches("[data-date-filter]")) {
      dateFilter = event.target.value;
      renderList();
    }
  }

  function handleChange(event) {
    if (event.target.matches("[data-resident-filter]")) {
      residentFilter = event.target.value;
      renderList();
    }
  }

  function handleClick(event) {
    var button = event.target.closest(
      "button[data-action], button[data-close-dialog], button[data-cancel-dialog]"
    );
    if (!button) return;
    if (button.hasAttribute("data-close-dialog") ||
        button.hasAttribute("data-cancel-dialog")) {
      root.querySelector("[data-care-dialog]").close();
      return;
    }
    if (button.dataset.action === "add") {
      openForm(null);
      return;
    }

    var record = records.find(function (item) {
      return item.id === button.dataset.id;
    });
    if (!record) return;
    if (button.dataset.action === "edit") openForm(record);
    else if (button.dataset.action === "delete") deleteRecord(record);
  }

  function init(options) {
    storage = options.storage;
    root = options.root;
    root.addEventListener("submit", function (event) {
      if (event.target.matches("[data-care-form]")) saveRecord(event);
    });
    root.addEventListener("input", handleInput);
    root.addEventListener("change", handleChange);
    root.addEventListener("click", handleClick);

    try {
      refresh();
      window.addEventListener("eldercare:records-changed", function (event) {
        if (event.detail.key === "residents") {
          try {
            refresh();
          } catch (error) {
            showMessage("Could not refresh care records: " + error.message, true);
          }
        }
      });
    } catch (error) {
      root.innerHTML = '<div class="content-card placeholder-card"><h2>Daily care records</h2>' +
        '<p class="message is-error" role="alert"></p></div>';
      root.querySelector(".message").textContent =
        "Could not load care records: " + error.message;
    }
  }

  window.CareRecords = { init: init };
}());