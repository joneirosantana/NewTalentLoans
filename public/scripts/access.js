function marcarSeccionActual() {
    var ruta = window.location.pathname.split('/').pop() || 'index.html';
    var recurso = new URLSearchParams(window.location.search).get('recurso');
    document.querySelectorAll('.sidebar a, .sidebar-nav a').forEach(function (enlace) {
        var href = enlace.getAttribute('href') || '';
        var url;
        try { url = new URL(href, window.location.href); } catch (error) { return; }
        var coincide = url.pathname.split('/').pop() === ruta;
        if (ruta === 'gestion-creditos.html' && recurso) {
            coincide = coincide && url.searchParams.get('recurso') === recurso;
        }
        enlace.classList.toggle('active', coincide);
        if (enlace.parentElement && enlace.parentElement.tagName === 'LI') {
            enlace.parentElement.classList.toggle('active', coincide);
        }
    });
}

document.addEventListener('DOMContentLoaded', async function () {
    marcarSeccionActual();
        var requested = document.body.dataset.access || 'user';

    try {
        var response = await NTLApi.fetch('/?recurso=identidad', { credentials: 'include' });
        var result = await response.json();

        if (!response.ok || !result.success) {
            window.location.replace('iniciar-sesion.html');
            return;
        }

        var role = result.usuario.rol || '';
        var allowed = requested === 'user'
            ? role === 'Cliente'
            : requested === 'staff'
                ? role !== 'Cliente'
                : requested === role.toLowerCase();
        if (!allowed) window.location.replace(role === 'Cliente' ? 'dashboard.html' : 'empleados.html');
    } catch (error) {
        window.location.replace('iniciar-sesion.html');
    }
});
