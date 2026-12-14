import { ActivityType, Client } from 'discord.js'
import { config } from '@/config'

export const presenceUpdateEvent = (client: Client) => {
	const hasKeyword = (presence: { activities: { type: number; state?: string | null }[] }) =>
		presence.activities.some(
			activity =>
				activity.type === ActivityType.Custom &&
				activity.state?.includes(config.presenceKeyword)
		)

	client.on('presenceUpdate', async (oldPresence, newPresence) => {
		if (!newPresence?.member || newPresence.user?.bot) return
		// Solo actuamos cuando el estado personalizado acaba de aparecer.
		if (!hasKeyword(newPresence) || (oldPresence && hasKeyword(oldPresence))) return

		try {
			const guild = client.guilds.cache.get(config.guildId)
			if (!guild) return

			const member = await guild.members.fetch(newPresence.userId)
			if (member.roles.cache.has(config.roleId)) return

			await member.roles.add(config.roleId)
			console.log(`Rol asignado a ${member.user.tag}`)
		} catch (error) {
			console.error('Error al asignar el rol:', error)
		}
	})
}
