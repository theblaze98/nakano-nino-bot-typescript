#!/usr/bin/env node
// Comprueba el token del .env contra la API de Discord sin mostrarlo.
// Uso: npm run check-token
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const loadEnvFile = () => {
	const envPath = join(process.cwd(), '.env')
	if (!existsSync(envPath)) return

	if (typeof process.loadEnvFile === 'function') {
		try {
			process.loadEnvFile(envPath)
			return
		} catch {
			// seguimos con el parser manual
		}
	}

	for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
		const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/)
		if (!match) continue
		const [, key, rawValue = ''] = match
		if (process.env[key] !== undefined) continue
		process.env[key] = rawValue.trim().replace(/^(['"])(.*)\1$/, '$2')
	}
}

loadEnvFile()

const raw = process.env.TOKEN ?? process.env.DISCORD_TOKEN ?? ''
const token = raw
	.trim()
	.replace(/^['"]|['"]$/g, '')
	.replace(/^(TOKEN|DISCORD_TOKEN)\s*=\s*/i, '')
	.replace(/^(bot|bearer)\s+/i, '')
	.trim()

if (!token) {
	console.error('❌ No hay TOKEN en .env ni en las variables de entorno.')
	process.exitCode = 1
} else {
	const response = await fetch('https://discord.com/api/v10/users/@me', {
		headers: { Authorization: `Bot ${token}` },
	})

	if (response.ok) {
		const me = await response.json()
		console.log(`✅ Token válido: ${me.username} (${me.id})`)
		process.exitCode = 0
	} else if (response.status === 401) {
		console.error(
			`❌ Token inválido (401): Discord lo rechaza (${token.length} caracteres leídos).\n` +
				'   - Genera uno nuevo en Bot → Reset Token y pégalo en .env sin comillas.\n' +
				'   - No uses el Client Secret (OAuth2) ni el Application ID.\n' +
				'   - Si el token viejo estuvo en un repo público, ya está revocado.'
		)
		process.exitCode = 1
	} else {
		console.error(
			`❌ Error ${response.status} al comprobar el token. Revisa la conexión e intenta de nuevo.`
		)
		process.exitCode = 1
	}
}
