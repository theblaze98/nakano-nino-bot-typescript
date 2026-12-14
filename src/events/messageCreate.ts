import { ChannelType, Client } from 'discord.js'
import { getPrefixCommands } from '@/handlers/commandsHandlers'
import { config } from '@/config'

export const messageCreateEvent = (client: Client) => {
	client.on('messageCreate', async message => {
		if (
			message.author.bot ||
			!message.guild ||
			message.channel.type === ChannelType.DM ||
			!message.content.startsWith(config.prefix)
		)
			return

		const args = message.content.slice(config.prefix.length).trim().split(/ +/)
		const commandName = args.shift()?.toLowerCase()
		if (!commandName) return

		const { prefixCommands, aliasMap } = getPrefixCommands()
		const resolvedName = prefixCommands.has(commandName)
			? commandName
			: aliasMap.get(commandName)
		const command = resolvedName ? prefixCommands.get(resolvedName) : undefined

		if (!command) {
			await message.reply(
				`❌ No se encontró el comando. Usa ${config.prefix}help para ver la lista.`
			)
			return
		}

		try {
			await command.run(client, message, args)
		} catch (error) {
			console.error(`Error ejecutando ${config.prefix}${commandName}:`, error)
			await message.reply('❌ Hubo un error al ejecutar el comando.')
		}
	})
}
