const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  userEmail: String,

  fileName: String,

  fileType: String,

  status: {
    type: String,
    default: "Completed",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("History", historySchema);