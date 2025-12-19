const express = require("express");
const bcrypt = require("bcrypt");
const path = require("path");
const Usuario = require("../models/Usuario");

const router = express.Router();

// VISTA REGISTER
router.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "views", "register.html"));
});

// VISTA LOGIN
router.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "views", "login.html"));
});

// REGISTRO
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    await Usuario.create({
      email,
      password: passwordHash
    });

    res.redirect("/login");
  } catch (error) {
    res.send("Error registrando usuario (quizá ya existe)");
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const usuario = await Usuario.findOne({ email });
  if (!usuario) {
    return res.send("Usuario no encontrado");
  }

  const ok = await bcrypt.compare(password, usuario.password);
  if (!ok) {
    return res.send("Contraseña incorrecta");
  }

  // 🔐 GUARDAR DATOS EN SESIÓN
  req.session.usuarioId = usuario._id;
  req.session.usuarioEmail = usuario.email;

  res.redirect("/");
});
module.exports = router;
