// store.js
const Store = require("electron-store");

class DataStore extends Store {
  constructor() {
    super();
    this.set("cookies", this.get("cookies") || null);
    this.set("baseUrl", this.get("baseUrl") || "http://localhost/");
  }
}

module.exports = DataStore;
