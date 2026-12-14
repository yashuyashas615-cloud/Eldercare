(function () {
  "use strict";

  var KEYS = ["residents", "rooms", "medicines", "careRecords"];

  function assertKey(key) {
    if (KEYS.indexOf(key) === -1) {
      throw new Error("Unsupported ELDERCARE storage key: " + key);
    }
  }

  function getRecords(key) {
    assertKey(key);
    var value = window.localStorage.getItem(key);
    if (value === null) return [];

    var records;
    try {
      records = JSON.parse(value);
    } catch (error) {
      throw new Error("Could not read " + key + " from LocalStorage: " + error.message);
    }
    if (!Array.isArray(records)) {
      throw new Error("The LocalStorage value for " + key + " must be an array.");
    }
    return records;
  }

  function saveRecords(key, records) {
    assertKey(key);
    if (!Array.isArray(records)) {
      throw new TypeError("Records for " + key + " must be an array.");
    }
    window.localStorage.setItem(key, JSON.stringify(records));
    window.dispatchEvent(new CustomEvent("eldercare:records-changed", {
      detail: { key: key }
    }));
  }

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "resident-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 10);
  }

  window.EldercareStorage = {
    keys: KEYS.slice(),
    getRecords: getRecords,
    saveRecords: saveRecords,
    createId: createId
  };
}());
