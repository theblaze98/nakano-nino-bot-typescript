import { existsSync, readFileSync } from 'fs'
import { join } from 'path'

/**
 * Carga el archivo .env sin dependencias externas.
 * Las variables que ya existen en el entorno (panel del hosting) tienen prioridad,
 * así funciona igual en local y en producción.
 */
const loadEnvFile = () => {
	const envPath = join(process.cwd(), '.env')
	if (!existsSync(envPath)) return

	// Node >= 20.12 incluye process.loadEnvFile
	const loadEnvFileNative = (
		process as NodeJS.Process & { loadEnvFile?: (path: string) => void }
	).loadEnvFile

	if (typeof loadEnvFileNative === 'function') {
		try {
			loadEnvFileNative(envPath)
			return
		} catch {
			// si falla seguimos con el parser manual
		}
	}

	for (const line of readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
		const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/)
		if (!match) continue

		const [, key, rawValue = ''] = match
		if (process.env[key] !== undefined) continue

		const value = rawValue.trim().replace(/^(['"])(.*)\1$/, '$2')
		process.env[key] = value.replace(/\\n/g, '\n')
	}
}

loadEnvFile()

/**
 * Limpia los errores típicos al copiar/pegar el token:
 * espacios, saltos de línea, comillas, prefijos "Bot "/"Bearer " y, si el panel
 * guardó la línea completa, el "TOKEN=" inicial.
 */
const sanitizeToken = (raw?: string) =>
	(raw ?? '')
		.trim()
		.replace(/^['"]|['"]$/g, '')
		.replace(/^(TOKEN|DISCORD_TOKEN)\s*=\s*/i, '')
		.replace(/^(bot|bearer)\s+/i, '')
		.trim()

const rawToken = process.env.TOKEN ?? process.env.DISCORD_TOKEN
const token = sanitizeToken(rawToken)

// Formato clásico: id.base64.firma (3 partes separadas por punto).
const LEGACY_TOKEN_PATTERN = /^[\w-]{20,}\.[\w-]{5,}\.[\w-]{20,}$/
// Formato nuevo: una sola cadena opaca, sin espacios ni comillas.
const OPAQUE_TOKEN_PATTERN = /^[^\s'"]{20,}$/
// Un ID de aplicación es solo dígitos y nunca sirve como token.
const APPLICATION_ID_PATTERN = /^\d{17,20}$/

const tokenShape = (value: string) => {
	if (LEGACY_TOKEN_PATTERN.test(value)) return 'clásico de 3 partes'
	if (APPLICATION_ID_PATTERN.test(value)) return 'ID de aplicación (no es un token)'
	if (OPAQUE_TOKEN_PATTERN.test(value)) return 'opaco de una sola parte (formato nuevo)'
	return 'desconocido'
}

const tokenFormatDetected = token ? tokenShape(token) : 'no definido'

if (token && !tokenFormatDetected.startsWith('clásico') && !tokenFormatDetected.startsWith('opaco')) {
	const raw = rawToken ?? ''
	console.warn(
		[
			'⚠ TOKEN no parece un token de bot de Discord.',
			`   formato detectado: ${tokenFormatDetected}`,
			`   longitud: ${token.length}`,
			`   partes separadas por punto: ${token.split('.').length}`,
			`   traía espacios/comillas/comentarios al copiarlo: ${
				raw.trim() !== raw || /['"]/.test(raw) || raw.includes('#')
			}`,
			'   Pega solo el valor del token: sin "TOKEN=", sin comillas, sin el prefijo "Bot ".',
			'   Ojo: no confundas el Bot Token con el Client Secret (OAuth2) ni con el Application ID.',
		].join('\n')
	)
}

export const TOKEN_HELP = [
	'❌ Falta la variable de entorno TOKEN.',
	'   - En local: crea un .env con TOKEN=tu_token (mira .env.example).',
	'   - En el hosting: agrega TOKEN en las variables de entorno, sin comillas.',
	'   - Genera el token en https://discord.com/developers/applications → Bot → Reset Token.',
].join('\n')

/** Descripción del formato detectado, para los logs de arranque. */
export const tokenFormat = tokenFormatDetected

export const config = {
	token,
	prefix: process.env.PREFIX?.trim() || '+',
	guildId: process.env.GUILD_ID?.trim() || '1094383528566861918',
	roleId: process.env.ROLE_ID?.trim() || '1387068457241149561',
	presenceKeyword: process.env.PRESENCE_KEYWORD?.trim() || 'gg/land',
} as const
