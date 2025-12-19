const mongoose = require("mongoose");

const mensajeSchema = new mongoose.Schema({
  mensaje: {
    type: String,
    required: true,
    trim: true
  },
  fecha: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Mensaje", mensajeSchema);