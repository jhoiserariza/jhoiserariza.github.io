// --- Parte 1: El "Conector" ---
document.addEventListener("DOMContentLoaded", () => {
    
    // 1. Obtenemos referencias 
    const input = document.getElementById("terminoBusqueda");
    const boton = document.getElementById("botonBuscar");
    const resultadoDiv = document.getElementById("resultadoDiccionario");

    // 2. Creamos la función para manejar la búsqueda
    async function manejarBusqueda() {
        const termino = input.value.trim();

        if (termino === "") {
            resultadoDiv.innerHTML = `<div class="alert alert-warning" role="alert">Por favor, escribe un término para buscar.</div>`;
            return;
        }

        resultadoDiv.innerHTML = `<div class="alert alert-info" role="alert">Buscando definición para "<strong>${termino}</strong>"...</div>`;

        try {
            // 3. Llamamos a la función de la API
            const definicion = await buscarEnWikipedia(termino);

            // 4. Mostramos el resultado
            if (definicion) {
                resultadoDiv.innerHTML = `<div class="alert alert-success" role="alert">${definicion}</div>`;
            } else {
                resultadoDiv.innerHTML = `<div class="alert alert-danger" role="alert">Lo sentimos, no se encontró una definición para "<strong>${termino}</strong>".</div>`;
            }
        } catch (error) {
            resultadoDiv.innerHTML = `<div class="alert alert-danger" role="alert">Error al conectar con el servidor. Inténtalo de nuevo.</div>`;
            console.error(error);
        }
    }

    // 5. Conectamos el botón de "Buscar" a nuestra función
    boton.addEventListener("click", manejarBusqueda);

    // Opcional: Buscar con "Enter"
    input.addEventListener("keyup", (event) => {
        if (event.key === "Enter") {
            manejarBusqueda();
        }
    });
});


// --- Parte 2: La Función de la API de Wikipedia (VERSIÓN MEJORADA) ---
// Esta función ahora usa el motor de BÚSQUEDA en lugar de buscar un TÍTULO exacto.
async function buscarEnWikipedia(termino) {
    
    // --- CAMBIO PRINCIPAL AQUÍ ---
    // En lugar de 'titles=', usamos 'generator=search' y 'gsrsearch='
    // gsrlimit=1 : Solo queremos el resultado más relevante (el primero).
    const url = `https://es.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(termino)}&gsrlimit=1&prop=extracts&exintro=true&format=json&origin=*`;

    try {
        const respuesta = await fetch(url);
        const datos = await respuesta.json();

        // --- CAMBIO EN LA VALIDACIÓN ---
        // Si la BÚSQUEDA no produce resultados, el objeto 'datos.query.pages' no existirá.
        if (!datos.query || !datos.query.pages) {
            console.log(`No se encontró ningún resultado para la búsqueda: ${termino}`);
            return null; // No encontró nada
        }

        // El resto del código funciona igual, porque 'datos.query.pages'
        // contendrá la página que la búsqueda encontró.
        const paginas = datos.query.pages;
        const pageId = Object.keys(paginas)[0]; 

        const definicionHtml = paginas[pageId].extract;
        
        // Limpiamos el HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = definicionHtml;
        const definicionLimpia = (tempDiv.textContent || tempDiv.innerText || "").trim();
        
        if (definicionLimpia === "") {
            return null; 
        }

        return definicionLimpia;

    } catch (error) {
        console.error("Error al contactar la API de Wikipedia:", error);
        throw error; 
    }
}