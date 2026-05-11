const API_URL = "http://localhost:3000";
const URL_API = `${API_URL}/estudiantes`;

//elementos del HTML
const formulario = document.getElementById("form-alumnos");
const tablaBody = document.getElementById("tabla-body");
const inputId = document.getElementById("alumno-id");
const btnCancelar = document.getElementById("btn-cancelar");
const tituloForm = document.getElementById("titulo-form");

// Cargar los alumnos
document.addEventListener("DOMContentLoaded", listarAlumnos);

// ================================================================================
// GET
function listarAlumnos() {
	fetch(URL_API)
		.then((respuesta) => respuesta.json())
		.then((alumnos) => {
			tablaBody.innerHTML = "";

			alumnos.forEach((alumno) => {
				let fila = document.createElement("tr");

				let estadoTexto = "Inactivo";
				if (alumno.activo) {
					estadoTexto = "Activo";
				}

				fila.innerHTML = `
                    <td>${alumno.nombre} ${alumno.apellido}</td>
                    <td>${alumno.edad}</td>
                    <td>${alumno.email}</td>
                    <td>${alumno.comision}</td>
                    <td>${estadoTexto}</td>
                    <td>
                        <button onclick="cargarParaEditar(${alumno.id})">Editar</button>
                        <button onclick="eliminarAlumno(${alumno.id})">Eliminar</button>
                    </td>
                `;
				tablaBody.appendChild(fila);
			});
		})
		.catch((error) => alert("Error al cargar los alumnos"));
}

// ======================================================================
// POST y PUT
formulario.addEventListener("submit", function (evento) {
	evento.preventDefault(); // Evitar que la página recargue

	// Obtener valores del formo
	let nombre = document.getElementById("nombre").value;
	let apellido = document.getElementById("apellido").value;
	let edad = document.getElementById("edad").value;
	let email = document.getElementById("email").value;
	let comision = document.getElementById("comision").value;
	let activo = document.getElementById("activo").checked;

	if (nombre.trim() === "" || apellido.trim() === "" || email.trim() === "") {
		alert("Nombre, apellido y email no pueden estar vacíos");
		return;
	}

	// Armar el objeto alumno
	let alumnoGuardar = {
		nombre: nombre,
		apellido: apellido,
		edad: Number(edad),
		email: email,
		comision: comision,
		activo: activo,
	};

	let idActual = inputId.value;

	if (idActual === "") {
		// Si no hay ID, es un alumno nuevo (POST)
		fetch(URL_API, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(alumnoGuardar),
		})
			.then((respuesta) => respuesta.json())
			.then(() => {
				alert("Alumno agregado correctamente");
				formulario.reset();
				listarAlumnos();
			})
			.catch((error) => alert("Error al guardar"));
	} else {
		// Si hay ID, estamos editando (PUT)
		fetch(`${URL_API}/${idActual}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(alumnoGuardar),
		})
			.then((respuesta) => respuesta.json())
			.then(() => {
				alert("Alumno editado correctamente");
				cancelarEdicion();
				listarAlumnos();
			})
			.catch((error) => alert("Error al editar"));
	}
});

// ==========================================
// EDICIÓN
function cargarParaEditar(id) {
	fetch(`${URL_API}/${id}`)
		.then((respuesta) => respuesta.json())
		.then((alumno) => {
			// Llenar el formulario con los datos
			document.getElementById("nombre").value = alumno.nombre;
			document.getElementById("apellido").value = alumno.apellido;
			document.getElementById("edad").value = alumno.edad;
			document.getElementById("email").value = alumno.email;
			document.getElementById("comision").value = alumno.comision;
			document.getElementById("activo").checked = alumno.activo;

			// Guardar el ID oculto y cambiar la vista
			inputId.value = alumno.id;
			tituloForm.innerText = "Editar Alumno";
			btnCancelar.style.display = "inline-block";
			document.getElementById("btn-guardar").innerText =
				"Guardar Cambios";
		})
		.catch((error) => alert("Error al cargar los datos del alumno"));
}

btnCancelar.addEventListener("click", cancelarEdicion);

function cancelarEdicion() {
	formulario.reset();
	inputId.value = "";
	tituloForm.innerText = "Agregar Alumno";
	btnCancelar.style.display = "none";
	document.getElementById("btn-guardar").innerText = "Guardar Alumno";
}

// =================================================================
// DELETE
function eliminarAlumno(id) {
	let confirmacion = confirm(
		"¿Estás seguro de que quieres eliminar a este alumno?",
	);

	if (confirmacion) {
		fetch(`${URL_API}/${id}`, {
			method: "DELETE",
		})
			.then(() => {
				alert("Alumno eliminado");
				listarAlumnos();
			})
			.catch((error) => alert("Error al eliminar"));
	}
}
