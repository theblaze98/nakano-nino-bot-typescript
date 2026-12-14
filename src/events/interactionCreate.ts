import { Client, MessageFlags, type InteractionReplyOptions } from 'discord.js'
import { getSlashCommands } from '@/handlers/commandsHandlers'

export const interactionCreateEvent = (client: Client) => {
	client.on('interactionCreate', async interaction => {
		if (!interaction.isChatInputCommand()) return

		const command = getSlashCommands().get(interaction.commandName)
		if (!command) {
			await interaction.reply({
				content: '❌ Este comando ya no existe. Prueba de nuevo en unos minutos.',
				flags: MessageFlags.Ephemeral,
			})
			return
		}

		try {
			await command.execute(client, interaction)
		} catch (error) {
			console.error(`Error ejecutando /${interaction.commandName}:`, error)

			const payload: InteractionReplyOptions = {
				content: '❌ Hubo un error al ejecutar el comando.',
				flags: MessageFlags.Ephemeral,
			}

			if (interaction.replied || interaction.deferred) {
				await interaction.followUp(payload)
			} else {
				await interaction.reply(payload)
			}
		}
	})
}
