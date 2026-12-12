# Lookeate | Estado y próximos pasos

**12 de diciembre de 2026 · Beta**

La rama local `refinement/lookeate-web-mobile` reúne `main` y `origin/mobile-app`. Los refinamientos hasta `28885426` están pendientes de integración en `main`.

**Prioridad inmediata.** Validar con la API y la IA reales que una persona pueda armar un look, cambiar una prenda y pedir una variante que respete su elección.

## Qué funciona hoy

| Área | Estado |
| --- | --- |
| Lookeate Assistant | Acepta texto e imágenes, recomienda prendas y outfits y conserva el historial. Permite elegir alternativas y preparar un pedido más formal o casual. |
| Crear tu estilo | Incluye maniquí giratorio, prendas por categoría y perchero animado en la web. «Completar con IA» abre un borrador editable. Los looks manuales son temporales. |
| Inicio y contenido | El globo usa fotos de ejemplo. Noticias y Comunidad permiten buscar y filtrar contenido, leer resúmenes y seguir publicaciones de tiendas. |
| Tiendas | Permite administrar inventario, importar productos y publicar en Comunidad. La carga de inventario todavía no alimenta automáticamente las recomendaciones. |

Explorar catálogos sigue como prototipo. El creador de prendas está pendiente.

## Cómo continuar, en orden

1. **Probar los dos perfiles.** En web y [teléfonos Android e iOS](mobile/VALIDATION.md), probar el recorrido de estilo con una foto y reabrir el chat. Con una tienda, importar y editar un producto, publicar en Comunidad y seguir la publicación desde una cuenta personal.
2. **Integrar la rama.** Corregir los fallos encontrados, ejecutar la suite del backend y repetir las pruebas de ambos clientes antes de integrar en `main`.
3. **Preparar la beta.** Completar las verificaciones pendientes de [operación](openspec/changes/establish-beta-operability/tasks.md) y [seguridad web](openspec/changes/harden-web-security-boundaries/tasks.md) en el entorno de pruebas. Para distribuir la app móvil faltan las compilaciones firmadas.
4. **Siguiente mejora de producto.** Priorizar guardar y reabrir looks por cuenta. Después, definir qué productos de las tiendas se publican en el catálogo y cómo llegan a Lookeate Assistant.

## Última verificación

Pasaron 46 pruebas en la rama integrada (15 web, 11 móviles y 20 de interfaz móvil en navegador). También pasaron la compilación web y la exportación para Android e iOS. Las pruebas de interfaz usaron respuestas simuladas de la API.
