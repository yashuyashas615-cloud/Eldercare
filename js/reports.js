(function () {
  "use strict";

  var storage;
  var root;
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

  function getMetrics() {
    var residents = storage.getRecords("residents");
    var rooms = storage.getRecords("rooms");
    var medicines = storage.getRecords("medicines");
    var careRecords = storage.getRecords("careRecords");
    var roomOccupants = rooms.map(function (room) {
      return residents.filter(function (resident) {
        return resident.roomNumber === room.number;
      }).length;
    });
    var capacity = rooms.reduce(function (total, room) {
      var value = Number(room.capacity);
      return total + (Number.isFinite(value) && value > 0 ? value : 0);
    }, 0);
    var occupiedResidents = roomOccupants.reduce(function (total, count) {
      return total + count;
    }, 0);

    return {
      totalResidents: residents.length,
      activeResidents: residents.filter(function (resident) {
        return resident.status === "Active";
      }).length,
      inactiveResidents: residents.filter(function (resident) {
        return resident.status === "Inactive";
      }).length,
      totalRooms: rooms.length,
      occupiedRooms: roomOccupants.filter(function (count) {
        return count > 0;
      }).length,
      availableRooms: roomOccupants.filter(function (count) {
        return count === 0;
      }).length,
      occupiedResidents: occupiedResidents,
      roomCapacity: capacity,
      totalMedicines: medicines.length,
      takenMedicines: medicines.filter(function (medicine) {
        return medicine.status === "Taken";
      }).length,
      pendingMedicines: medicines.filter(function (medicine) {
        return medicine.status === "Pending";
      }).length,
      totalCareRecords: careRecords.length
    };
  }

  function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle("is-error", Boolean(isError));
    message.hidden = false;
  }

  function render() {
    var metrics = getMetrics();
    var cards = [
      ["Total residents", metrics.totalResidents, "Registered resident profiles", "icon-blue"],
      ["Active residents", metrics.activeResidents, "Currently receiving care", "icon-green"],
      ["Inactive residents", metrics.inactiveResidents, "Not currently active", "icon-purple"],
      ["Total rooms", metrics.totalRooms, metrics.occupiedRooms + " occupied", "icon-purple"],
      ["Room occupancy", metrics.occupiedResidents + " / " + metrics.roomCapacity,
        metrics.occupiedRooms + " occupied rooms", "icon-orange"],
      ["Available rooms", metrics.availableRooms, "Rooms with no assigned residents", "icon-green"],
      ["Medicine records", metrics.totalMedicines, "All medicine entries", "icon-pink"],
      ["Medicines taken", metrics.takenMedicines, "Marked Taken", "icon-green"],
      ["Medicines pending", metrics.pendingMedicines, "Marked Pending", "icon-orange"],
      ["Daily care records", metrics.totalCareRecords, "Saved activity records", "icon-blue"]
    ];

    root.innerHTML =
      '<div class="welcome-row"><div><h2>Reports</h2>' +
      '<p class="muted">A summary of residents, rooms, medicines and daily care.</p></div>' +
      '<button class="button button-primary" type="button" data-export-residents>Export residents CSV</button></div>' +
      '<p class="message" role="status" aria-live="polite" hidden></p>' +
      '<div class="stats-grid" aria-live="polite">' +
      cards.map(function (card) {
        return '<article class="stat-card"><span class="stat-icon ' + card[3] +
          '" aria-hidden="true">•</span><p>' + escapeHtml(card[0]) +
          "</p><strong>" + escapeHtml(card[1]) + "</strong><small>" +
          escapeHtml(card[2]) + "</small></article>";
      }).join("") + "</div>" +
      '<section class="content-card recent-card"><h2>Room occupancy details</h2>' +
      '<p class="muted">' + escapeHtml(metrics.occupiedResidents) + " resident(s) assigned to rooms; " +
      escapeHtml(metrics.roomCapacity) + " total bed(s) recorded. Occupancy is based on resident room assignments." +
      "</p></section>";
    message = root.querySelector(".message");
    root.querySelector("[data-export-residents]").addEventListener("click", exportResidents);
  }

  function csvCell(value) {
    var text = String(value == null ? "" : value);
    if (/^[\t\r ]*[=+\-@]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function exportResidents() {
    try {
      var residents = storage.getRecords("residents");
      var columns = [
        ["Name", "name"],
        ["Age", "age"],
        ["Gender", "gender"],
        ["Phone", "phone"],
        ["Address", "address"],
        ["Room number", "roomNumber"],
        ["Joining date", "joiningDate"],
        ["Emergency contact", "emergencyContact"],
        ["Status", "status"]
      ];
      var rows = [columns.map(function (column) {
        return csvCell(column[0]);
      }).join(",")];
      residents.forEach(function (resident) {
        rows.push(columns.map(function (column) {
          return csvCell(resident[column[1]]);
        }).join(","));
      });

      var blob = new Blob(["\uFEFF" + rows.join("\r\n")], {
        type: "text/csv;charset=utf-8"
      });
      var url = window.URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "eldercare-residents.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () {
        window.URL.revokeObjectURL(url);
      }, 0);
      showMessage("Resident CSV export started.", false);
    } catch (error) {
      showMessage("Could not export resident information: " + error.message, true);
    }
  }

  function init(options) {
    storage = options.storage;
    root = options.root;
    try {
      render();
      window.addEventListener("eldercare:records-changed", function (event) {
        if (storage.keys.indexOf(event.detail.key) === -1) return;
        try {
          render();
        } catch (error) {
          showMessage("Could not refresh reports: " + error.message, true);
        }
      });
    } catch (error) {
      root.innerHTML = '<div class="content-card placeholder-card"><h2>Reports</h2>' +
        '<p class="message is-error" role="alert"></p></div>';
      root.querySelector(".message").textContent =
        "Could not load reports: " + error.message;
    }
  }

  window.Reports = { init: init };
}());