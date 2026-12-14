import { client } from './client'
import { config } from './config'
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
	try {
		await client.login(config.token)
		console.log('Login correcto')
	} catch (error) {
		console.error(
			'❌ Falló el login en Discord:',
			error instanceof Error ? error.message : error
		)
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
