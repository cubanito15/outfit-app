const express = require("express");
const path = require("path");
const Mensaje = require("../models/Mensaje");
const requireLogin = require("../middleware/auth");

const router = express.Router();

// ===== VISTAS (PROTEGIDAS) =====

// Formulario (solo logueado)
router.get("/", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "..", "views", "index.html"));
});

// Lista de mensajes (solo logueado)
router.get("/mensajes", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "..", "views", "mensajes.html"));
});
// Usuario logueado
router.get("/api/usuario", requireLogin, (req, res) => {
  res.json({
    email: req.session.usuarioEmail
  });
});

// ===== API (PROTEGIDA) =====

// Guardar mensaje
router.post("/guardar", requireLogin, async (req, res) => {
  await Mensaje.create({
    mensaje: req.body.mensaje,
    fecha: new Date()
  });
  res.redirect("/mensajes");
});

// Obtener mensajes
router.get("/api/mensajes", requireLogin, async (req, res) => {
  const mensajes = await Mensaje.find().sort({ fecha: -1 });
  res.json(mensajes);
});

// Borrar mensaje
router.delete("/mensajes/:id", requireLogin, async (req, res) => {
  await Mensaje.findByIdAndDelete(req.params.id);
  res.sendStatus(200);
});
module.exports = router;