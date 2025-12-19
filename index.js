// ================================
// IMPORTS
// ================================
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const bcrypt = require("bcrypt");
const path = require("path");
require("dotenv").config();

// ================================
// APP
// ================================
const app = express();
const PORT = process.env.PORT || 3000;

// ================================
// MIDDLEWARES
// ================================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ================================
// MONGODB
// ================================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB conectado correctamente"))
  .catch(err => console.error("Error MongoDB:", err));

// ================================
// SESSION
// ================================
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
    }),
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24, // 1 día
    },
  })
);

// ================================
// MODELS
// ================================
const UsuarioSchema = new mongoose.Schema({
  email: String,
  password: String,
});

const MensajeSchema = new mongoose.Schema({
  mensaje: String,
  fecha: Date,
});

const Usuario = mongoose.model("Usuario", UsuarioSchema);
const Mensaje = mongoose.model("Mensaje", MensajeSchema);

// ================================
// AUTH MIDDLEWARE
// ================================
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect("/login");
  }
  next();
}

// ================================
// ROUTES
// ================================
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/", requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "register.html"));
});

// ================================
// AUTH ACTIONS
// ================================
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  await Usuario.create({ email, password: hash });
  res.redirect("/login");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await Usuario.findOne({ email });
  if (!user) return res.send("Usuario no encontrado");

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.send("Contraseña incorrecta");

  req.session.userId = user._id;
  res.redirect("/");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

// ================================
// MENSAJES
// ================================
app.post("/guardar", requireAuth, async (req, res) => {
  const texto = req.body.mensaje;
  if (!texto) return res.send("Mensaje vacío");

  await Mensaje.create({
    mensaje: texto,
    fecha: new Date(),
  });

  res.redirect("/");
});

app.get("/mensajes", requireAuth, async (req, res) => {
  const mensajes = await Mensaje.find().sort({ fecha: -1 });
  res.json(mensajes);
});

// ================================
// START SERVER
// ================================
app.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});