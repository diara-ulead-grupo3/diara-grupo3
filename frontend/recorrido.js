
'use strict';

(function () {
    const el = id => document.getElementById(id);

    const estados = {
        con_actividad: 'Con actividad',
        con_actividad_baja_calidad: 'Con actividad (fotos de baja calidad)',
        sin_actividad_visible: 'No se observ\u00f3 trabajo en las im\u00e1genes',
        no_se_puede_saber: 'No hay evidencia suficiente',
        sin_datos: 'Sin datos (sin fotos)'
    };

    let dias = [];
    let indice = 0;
    let temporizador;
    let revision = 0;

    function fechaTexto(fecha) {
        return new Intl.DateTimeFormat('es-CR', {
            dateStyle: 'long'
        }).format(new Date(fecha + 'T12:00:00'));
    }

    function minutos(hora) {
        const [h, m] = String(hora || '').split(':').map(Number);
        return Number.isFinite(h) && Number.isFinite(m)
            ? h * 60 + m : Infinity;
    }

    function seleccionarFoto(dia) {
        const fotos = Array.isArray(dia.fotografias)
            ? dia.fotografias : [];

        return fotos
            .filter(f => /^https:\/\//i.test(f.url || ''))
            .sort((a, b) =>
                Number(Boolean(b.usable)) - Number(Boolean(a.usable)) ||
                Math.abs(minutos(a.hora) - 720) -
                Math.abs(minutos(b.hora) - 720)
            )[0];
    }

    function mensaje(texto) {
        const p = document.createElement('p');
        p.textContent = texto;
        el('recorrido-visor').replaceChildren(p);
    }

    function mostrarFoto(dia, version) {
        if (version !== revision) return;

        const foto = seleccionarFoto(dia);

        if (!foto) {
            mensaje('No hay fotograf\u00edas disponibles para mostrar en esta fecha.');
            el('recorrido-fuente').textContent = '';
            return;
        }

        const img = document.createElement('img');
        const hora = String(foto.hora || '').slice(0, 5);

        img.alt = 'Fotograf\u00eda de la obra del ' +
            fechaTexto(dia.fecha) + ', ' + hora;

        if (foto.invertida) {
            img.classList.add('invertida');
        }

        img.onload = () => {
            if (version !== revision) return;

            el('recorrido-visor').replaceChildren(img);
            el('recorrido-fuente').textContent =
                fechaTexto(dia.fecha) +
                (hora ? ' | ' + hora : '') +
                ' | Fuente: dIAra (CGR)' +
                (foto.usable ? '' : ' | Calidad limitada');
        };

        img.onerror = () => {
            if (version !== revision) return;

            mensaje('No se pudo cargar la fotograf\u00eda.');

            const boton = document.createElement('button');
            boton.type = 'button';
            boton.className = 'quiet';
            boton.textContent = 'Volver a intentar';
            boton.onclick = () => mostrarFoto(dia, version);
            el('recorrido-visor').append(boton);
        };

        mensaje('Cargando fotograf\u00eda...');
        img.referrerPolicy = 'no-referrer';
        img.src = foto.url;
    }

    function mostrarDia(valor) {
        if (!dias.length) return;

        indice = Math.max(0, Math.min(dias.length - 1, valor));
        const dia = dias[indice];
        const slider = el('recorrido-slider');

        slider.value = String(indice);
        slider.setAttribute('aria-valuetext', fechaTexto(dia.fecha));

        el('recorrido-fecha').textContent = fechaTexto(dia.fecha);

        el('recorrido-estado').textContent =
            estados[dia.estado_dia] || 'Sin clasificaci\u00f3n';

        el('recorrido-resumen').textContent =
            dia.resumen_dia || 'No hay un resumen disponible.';

        el('recorrido-calidad').textContent =
            dia.estado_dia === 'no_se_puede_saber'
                ? 'La evidencia no permite determinar si hubo actividad.'
                : dia.estado_dia === 'sin_datos'
                ? 'La ausencia de fotograf\u00edas no implica inactividad.'
                : 'Fotos capturadas: ' + (dia.n_fotos ?? 'No disponible') +
                  ' | Fotos aptas: ' + (dia.n_fotos_usables ?? 'No disponible');

        el('recorrido-anterior').disabled = indice === 0;
        el('recorrido-siguiente').disabled = indice === dias.length - 1;
        el('recorrido-galeria').disabled = !(Number(dia.n_fotos) > 0 || (dia.fotografias || []).length > 0);

        clearTimeout(temporizador);
        const version = ++revision;

        el('recorrido-fuente').textContent = '';
        mensaje('Consultando fotograf\u00eda...');

        temporizador = setTimeout(
            () => mostrarFoto(dia, version), 180
        );
    }

    function inicializar(datos) {
        dias = [...new Map(
            (datos.registros || [])
                .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d.fecha || ''))
                .map(d => [d.fecha, d])
        ).values()].sort((a, b) => a.fecha.localeCompare(b.fecha));

        if (!dias.length) {
            mensaje('No hay registros disponibles.');
            return;
        }

        const slider = el('recorrido-slider');

        slider.max = String(dias.length - 1);
        slider.disabled = dias.length < 2;

        el('recorrido-inicio').textContent = fechaTexto(dias[0].fecha);
        el('recorrido-fin').textContent =
            fechaTexto(dias[dias.length - 1].fecha);

        mostrarDia(dias.length - 1);
    }

    el('recorrido-slider').addEventListener('input', e =>
        mostrarDia(Number(e.target.value))
    );

    el('recorrido-anterior').onclick = () => mostrarDia(indice - 1);
    el('recorrido-siguiente').onclick = () => mostrarDia(indice + 1);

    el('recorrido-galeria').onclick = () => {
        const dia = dias[indice];
        if (!dia) return;

        const registros = [...(window.datosDiara?.registros || [])]
            .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));

        const posicion = registros.findIndex(r => r.fecha === dia.fecha);
        const selector = el('fecha-selector');

        if (posicion >= 0 && selector) {
            selector.value = String(posicion);
            selector.dispatchEvent(new Event('change', { bubbles: true }));
        }

        location.hash = 'galeria';
    };

    document.addEventListener('datosDiaraListos', e =>
        inicializar(e.detail)
    );

    if (window.datosDiara) {
        inicializar(window.datosDiara);
    }
})();
