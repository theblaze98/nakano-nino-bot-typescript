# Nino Nakano Bot

Bot de Discord con slash commands y prefix commands (Discord.js v14 + TypeScript).

## Requisitos

- Node.js 20.12 o superior
- Un bot creado en el [Discord Developer Portal](https://discord.com/developers/applications)
  con los intents **Message Content**, **Server Members** y **Presence** activados.

## Configuración local

1. Copia el archivo de ejemplo y coloca tu token:

   ```bash
   cp .env.example .env
   ```

2. Edita `.env`:

   ```env
   TOKEN=tu_token_aqui
   PREFIX=+
   ```

3. Instala dependencias y arranca en modo desarrollo:

   ```bash
   npm install
   npm run dev
   ```

El archivo `.env` se carga automáticamente (también en `npm start`), pero las
variables definidas en el entorno del hosting tienen prioridad.

## Build y producción

```bash
npm run build
npm start
```

En el hosting (Railway, Render, VPS, etc.) configura `TOKEN` en las variables de
entorno del panel. **No subas un archivo `.env` al repositorio.**

## Variables de entorno

| Variable           | Obligatoria | Descripción                                        |
| ------------------ | :---------: | -------------------------------------------------- |
| `TOKEN`            |     Sí      | Token del bot (Developer Portal → Bot → Reset Token) |
| `PREFIX`           |     No      | Prefijo de comandos (por defecto `+`)               |
| `GUILD_ID`         |     No      | Servidor donde se asigna el rol por estado           |
| `ROLE_ID`          |     No      | Rol que se asigna al detectar la palabra clave       |
| `PRESENCE_KEYWORD` |     No      | Texto buscado en el estado personalizado             |

No necesitas `BOT_ID`: los slash commands se registran con el cliente ya logueado.

El bot acepta el formato clásico de token (3 partes separadas por puntos) y el
formato nuevo de una sola cadena opaca. Si el valor que tienes parece una cadena
de ~32 caracteres, confirma que sea el **Bot Token** y no el **Client Secret**
(está en la sección OAuth2 y no sirve para iniciar el bot).

## Estructura

```
src/
  config.ts                  # Carga y valida variables de entorno
  client.ts                  # Cliente de Discord (intents y presencia)
  rest.ts                    # Registro de slash commands
  handlers/                  # Carga de comandos (con caché)
  events/                    # messageCreate, interactionCreate, presenceUpdate
  slashcommands/             # Comandos de barra (/ping, /hug, ...)
  prefixCommands/            # Comandos con prefijo (+ping, +help, ...)
```

Para agregar un comando, crea un archivo nuevo en la carpeta de la categoría que
corresponda; se carga automáticamente. Los nombres de carpeta distinguen
mayúsculas y minúsculas en Linux.

## ⚠ Token filtrado

Este repositorio tuvo un token real commiteado en el historial. Si te aparece
`TokenInvalid` / "An invalid token was provided":

1. Genera un token nuevo en el Developer Portal (**Reset Token**). El anterior ya
   está revocado, incluso si lo copias correctamente.
2. Guarda el nuevo token solo en las variables de entorno del hosting.
3. Borra el token del historial de Git y fuerza el push:

   ```bash
   # Con git-filter-repo instalado
   git filter-repo --path .env --invert-paths
   git push origin --force --all
   ```

   Los colaboradores deben volver a clonar el repositorio después del push forzado
   (o hacer `git fetch` y `git reset --hard origin/main`).
