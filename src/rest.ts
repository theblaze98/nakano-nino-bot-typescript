import type { Client } from 'discord.js'
import { buildSlashCommandsBody } from './handlers/commandsHandlers'

/**
 * Registra los slash commands globales usando el cliente ya logueado.
 * Se hace en el evento "ready" para no necesitar BOT_ID ni duplicar el registro.
 */
export const registerApplicationCommands = async (client: Client<true>) => {
	const body = buildSlashCommandsBody()
	await client.application.commands.set(body)
	console.log(`Slash commands registrados: ${body.length}`)
}
