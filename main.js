// main.js

async function cargarDatos() {
    try {
        const respuesta = await fetch('api.php');
        if (!respuesta.ok) throw new Error('Error en la red');
        
        const datos = await respuesta.json();
        
        console.log(datos); // Aquí ya tienes los datos de tu BD en un array de objetos JS
        
        // Ejemplo de manipulación:
        datos.forEach(usuario => {
            console.log(`Usuario: ${usuario.nombre}`);
        });
        
    } catch (error) {
        console.error('Hubo un problema:', error);
    }
}

cargarDatos();