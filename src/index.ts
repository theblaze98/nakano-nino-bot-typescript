import { client } from './client'
import { config, TOKEN_HELP, tokenFormat } from './config'
import { registerApplicationCommands } from './rest'
import { interactionCreateEvent } from './events/interactionCreate'
import { messageCreateEvent } from './events/messageCreate'
import { presenceUpdateEvent } from './events/presenceUpdate'

messageCreateEvent(client)
interactionCreateEvent(client)
presenceUpdateEvent(client)

client.once('ready', async readyClient => {
	console.log(`Conectado como ${readyClient.user.tag} (${readyClient.user.id})`)

	try {
		await registerApplicationCommands(readyClient)
	} catch (error) {
		console.error('No se pudieron registrar los slash commands:', error)
	}
})

client.on('error', error => console.error('Error del cliente de Discord:', error))

const login = async () => {
	if (!config.token) {
		console.error(TOKEN_HELP)
		process.exit(1)
	}

	console.log(`Token: ${config.token.length} caracteres, formato ${tokenFormat}`)

	try {
		await client.login(config.token)
		console.log('Login correcto')
	} catch (error) {
		const code = (error as { code?: string }).code
		const message = error instanceof Error ? error.message : String(error)

		if (code === 'TokenInvalid' || /invalid token/i.test(message)) {
			console.error(
				'❌ Token inválido: el token fue revocado o no es el actual.\n' +
					'   1. Entra a https://discord.com/developers/applications → tu bot → Bot → Reset Token.\n' +
					'   2. Copia el token nuevo en la variable TOKEN del hosting (sin comillas).\n' +
					'   3. Verifica que sea el Bot Token y no el Client Secret (OAuth2) ni el Application ID.\n' +
					'   Recuerda: nunca subas el token a GitHub, Discord lo invalida si lo detecta en un repo público.'
			)
		} else if (code === 'DisallowedIntents') {
			console.error(
				'❌ Intents privilegiados desactivados: activa "Message Content Intent", ' +
					'"Server Members Intent" y "Presence Intent" en el Discord Developer Portal.'
			)
		} else {
			console.error('❌ Falló el login en Discord:', message)
		}

		client.destroy()
		// Deja que Discord cierre las conexiones (evita un crash de libuv en Windows).
		setTimeout(() => process.exit(1), 2000).unref()
		process.exitCode = 1
	}
}

const shutdown = (signal: string) => {
	console.log(`Cerrando el bot (${signal})...`)
	client.destroy()
	process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('unhandledRejection', reason => console.error('Promesa rechazada sin manejar:', reason))
process.on('uncaughtException', error => console.error('Excepción no controlada:', error))

void login()
