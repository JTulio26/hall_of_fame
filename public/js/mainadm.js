// ../public/js/mainadm.js
const iconoDt = document.getElementById('iconoDt');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');

// Función para mostrar el modal
function showModal(content) {
    modalContent.innerHTML = content;
    modal.style.display = 'flex';
}

// Cerrar modal al hacer clic fuera
modal.addEventListener('click', e => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

iconoDt.addEventListener('click', () => {
    const sesion = localStorage.getItem('dtSession'); // <-- usar localStorage
    if (sesion) {
        const usuario = JSON.parse(sesion).usuario;
        showModal(`
            <h3>Sesión iniciada</h3>
            <img src="../public/img/dt.png" alt="DT" style="width:80px; margin:10px auto;">
            <p><strong>Usuario:</strong> ${usuario}</p>
            <button class="close-btn" id="cerrarSesion">Cerrar sesión</button>
        `);

        document.getElementById('cerrarSesion').addEventListener('click', () => {
            localStorage.removeItem('dtSession'); // cerrar sesión
            modal.style.display = 'none';
            alert('Sesión cerrada correctamente');
            // Redirigir al login
            window.location.href = '../private/admin.html';
        });
    } else {
        showModal(`
            <p>⚠️ Primero inicia sesión</p>
            <button class="close-btn" id="cerrarModal">Cerrar</button>
        `);

        document.getElementById('cerrarModal').addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
});

