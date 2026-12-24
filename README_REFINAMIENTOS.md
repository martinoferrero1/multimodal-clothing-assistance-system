# Lookeate | Refinamientos web y móvil

[Volver al README](README.md) · [Estado y próximos pasos](ESTADO_PROYECTO.md)

Este documento cubre la tarea de diseño y experiencia de uso de la rama
`refinement/lookeate-web-mobile`, desde `b204956f` hasta `28885426`. El trabajo
partió de `main` (`03231b93`) e integró `origin/mobile-app` (`4470ed1b`).

**El cambio principal** es la conexión entre el guardarropa y Lookeate Assistant.
Ahora podés empezar un look a mano, pedir que lo complete la IA y ajustar la
propuesta sin volver a escribir los nombres de las prendas.

## Cómo probar el recorrido

1. Con una cuenta personal, entrá en **Crear tu estilo** y elegí una prenda. En la web podés seleccionarla desde el perchero. En móvil, tocá la foto en el guardarropa.
2. Tocá **Completar con IA**. Se abre el chat con un borrador que describe la selección. Agregá una ocasión, por ejemplo, «Para una cena al aire libre», y enviá el mensaje.
3. Abrí un outfit de la respuesta. Si la IA devolvió alternativas, usá **Cambiar prenda** en web o **Usar esta prenda** en móvil.
4. Elegí **Más formal** o **Más casual**. Verificá que el borrador incluya la alternativa elegida, respete el texto que ya tenías escrito y espere tu confirmación antes de enviarse.

## Qué cambió

| Área | Web | Móvil |
| --- | --- | --- |
| Inicio | Búsqueda directa, accesos al asistente y al creador, navegación adaptable y globo con arrastre e inercia. | Accesos más compactos y globo con una selección reducida de fotos. La animación se detiene al salir de la pantalla. |
| Guardarropa | Perchero animado para prendas superiores. Responde al puntero, al teclado y al toque. Se ajustaron el maniquí y los controles para pantallas chicas. | Fotos locales y acceso a «Completar con IA». Al cambiar de categoría o empezar de nuevo, se limpia la búsqueda anterior. |
| Lookeate Assistant | Sugerencias editables, recuperación del borrador y los adjuntos ante errores de envío, y recomendaciones visibles en conversaciones antiguas sin secciones de presentación. | Mensajes con menos elementos decorativos. La elección de una alternativa vuelve al chat en un borrador editable. |
| Noticias y Comunidad | Filtros por tema y seguimiento, búsqueda sin tildes, descripciones completas de publicaciones y enlaces a las fuentes. | Lectura de resúmenes en una vista que conserva la búsqueda al volver y acceso al artículo original. |

Se mantuvieron los fondos oscuros, los titulares con serif y el acento lavanda.
En ambas plataformas el globo se puede pausar y respeta la preferencia de
movimiento reducido. Es independiente del mapa de **Lookeate Around**.

## Alcance y límites

- Se reutilizaron la API y los modelos de IA existentes. El cambio de prenda usa las alternativas de la respuesta. Solo se hace otra consulta cuando enviás el borrador.
- El maniquí sigue siendo una representación visual. El look manual no se guarda en la cuenta. La conversación enviada sí queda en el historial.
- Las imágenes del globo son las del ejemplo suministrado. Para reemplazarlas, revisá los recursos de [web](src/frontend/public/globe/) y [móvil](mobile/assets/globe/) y las referencias en los componentes de [Next.js](src/frontend/components/home/photo-globe.tsx) y [Expo](mobile/src/ui/photo-globe.tsx).
- Los refinamientos no agregaron dependencias de ejecución. Se ajustó un tipo de TypeScript para que las pruebas de configuración web compilen sin alterar el comportamiento del servidor.

## Verificación realizada en la tarea

| Comprobación | Resultado |
| --- | --- |
| Web | 15 pruebas aprobadas, lint y compilación de producción correctos. |
| Móvil | 11 pruebas aprobadas, lint y comprobación de tipos correctos. |
| Interfaz móvil en Chromium | 20 pruebas aprobadas con la API simulada. |
| Expo | Exportación de paquetes para Android e iOS completada. |

Se revisaron también la web en escritorio y pantallas angostas, el uso del
perchero con teclado, el reintento de un envío fallido y la selección de
alternativas en el panel lateral y en el modal. Las pruebas de regresión
quedaron en [web](src/frontend/lib/styling.test.ts) y [móvil](mobile/tests/styling.spec.ts).

**Pendiente de validar** con proveedores de IA reales y teléfonos físicos.
La exportación de Expo no produjo un APK ni un IPA firmado.
Los [comandos de verificación](README.md#verificación) permiten repetir las pruebas.

## Historial de la tarea

| Commit | Cambio |
| --- | --- |
| `b204956f` | Integración del cliente Expo con la base web de `main`. |
| `1698a2c9` | Inicio, navegación, globo y descubrimiento de contenido en web. |
| `6a1b7462` | Corrección de tipos para la configuración web. |
| `092a568f` | Inicio, globo y lectura de contenido en móvil. |
| `992e746f` | Conexión del guardarropa y las alternativas con el chat móvil. |
| `a2c0d34e` | Filtros y estados sin resultados de Noticias y Comunidad en web. |
| `933b44b3` | Perchero, fotografías y distribución del creador de estilos web. |
| `28885426` | Integración del creador web con el chat, recuperación de borradores y pruebas. |
