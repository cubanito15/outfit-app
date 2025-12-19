const express = require("express");
const router = express.Router();
const Form = require("../models/Form");

// GUARDAR MENSAJE (POST)
router.post("/", async (req, res) => {
  try {
    const newForm = new Form(req.body);
    await newForm.save();
    res.json({ message: "Formulario guardado correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al guardar el formulario" });
  }
});

// VER MENSAJES (GET)
router.get("/", async (req, res) => {
  try {
    const forms = await Form.find().sort({ createdAt: -1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener mensajes" });
  }
});

module.exports = router;