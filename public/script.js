// Mostrar errores si vienen por query (?error=...)
const params = new URLSearchParams(window.location.search);
const error = params.get("error");

if (error) {
  const errorP = document.getElementById("error");
  if (errorP) {
    errorP.textContent = decodeURIComponent(error);
  }
}

// Cargar mensajes si existe la lista
const mensajesUl = document.getElementById("mensajes");

if (mensajesUl) {
  fetch("/mensajes")
    .then(res => {
      if (!res.ok) return;
      return res.json();
    })
    .then(data => {
      if (!data) return;
      mensajesUl.innerHTML = "";
      data.forEach(m => {
        const li = document.createElement("li");
        li.textContent = m.mensaje;
        mensajesUl.appendChild(li);
      });
    })
    .catch(() => {});
}