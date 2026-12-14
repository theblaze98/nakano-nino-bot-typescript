import { EmbedBuilder, ButtonBuilder, ActionRowBuilder, ButtonStyle } from 'discord.js'
import { IPrefixCommands } from '@/interface'

export const command: IPrefixCommands = {
	name: 'avatar',
	alias: ['avt'],
	desc: 'Muestra el avatar de un usuario o del autor del mensaje',
	use: '+avatar [usuario]',
	async run(_client, message, _args) {
		const user = message.mentions.users.first() || message.author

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
			.setImage(user.displayAvatarURL({ size: 1024, extension: 'png' }))
			.setFooter({
				text: 'Creado por MAKIGAWA',
				iconURL:
					'https://w0.peakpx.com/wallpaper/209/412/HD-wallpaper-anime-the-quintessential-quintuplets-nino-nakano.jpg',
			})
		await message.reply({ embeds: [embed], components: [row] })
	},
}
