
'use strict';

(function () {

    const contenedor =
        document.getElementById('momentos-lista');

    if (!contenedor) return;

    const momentos = [
        {
            fecha: '2025-09-11',
            titulo: 'Primer registro',
            nota: 'Inicio del periodo documentado. La evidencia disponible no permite determinar si hubo actividad.'
        },
        {
            fecha: '2025-11-06',
            titulo: 'Problemas de visibilidad',
            nota: 'El registro diario informa fotograf\u00edas borrosas y sobreexpuestas que limitan el an\u00e1lisis.'
        },
        {
            fecha: '2026-02-11',
            titulo: 'Actividad observada',
            nota: 'El registro del d\u00eda informa presencia de personas, gr\u00faa torre y retroexcavadora.'
        },
        {
            fecha: '2026-03-31',
            titulo: 'Actividad constructiva',
            nota: 'Durante esta jornada se registraron personas y diferentes tipos de maquinaria, incluidos andamios.'
        },
        {
            fecha: '2026-04-18',
            titulo: 'Cambio de orientaci\u00f3n',
            nota: 'Las fotograf\u00edas marcadas como invertidas se giran 180 grados para facilitar su interpretaci\u00f3n.'
        },
        {
            fecha: '2026-07-02',
            titulo: '\u00daltimo registro del periodo',
            nota: 'En el corte de datos revisado, esta es la \u00faltima fecha registrada por la c\u00e1mara.'
        }
    ];

    const estados = {
        con_actividad: 'Con actividad',
        con_actividad_baja_calidad: 'Actividad con evidencia limitada',
        sin_actividad_visible: 'Sin actividad visible',
        no_se_puede_saber: 'No se puede saber',
        sin_datos: 'Sin fotograf\u00edas'
    };

    function crear(tag, clase, texto) {
        const elemento = document.createElement(tag);

        if (clase) elemento.className = clase;
        if (texto !== undefined) elemento.textContent = texto;

        return elemento;
    }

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

    function seleccionarFoto(registro) {
        return (registro.fotografias || [])
            .filter(f => /^https:\/\//i.test(f.url || ''))
            .sort((a, b) =>
                Number(Boolean(b.usable)) -
                Number(Boolean(a.usable)) ||
                Math.abs(minutos(a.hora) - 720) -
                Math.abs(minutos(b.hora) - 720)
            )[0];
    }

    function abrirRecorrido(fecha, registros) {

        const slider =
            document.getElementById('recorrido-slider');

        const seccion =
            document.querySelector('.recorrido');

        const indice =
            registros.findIndex(r => r.fecha === fecha);

        if (!slider || !seccion || indice < 0) return;

        slider.value = String(indice);

        slider.dispatchEvent(
            new Event('input', { bubbles: true })
        );

        const reducirMovimiento =
            window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches;

        slider.focus({ preventScroll: true });

        seccion.scrollIntoView({
            behavior: reducirMovimiento ? 'auto' : 'smooth',
            block: 'start'
        });
    }

    function renderizar(datos) {

        const registros = [...new Map(
            (datos.registros || [])
                .filter(r => /^\d{4}-\d{2}-\d{2}$/.test(r.fecha || ''))
                .map(r => [r.fecha, r])
        ).values()].sort((a, b) =>
            a.fecha.localeCompare(b.fecha)
        );

        contenedor.replaceChildren();

        momentos.forEach(momento => {

            const registro = registros.find(
                r => r.fecha === momento.fecha
            );

            const tarjeta = crear('article', 'momento-card');
            const figura = crear('figure', 'momento-figure');
            const visor = crear('div', 'momento-imagen');
            const pie = crear('figcaption');

            const foto = registro
                ? seleccionarFoto(registro) : null;

            if (foto) {

                const img = crear('img');

                img.loading = 'lazy';
                img.decoding = 'async';

                img.alt = 'Registro de la c\u00e1mara del ' +
                    fechaTexto(momento.fecha);

                if (foto.invertida) {
                    img.classList.add('invertida');
                }

                img.addEventListener('error', () => {
                    visor.replaceChildren(
                        crear('p', '', 'Fotograf\u00eda no disponible temporalmente.')
                    );
                });

                img.referrerPolicy = 'no-referrer';
                img.src = foto.url;

                visor.append(img);

                pie.textContent =
                    String(foto.hora || '').slice(0, 5) +
                    ' | dIAra (CGR)' +
                    (foto.usable ? '' : ' | Calidad limitada');

                if (!foto.usable) {
                    const aviso = crear(
                        'strong',
                        'momento-alerta',
                        'Calidad limitada: ' +
                        (foto.motivo_texto || 'Captura no apta para analisis')
                    );

                    pie.append(document.createElement('br'), aviso);

                    if (/sobreexpuesta/i.test(foto.motivo_texto || '')) {
                        pie.append(
                            crear(
                                'p',
                                'momento-aclaracion',
                                'La imagen blanca corresponde a la captura original de la c\u00e1mara.'
                            )
                        );
                    }
                }

            } else {

                visor.append(
                    crear('p', '', 'No hay fotograf\u00eda disponible.')
                );
            }

            figura.append(visor, pie);

            const cuerpo = crear('div', 'momento-contenido');

            const fecha = crear(
                'time',
                'momento-fecha',
                fechaTexto(momento.fecha)
            );

            fecha.dateTime = momento.fecha;

            cuerpo.append(
                fecha,
                crear('h3', '', momento.titulo),
                crear(
                    'p',
                    '',
                    registro ? momento.nota :
                        'No se encontr\u00f3 el registro de esta fecha.'
                )
            );

            if (registro) {

                cuerpo.append(
                    crear(
                        'p',
                        'momento-evidencia',
                        'Estado del d\u00eda: ' +
                        (estados[registro.estado_dia] ||
                         'Sin clasificaci\u00f3n') +
                        '. Fotos aptas: ' +
                        (registro.n_fotos_usables ?? 'No disponible') +
                        ' de ' +
                        (registro.n_fotos ?? 'No disponible') +
                        '.'
                    )
                );
            }

            const boton = crear(
                'button',
                'momento-boton',
                'Explorar esta fecha'
            );

            boton.type = 'button';
            boton.disabled = !registro;

            boton.setAttribute(
                'aria-label',
                'Explorar el registro del ' +
                fechaTexto(momento.fecha)
            );

            boton.onclick = () =>
                abrirRecorrido(momento.fecha, registros);

            cuerpo.append(boton);
            tarjeta.append(figura, cuerpo);
            contenedor.append(tarjeta);
        });
    }

    document.addEventListener(
        'datosDiaraListos',
        e => renderizar(e.detail)
    );

    if (window.datosDiara) {
        renderizar(window.datosDiara);
    }

})();
