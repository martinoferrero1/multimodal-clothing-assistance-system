# Lookeate

**Beta · Web, Android e iOS · Español e inglés**

Lookeate ayuda a las personas a decidir qué ponerse y a las tiendas a gestionar
sus prendas y publicaciones. Podés empezar con una foto, escribirle a
**Lookeate Assistant** o armar una combinación en el maniquí y pedirle al
asistente que la complete.

[Estado y próximos pasos](ESTADO_PROYECTO.md) · [Refinamientos web y móvil](README_REFINAMIENTOS.md) · [Guía de la app móvil](mobile/README.md)

## Qué se puede hacer

| Área | Funciones disponibles | Alcance actual |
| --- | --- | --- |
| Lookeate Assistant | Buscar por texto o imagen, pedir outfits, consultar información comercial y retomar conversaciones. | Cuando hay alternativas, podés cambiar una prenda y pedir una versión más formal o casual. |
| Crear tu estilo | Combinar prendas superiores, inferiores y calzado en un maniquí giratorio. | El guardarropa inicial tiene nueve prendas. El look es temporal y la vista es ilustrativa. |
| Explorar catálogos | Buscar por texto o foto, filtrar productos y marcar favoritos. | El explorador es un prototipo accesible en `/catalog` y en la app. Los favoritos son locales a cada navegador o dispositivo. |
| Noticias, Comunidad y Lookeate Around | Leer resúmenes con enlaces a las fuentes, seguir blogs, eventos y espacios de tiendas, y explorar estilos regionales. | Las noticias y los ejemplos regionales son selecciones editoriales. Las publicaciones de tiendas vienen de la API. |
| Tiendas | Registrar una tienda, completar la verificación, gestionar inventario, importar JSON y administrar publicaciones. | Una tienda activa tiene su propio espacio. Cargar inventario no publica automáticamente esos artículos en la búsqueda personal ni en las recomendaciones. |

**Crear una prenda** sigue pendiente. El creador de estilos permite combinar piezas existentes.

## Arranque local con Docker Compose

Desde la raíz del repositorio, necesitás Docker con Compose. Esta opción levanta
PostgreSQL 16, Redis 7, la API y la web. La [app móvil](#app-móvil) se inicia por separado.

### 1. Preparar la configuración

Si todavía no tenés `.env`, copiá [`.env.example`](.env.example) como `.env`
en la raíz. Conservá tu archivo si ya existe. No subas credenciales al repositorio.

| Configuración | Qué completar |
| --- | --- |
| Entorno | Usá `APP_ENV=local`. Compose configura sus propias conexiones a PostgreSQL y Redis. |
| Sesiones | Definí un valor aleatorio privado para `SESSION_CSRF_SECRET`, que Compose exige para arrancar. [AGENTS.md](AGENTS.md) también pide definir `AUTH_TOKEN_SECRET` por separado. Esta última variable no reemplaza a `SESSION_CSRF_SECRET`. |
| IA con Google | Completá `GOOGLE_API_KEY`, `GOOGLE_LLM_MODEL`, `GOOGLE_EMBEDDING_MODEL` y `GOOGLE_IMAGE_ANALYSIS_MODEL` con modelos disponibles para tu cuenta. |
| Chat con Groq, opcional | Configurá `GROQ_API_KEY` y `GROQ_LLM_MODEL`. Elegí `groq` en `LLM_SUPERVISOR_PROVIDER` o `LLM_SUB_AGENTS_PROVIDER` según corresponda. Mantené `EMBEDDINGS_PROVIDER=google` e `IMAGE_ANALYSIS_PROVIDER=google`. |

En desarrollo, la verificación de correo de las tiendas está simulada. Las
opciones de envío y aprobación están documentadas en [`.env.example`](.env.example).

### 2. Inicializar una base vacía

Ejecutá esta secuencia una vez por base nueva. Alembic administra las tablas de
la aplicación y LangGraph prepara por separado el almacenamiento del estado
de las conversaciones.

```bash
docker compose config --quiet
docker compose up -d db
docker compose run --rm --build api python -m alembic upgrade head
docker compose run --rm api python -m scripts.setup_langgraph_checkpointer
docker compose up --build
```

Para volver a iniciar una instalación que ya está al día, alcanza con
`docker compose up --build`. En el primer arranque, la API carga
[`data/clothes.csv`](data/clothes.csv) si la tabla de productos está vacía.

> **Si ya hay datos**, hacé una copia de seguridad antes de migrar. Para una base
> con Alembic, revisá las [revisiones](alembic/versions/) y aplicá las pendientes
> antes de iniciar la API. Si la base es anterior a Alembic, evaluá el
> [script de adopción](scripts/adopt_legacy_database.py) sobre una copia.
> El script verifica la equivalencia del esquema antes de registrar la revisión.
> Si detecta diferencias, resolvelas antes de continuar.

### 3. Comprobar el arranque

- Abrí [Lookeate](http://localhost:3000) y registrá una cuenta personal para probar el asistente. Las tiendas tienen un [registro propio](http://localhost:3000/store/register).
- Consultá [`/live`](http://localhost:8000/live) para comprobar el proceso y [`/ready`](http://localhost:8000/ready) para verificar la conexión con la base. Revisá que el cuerpo devuelva `status` igual a `ok`.
- La [documentación interactiva de FastAPI](http://localhost:8000/docs) muestra los contratos de cada ruta. Para comprobar la IA, enviá una consulta real desde el chat.

## Alternativa sin Docker

Usá Python 3.11 y Node.js 24 con npm, las versiones de referencia de la
[integración continua](.github/workflows/ci.yml). Prepará el `.env` de la raíz
como se indicó arriba. El siguiente ejemplo usa una base SQLite nueva para desarrollo.

### API

Desde la raíz, creá un entorno virtual con `python -m venv .venv`. Si ya tenés
uno, activalo directamente. **Alembic lee `DATABASE_URL` del entorno del proceso**.
Usá la misma URL para la migración y la API, aunque también figure en `.env`.

En PowerShell, ejecutá lo siguiente.

```powershell
.\.venv\Scripts\Activate.ps1
$env:APP_ENV = "local"
$env:PYTHONPATH = "src"
$env:DATABASE_URL = "sqlite:///catalog.db"
```

En Bash para Linux o macOS, usá estas líneas.

```bash
source .venv/bin/activate
export APP_ENV=local PYTHONPATH=src DATABASE_URL=sqlite:///catalog.db
```

Después, en la misma terminal, instalá las dependencias, inicializá los dos
esquemas y arrancá la API.

```bash
python -m pip install -r requirements.txt
python -m alembic upgrade head
python -m scripts.setup_langgraph_checkpointer
python -m uvicorn api.app:app --host 127.0.0.1 --port 8000
```

Si `LANGGRAPH_CHECKPOINT_DATABASE_URL` queda vacío con SQLite, LangGraph usa
`data/langgraph_checkpoints.sqlite`. Para los siguientes arranques con los esquemas
al día, solo necesitás activar el entorno, configurar las variables y ejecutar Uvicorn.

### Web

En otra terminal, desde la raíz del repositorio, ejecutá lo siguiente.

```bash
cd src/frontend
npm ci
npm run dev
```

Next.js sirve la web en [localhost:3000](http://localhost:3000). Su
[proxy](src/frontend/app/api/proxy/%5B...path%5D/route.ts) reenvía
`/api/proxy/...` a `API_BASE_URL`, que por defecto apunta a `http://127.0.0.1:8000`.

## App móvil

La app usa React Native y Expo SDK 57. Se conecta directamente a FastAPI y puede
funcionar con la web apagada. Para probar en un teléfono, conectá ambos equipos
a la misma red local. Si ejecutás Uvicorn sin Docker, reemplazá `--host 127.0.0.1`
por `--host 0.0.0.0` en una red de confianza.

1. Copiá [`mobile/.env.example`](mobile/.env.example) a `mobile/.env` si todavía no existe.
2. En `EXPO_PUBLIC_API_URL` usá `http://IP-LAN-DE-TU-PC:8000` para un teléfono, `http://10.0.2.2:8000` para el emulador Android o `http://localhost:8000` para el simulador iOS.
3. Hacé coincidir `EXPO_PUBLIC_APP_ORIGIN` con una entrada de `ALLOWED_ORIGINS` y `EXPO_PUBLIC_SESSION_COOKIE_NAME` con `SESSION_COOKIE_NAME`. Las variables `EXPO_PUBLIC_*` son públicas.
4. Desde la raíz, ejecutá estos comandos y abrí el QR en una versión de Expo Go compatible.

```bash
cd mobile
npm ci
npm start
```

En Windows podés usar `npm.cmd` y `npx.cmd`. La [guía móvil](mobile/README.md)
incluye emuladores, almacenamiento de sesión y distribución.

## Cómo funciona el sistema

```text
Navegador → Next.js → proxy ─┐
                             ├→ FastAPI → SQLAlchemy → PostgreSQL o SQLite local
Android / iOS → Expo ────────┘       │
                                     └→ LangGraph → búsqueda, outfits y consultas comerciales
```

- **Clientes.** [Web](src/frontend/) usa Next.js 16, React 19, TypeScript y Tailwind CSS 4. [Móvil](mobile/) tiene navegación, componentes y dependencias propios. Ambos consumen la [misma API](src/api/routes/).
- **Sesiones.** FastAPI administra sesiones revocables y valida el origen y el token CSRF en las operaciones autenticadas que modifican datos. La web usa una cookie `HttpOnly` y la app nativa usa SecureStore. Las preferencias visuales se guardan localmente.
- **Conversaciones.** El [grafo supervisor](src/agents/main_supervisor_agent/graph.py) interpreta cada mensaje, decide si requiere aclaraciones y coordina búsqueda, armado de outfits y consultas comerciales. Los [prompts](src/prompts/) están separados por responsabilidad.
- **Búsqueda.** El [motor de búsqueda](src/infra/db/product_search.py) combina similitud semántica con atributos como categoría, color, uso y precio. `PRODUCT_SEARCH_PRIORITY_FIELDS` define prioridades por defecto. Para imágenes, `characteristics` usa los atributos extraídos y `visual_similarity` agrega la comparación visual con las fotos del catálogo.
- **Respuestas.** El [contrato de recomendaciones](src/schemas/outfit_maker/recommendation_response.py) separa el mensaje, las secciones, los productos y los outfits. El historial conserva las respuestas y el estado de LangGraph se mantiene por conversación.
- **Información comercial.** El [servicio de consultas](src/services/business_qa/) recupera fragmentos de [documentos Markdown](data/business_knowledge/) mediante un índice FAISS en `data/business_knowledge_index/`. Los datos de ejemplo no acreditan stock ni precios reales.

### Dónde hacer cambios

| Funcionalidad | Web | Móvil | Backend |
| --- | --- | --- | --- |
| Conversaciones y recomendaciones | [Chat](src/frontend/components/chat/) | [Chat](mobile/src/screens/chat.tsx) y [outfits](mobile/src/screens/products.tsx) | [Rutas](src/api/routes/conversations.py) y [recomendaciones](src/services/outfit_recommendation_service.py) |
| Creador de estilos | [Maniquí y perchero](src/frontend/components/style/) | [Maniquí y guardarropa](mobile/src/screens/style.tsx) | La combinación vive en el cliente hasta enviar el mensaje. |
| Catálogo | [Explorador](src/frontend/components/catalog/) | [Productos](mobile/src/screens/products.tsx) | [Búsqueda y filtros](src/api/routes/catalog.py) |
| Comunidad y noticias | [Comunidad](src/frontend/components/community/) y [noticias](src/frontend/components/news/) | [Lectura y suscripciones](mobile/src/screens/community.tsx) | [Publicaciones](src/api/routes/community.py). Las noticias están en cada cliente. |
| Tiendas | [Administración](src/frontend/components/store/) | [Administración](mobile/src/screens/store.tsx) | [Registro](src/api/routes/stores.py) e [inventario](src/api/routes/store_inventory.py) |

## Verificación

Ejecutá cada grupo desde la carpeta indicada, con las dependencias instaladas.
Para Python, mantené el entorno virtual activo, usá una terminal separada de la
API y ejecutá `python -m pip install pytest`. Evitá apuntar las pruebas a una
base con datos de uso real.

| Componente | Carpeta | Comandos |
| --- | --- | --- |
| API y servicios en Bash | Raíz | `APP_ENV=test PYTHONPATH=src python -m pytest tests/` |
| API y servicios en PowerShell | Raíz | `$env:APP_ENV="test"`, `$env:PYTHONPATH="src"` y `python -m pytest tests/` en líneas separadas |
| Web | `src/frontend` | `npm run lint`, `npm test`, `npm run build` |
| Móvil | `mobile` | `npm run typecheck`, `npm run lint`, `npm test` |
| Interfaz móvil en Chromium | `mobile` | `npx playwright install chromium` y `npm run test:ui -- --workers=1` |
| Paquetes JavaScript para Android e iOS | `mobile` | `npm run export:native` |

Las pruebas de interfaz móvil usan respuestas simuladas de la API. La exportación
genera paquetes para ambas plataformas. Para distribuir la app todavía hacen falta
[pruebas en dispositivos](mobile/VALIDATION.md) y compilaciones firmadas.

El [flujo de CI](.github/workflows/ci.yml) ejecuta [`scripts/verify_ci.sh`](scripts/verify_ci.sh)
en solicitudes de integración y cambios enviados a `main`. Las pruebas móviles se
ejecutan por separado.

## Antes de desplegar

El Compose local es para desarrollo. Para staging y producción, revisá
[el contrato de configuración](.env.example), [el Compose de despliegue](docker-compose.deployed.yml)
y los pendientes de [operación de la beta](openspec/changes/establish-beta-operability/tasks.md)
y [seguridad web](openspec/changes/harden-web-security-boundaries/tasks.md).

Verificá también que la imagen web final incluya `public/`. El
[Dockerfile de producción](src/frontend/Dockerfile) copia el servidor standalone y
`.next/static`, pero omite los recursos de `public/` que usan el globo y el guardarropa.

## Licencia

MIT
