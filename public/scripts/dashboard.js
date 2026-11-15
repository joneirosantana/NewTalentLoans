(() => {
    const money = n => Number(n || 0).toLocaleString('es-DO', { style: 'currency', currency: 'DOP' });
    const fill = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
    async function load() {
        const responses = await Promise.all([NTLApi.fetch('/?recurso=dashboard'), NTLApi.fetch('/?recurso=mis-prestamos'), NTLApi.fetch('/?recurso=mis-cuotas')]);
        const [dashboard, loans, installments] = await Promise.all(responses.map(response => response.json()));
        const summary = dashboard.datos || {};
        fill('deuda', money(summary.deuda)); fill('mora', money(summary.mora)); fill('interes', money(summary.interes)); fill('solicitudes', summary.solicitudes || 0);
        const debt = Number(summary.deuda || 0); const late = Number(summary.mora || 0); const percentage = debt ? late / debt * 100 : 0;
        document.getElementById('chart').style.background = `conic-gradient(#c0392b 0 ${percentage}%,#00963f ${percentage}% 100%)`;
        document.getElementById('chartLabel').textContent = debt ? money(debt) : 'Sin deuda';
        document.getElementById('loans').innerHTML = (loans.datos || []).map(item => `<tr><td>#${item.Prestamo_ID}</td><td>${money(item.Prestamo_Saldo)}</td><td>${item.estado}</td><td>${money(item.mora)}</td></tr>`).join('') || '<tr><td colspan="4">No tienes préstamos actuales.</td></tr>';
        document.getElementById('installments').innerHTML = (installments.datos || []).slice(0, 8).map(item => `<tr><td>${item.Cuota_FechaVencimiento}</td><td>${money(item.Cuota_Monto)}</td><td>${money(item.Cuota_Saldo)}</td><td>${item.Cuota_Estado}</td></tr>`).join('') || '<tr><td colspan="4">No tienes cuotas registradas.</td></tr>';
    }
    load().catch(error => { fill('deuda', 'No disponible'); document.getElementById('loans').innerHTML = `<tr><td colspan="4">${error.message || 'No se pudo cargar la información.'}</td></tr>`; });
    document.getElementById('logout').onclick = () => NTLApi.fetch('/?recurso=cerrar-sesion', { method: 'POST' }).then(() => location.href = 'iniciar-sesion.html');
})();
