const estudiantesRegistrados = [];
let estudianteEditandoId = null;
let textoBusqueda = "";
let carreraFiltro = "Todas";

const carrerasDisponibles = [
  "Tecnologías de la Información",
  "Software",
  "Sistemas"
];

inicializar();

function inicializar() {
  document.getElementById("btnAgregar").addEventListener("click", guardarEstudiante);
  document.getElementById("btnLimpiar").addEventListener("click", limpiarSistema);
  document.getElementById("btnVerJSONGeneral").addEventListener("click", () => mostrarModalJSON(estudiantesRegistrados));
  document.getElementById("btnBuscar").addEventListener("click", aplicarBusqueda);
  document.getElementById("btnLimpiarBusqueda").addEventListener("click", limpiarBusqueda);
  document.getElementById("btnFiltrar").addEventListener("click", aplicarFiltro);

  document.getElementById("buscarEstudiante").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      aplicarBusqueda();
    }
  });

  cargarOpcionesFiltroCarreras();
  actualizarTabla();
  actualizarTotal();
}

function guardarEstudiante() {
  const estudiante = obtenerDatosFormulario();

  if (!validarEstudiante(estudiante)) {
    mostrarMensaje("Debe completar todos los campos correctamente.", "warning");
    mostrarToast("Complete todos los campos antes de guardar.", "warning");
    return;
  }

  if (estudianteEditandoId) {
    const indice = estudiantesRegistrados.findIndex((item) => item.id === estudianteEditandoId);

    if (indice !== -1) {
      estudiantesRegistrados[indice] = {
        ...estudiantesRegistrados[indice],
        ...estudiante,
        id: estudianteEditandoId
      };
      mostrarToast("Estudiante editado correctamente.", "info");
      mostrarMensaje("Estudiante editado correctamente.", "success");
    }
  } else {
    estudiantesRegistrados.push({
      ...estudiante,
      id: Date.now()
    });
    mostrarToast("Estudiante agregado correctamente.", "success");
    mostrarMensaje("Estudiante agregado correctamente.", "success");
  }

  limpiarFormulario();
  estudianteEditandoId = null;
  actualizarBotonPrincipal();
  cargarOpcionesFiltroCarreras();
  actualizarTabla(obtenerEstudiantesFiltrados());
  actualizarTotal();
}

function obtenerDatosFormulario() {
  const nombre = document.getElementById("nombre").value.trim();
  const carrera = document.getElementById("carrera").value;
  const semestre = document.getElementById("semestre").value.trim();

  return {
    nombre,
    carrera,
    semestre: Number(semestre)
  };
}

function validarEstudiante(estudiante) {
  return (
    estudiante.nombre !== "" &&
    estudiante.carrera !== "" &&
    estudiante.semestre !== "" &&
    Number.isInteger(estudiante.semestre) &&
    estudiante.semestre >= 1 &&
    estudiante.semestre <= 10
  );
}

function actualizarTabla(lista = obtenerEstudiantesFiltrados()) {
  const cuerpoTabla = document.getElementById("cuerpoTabla");
  cuerpoTabla.innerHTML = "";

  if (lista.length === 0) {
    cuerpoTabla.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay estudiantes para mostrar.</td></tr>';
    return;
  }

  lista.forEach((estudiante, index) => {
    const fila = document.createElement("tr");

    const columnaNumero = document.createElement("td");
    columnaNumero.textContent = index + 1;

    const columnaNombre = document.createElement("td");
    columnaNombre.textContent = estudiante.nombre;

    const columnaCarrera = document.createElement("td");
    columnaCarrera.textContent = estudiante.carrera;

    const columnaSemestre = document.createElement("td");
    columnaSemestre.textContent = estudiante.semestre;

    const columnaAcciones = document.createElement("td");
    columnaAcciones.className = "d-flex gap-2";

    const btnVerJSON = document.createElement("button");
    btnVerJSON.className = "btn btn-sm btn-outline-dark";
    btnVerJSON.textContent = "Ver JSON";
    btnVerJSON.addEventListener("click", () => mostrarModalJSON(estudiante));

    const btnEditar = document.createElement("button");
    btnEditar.className = "btn btn-sm btn-outline-primary";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => cargarEstudianteParaEdicion(estudiante));

    const btnEliminar = document.createElement("button");
    btnEliminar.className = "btn btn-sm btn-outline-danger";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", () => eliminarEstudiante(estudiante.id));

    columnaAcciones.append(btnVerJSON, btnEditar, btnEliminar);

    fila.append(columnaNumero, columnaNombre, columnaCarrera, columnaSemestre, columnaAcciones);
    cuerpoTabla.appendChild(fila);
  });
}

function actualizarTotal() {
  document.getElementById("totalEstudiantes").textContent = estudiantesRegistrados.length;
}

function limpiarFormulario() {
  document.getElementById("nombre").value = "";
  document.getElementById("carrera").value = "";
  document.getElementById("semestre").value = "";
}

function limpiarSistema() {
  estudiantesRegistrados.length = 0;
  estudianteEditandoId = null;
  textoBusqueda = "";
  carreraFiltro = "Todas";
  document.getElementById("buscarEstudiante").value = "";
  document.getElementById("filtroCarrera").value = "Todas";
  limpiarFormulario();
  actualizarBotonPrincipal();
  cargarOpcionesFiltroCarreras();
  actualizarTabla();
  actualizarTotal();
  mostrarMensaje("Tabla, formulario y arreglo reiniciados.", "secondary");
  mostrarToast("Sistema limpiado correctamente.", "info");
}

function mostrarMensaje(texto, tipo) {
  const mensaje = document.getElementById("mensaje");
  mensaje.className = `alert alert-${tipo} mt-3`;
  mensaje.textContent = texto;
  mensaje.classList.remove("d-none");
}

function mostrarModalJSON(datos) {
  const contenidoJSON = document.getElementById("contenidoJSON");
  const tituloModal = document.getElementById("modalJSONLabel");

  if (Array.isArray(datos)) {
    if (datos.length === 0) {
      contenidoJSON.textContent = "No existen estudiantes registrados.";
    } else {
      contenidoJSON.textContent = JSON.stringify(datos, null, 2);
    }
    tituloModal.textContent = "JSON general de estudiantes";
  } else if (datos) {
    contenidoJSON.textContent = JSON.stringify(datos, null, 2);
    tituloModal.textContent = "JSON del estudiante";
  } else {
    contenidoJSON.textContent = "No existen estudiantes registrados.";
    tituloModal.textContent = "JSON de estudiantes";
  }

  const modal = new bootstrap.Modal(document.getElementById("modalJSON"));
  modal.show();
}

function cargarEstudianteParaEdicion(estudiante) {
  document.getElementById("nombre").value = estudiante.nombre;
  document.getElementById("carrera").value = estudiante.carrera;
  document.getElementById("semestre").value = estudiante.semestre;
  estudianteEditandoId = estudiante.id;
  actualizarBotonPrincipal();
  mostrarMensaje("Editando estudiante. Modifique los campos y guarde los cambios.", "info");
  mostrarToast("Modo edición activado.", "info");
}

function actualizarBotonPrincipal() {
  const btnAgregar = document.getElementById("btnAgregar");
  btnAgregar.textContent = estudianteEditandoId ? "Guardar cambios" : "Agregar estudiante";
  btnAgregar.className = estudianteEditandoId ? "btn btn-success" : "btn btn-primary";
}

function aplicarBusqueda() {
  textoBusqueda = document.getElementById("buscarEstudiante").value.trim().toLowerCase();
  actualizarTabla(obtenerEstudiantesFiltrados());
}

function aplicarFiltro() {
  carreraFiltro = document.getElementById("filtroCarrera").value;
  actualizarTabla(obtenerEstudiantesFiltrados());
}

function limpiarBusqueda() {
  document.getElementById("buscarEstudiante").value = "";
  textoBusqueda = "";
  document.getElementById("filtroCarrera").value = "Todas";
  carreraFiltro = "Todas";
  actualizarTabla(obtenerEstudiantesFiltrados());
  mostrarToast("Búsqueda limpia y tabla restaurada.", "info");
}

function obtenerEstudiantesFiltrados() {
  const texto = textoBusqueda.toLowerCase();

  return estudiantesRegistrados.filter((estudiante) => {
    const coincideBusqueda =
      texto === "" ||
      estudiante.nombre.toLowerCase().includes(texto) ||
      estudiante.carrera.toLowerCase().includes(texto) ||
      estudiante.semestre.toString().includes(texto);

    const coincideCarrera = carreraFiltro === "Todas" || estudiante.carrera === carreraFiltro;

    return coincideBusqueda && coincideCarrera;
  });
}

function cargarOpcionesFiltroCarreras() {
  const select = document.getElementById("filtroCarrera");
  const opciones = ["Todas", ...carrerasDisponibles];

  estudiantesRegistrados.forEach((estudiante) => {
    if (!opciones.includes(estudiante.carrera)) {
      opciones.push(estudiante.carrera);
    }
  });

  select.innerHTML = "";
  opciones.forEach((opcion) => {
    const option = document.createElement("option");
    option.value = opcion;
    option.textContent = opcion;
    if (opcion === carreraFiltro) {
      option.selected = true;
    }
    select.appendChild(option);
  });
}

async function eliminarEstudiante(id) {
  const estudiante = estudiantesRegistrados.find((item) => item.id === id);

  if (!estudiante) {
    return;
  }

  let resultado;

  if (typeof Swal !== "undefined") {
    resultado = await Swal.fire({
      title: "¿Eliminar estudiante?",
      text: `Se eliminará a ${estudiante.nombre} del registro.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar"
    });
  } else {
    resultado = { isConfirmed: window.confirm(`¿Desea eliminar a ${estudiante.nombre}?`) };
  }

  if (resultado.isConfirmed) {
    const indice = estudiantesRegistrados.findIndex((item) => item.id === id);
    if (indice !== -1) {
      estudiantesRegistrados.splice(indice, 1);
      cargarOpcionesFiltroCarreras();
      actualizarTabla(obtenerEstudiantesFiltrados());
      actualizarTotal();
      mostrarMensaje("Estudiante eliminado correctamente.", "danger");
      mostrarToast("Estudiante eliminado correctamente.", "error");
    }
  }
}

function mostrarToast(texto, tipo) {
  const colores = {
    success: "#198754",
    info: "#0d6efd",
    warning: "#ffc107",
    error: "#dc3545"
  };

  if (typeof Toastify !== "undefined") {
    Toastify({
      text: texto,
      duration: 3000,
      close: true,
      gravity: "top",
      position: "right",
      style: {
        background: colores[tipo] || colores.info
      }
    }).showToast();
    return;
  }

  mostrarMensaje(texto, tipo === "error" ? "danger" : tipo);
}