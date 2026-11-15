(() => {
    const money = n => Number(n || 0).toLocaleString('es-DO', { style: 'currency', currency: 'DOP' });
    const add = (id, value) => document.getElementById(id).textContent = value;
    const message = document.getElementById('message');
    const rows = document.getElementById('rows');
    async function requestJson(url, options) {
        const response = await NTLApi.fetch(url, options);
        let data = {};
        try { data = await response.json(); } catch (_) {}
        if (!response.ok || data.success === false) throw new Error(data.message || `No se pudo cargar ${url}.`);
        return data;
    }
    async function load() {
        const who = await requestJson('/?recurso=identidad');
        const u = who.usuario || {};
        add('role', u.rol || 'Empleado');
        add('cargo', u.cargo || '');
        add('title', u.rol === 'RRHH' ? 'Recursos Humanos' : u.rol === 'Contable' ? 'Contabilidad' : u.rol === 'Solicitudes' ? 'Revisión de solicitudes' : u.rol === 'Gerente' ? 'Gerencia y control' : 'Panel interno');
        const d = await requestJson('/?recurso=dashboard'), s = d.datos || {};
        const value = (lower, upper) => s[lower] ?? s[upper] ?? 0;
        add('activos', value('prestamosActivos', 'PrestamosActivos'));
        add('pendientes', value('solicitudesPendientes', 'SolicitudesPendientes'));
        add('deuda', money(value('deuda', 'Deuda')));
        add('mora', money(value('mora', 'Mora')));
        const links = { Administrador: [['Empresas','empresas.html'],['Empleados','empleados-lista.html'],['Clientes','clientes.html'],['Solicitudes','gestion-creditos.html?recurso=solicitudes'],['Préstamos','prestamos.html'],['Pagos','pagos.html'],['Reportes','reportes.html']], RRHH: [['Personal','empleados-lista.html'],['Pendientes','empleados-pendientes.html'],['Clientes','clientes.html'],['Solicitudes','gestion-creditos.html?recurso=solicitudes']], Contable: [['Pagos','pagos.html'],['Préstamos','prestamos.html'],['Reportes','reportes.html']], Solicitudes: [['Solicitudes','gestion-creditos.html?recurso=solicitudes'],['Préstamos','prestamos.html']], Gerente: [['Dashboard','empleados.html'],['Empleados','empleados-lista.html'],['Reportes','reportes.html'],['Personal','clientes.html']] }[u.rol] || [];
        document.getElementById('menu').innerHTML = links.map(x => `<a href="${x[1]}">${x[0]}</a>`).join('');
        document.getElementById('actions').innerHTML = links.map(x => `<a class="panel" href="${x[1]}">${x[0]}</a>`).join('');
        try {
            const c = await requestJson('/?recurso=clientes');
            rows.innerHTML = (c.datos || []).map(x => x.privacidad === 'agregada' ? `<tr><td>${x.Empresa_Nombre || ''}</td><td>Información agregada</td><td>${money(x.sueldo_total)}</td><td>${x.clientes || 0} clientes</td></tr>` : `<tr><td>${x.Cliente_Nombre || ''} ${x.Cliente_Apellido || ''}</td><td>${x.Cliente_Cedula || ''}</td><td>${money(x.Cliente_Sueldo)}</td><td>${x.Acceso_Activo ? 'Activo' : 'Inactivo'}</td></tr>`).join('') || '<tr><td colspan="4">No hay registros disponibles.</td></tr>';
        } catch (error) {
            rows.innerHTML = '<tr><td colspan="4">No hay información de clientes disponible para este rol.</td></tr>';
        }
        message.textContent = 'Información actualizada.';
    }
    load().catch(error => {
        message.textContent = error.message || 'No se pudo cargar el panel.';
        rows.innerHTML = `<tr><td colspan="4">${message.textContent}</td></tr>`;
    });
    document.getElementById('logout').onclick = () => NTLApi.fetch('/?recurso=cerrar-sesion', { method: 'POST' }).then(() => location.href = 'iniciar-sesion.html');
})();
