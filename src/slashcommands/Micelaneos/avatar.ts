import { EmbedBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle } from 'discord.js'
import { SlashCommand } from '@/interface/slashCommandsInterface'

export const command: SlashCommand = {
	name: 'avatar',
	description: 'Muestra tu avatar o el de un miembro del servidor',
	options: [
		{
			name: 'member',
			type: 6,
			description: 'Menciona al miembro del que quieres el avatar',
			required: false,
		},
	],
	async execute(_client, int) {
		let user = int.options.getUser('member') || int.user

		const button = new ButtonBuilder()
			.setLabel('Ver en el navegador')
			.setURL(
				user.displayAvatarURL({
					size: 4096,
					extension: 'png',
				})
			)
			.setStyle(ButtonStyle.Link)
			.setEmoji('🌐')

		const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button)

		const embed = new EmbedBuilder()
			.setColor('Random')
			.setDescription(`Este es el avatar de ${user.username}\n`)
			.setImage(user.displayAvatarURL({ size: 1024, extension: 'png'}))
			.setFooter({
				text: 'Creado por MAKIGAWA',
				iconURL:
					'https://w0.peakpx.com/wallpaper/209/412/HD-wallpaper-anime-the-quintessential-quintuplets-nino-nakano.jpg',
			})
		await int.reply({ embeds: [embed], components: [row] })
	},
}
