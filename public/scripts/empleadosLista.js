(async function () {
    const rows = document.getElementById('rows');
    const message = document.getElementById('message');
    let puedeCambiarRol = false;
    try {
        const identidadResponse = await NTLApi.fetch('/?recurso=identidad');
        const identidad = await identidadResponse.json();
        puedeCambiarRol = !!identidad.usuario && ['Administrador', 'RRHH'].indexOf(identidad.usuario.rol) >= 0;
        const response = await NTLApi.fetch('/?recurso=empleados');
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'No se pudo cargar la lista de empleados.');
        const data = result.datos || [];
        rows.innerHTML = data.map(function (employee) {
            return '<tr><td>' + employee.Empleado_Nombre + ' ' + employee.Empleado_Apellido + '</td>'
                + '<td>' + employee.Acceso_Correo + '</td><td>' + employee.Empleado_Cedula + '</td>'
                + '<td>' + employee.Departamento_Nombre + '</td><td>' + employee.Empleado_Cargo + '</td>'
                + '<td><select class="selector-rol" data-id="' + employee.Empleado_ID + '"><option ' + (employee.Rol_Nombre === 'RRHH' ? 'selected' : '') + '>RRHH</option><option ' + (employee.Rol_Nombre === 'Contable' ? 'selected' : '') + '>Contable</option><option ' + (employee.Rol_Nombre === 'Solicitudes' ? 'selected' : '') + '>Solicitudes</option><option ' + (employee.Rol_Nombre === 'Gerente' ? 'selected' : '') + '>Gerente</option></select></td>'
                + '<td><span class="badge ' + (employee.Empleado_Estado === 'Activo' ? 'badge-ok' : 'badge-muted') + '">' + employee.Empleado_Estado + '</span></td>'
                + '<td>' + (puedeCambiarRol ? '<button type="button" class="btn-rol" data-id="' + employee.Empleado_ID + '">Guardar rol</button>' : 'Solo lectura') + '</td></tr>';
        }).join('') || '<tr><td colspan="8">No hay empleados activos registrados.</td></tr>';
        message.textContent = 'Información actualizada.';
    } catch (error) {
        rows.innerHTML = '<tr><td colspan="8">' + (error.message || 'No se pudo cargar la información.') + '</td></tr>';
        message.textContent = 'No fue posible cargar la lista.';
    }
    rows.addEventListener('click', async function (event) {
        var button = event.target.closest('.btn-rol');
        if (!button) return;
        var selector = rows.querySelector('.selector-rol[data-id="' + button.dataset.id + '"]');
        button.disabled = true;
        try {
            var response = await NTLApi.fetch('/?recurso=cambiar-rol-empleado', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ empleadoId: button.dataset.id, rol: selector.value }) });
            var result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.message || 'No se pudo cambiar el rol.');
            message.textContent = result.message;
            window.location.reload();
        } catch (error) { message.textContent = error.message; } finally { button.disabled = false; }
    });
    document.getElementById('logout').onclick = function () {
        NTLApi.fetch('/?recurso=cerrar-sesion', { method: 'POST' }).then(function () { location.href = 'iniciar-sesion.html'; });
    };
}());
