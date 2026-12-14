import {
	EmbedBuilder,
	ActionRowBuilder,
	StringSelectMenuBuilder,
	StringSelectMenuInteraction,
	ComponentType,
	TextChannel,
} from 'discord.js'
import { readdirSync } from 'fs'
import { resolve } from 'path'
import { IPrefixCommands } from '@/interface'
import { getPrefixCommands } from '@/handlers/commandsHandlers'
import { config } from '@/config'

const CATEGORIES_PATH = resolve(__dirname, '..')

const getCategories = () =>
	readdirSync(CATEGORIES_PATH, { withFileTypes: true })
		.filter(entry => entry.isDirectory())
		.map(entry => entry.name)

const getCategoryCommands = (category: string) =>
	readdirSync(resolve(CATEGORIES_PATH, category))
		.filter(file => file.endsWith('.js'))
		.map(file => file.replace('.js', ''))

const categoryList = (commands: string[]) =>
	`>>> ${commands.map(name => `\`${name}\``).join(' - ')}
	\nUsa \`${config.prefix}help nombre_comando\` para obtener más información sobre el comando`

export const command: IPrefixCommands = {
	name: 'help',
	alias: ['h'],
	desc: 'Muestra el menú de ayuda del bot',
	use: `${config.prefix}help [nombre de la categoría o comando]`,
	async run(_client, message, args) {
		const categorias = getCategories()
		const embed = new EmbedBuilder()
			.setColor('Random')
			.setDescription(
				`Estas son las categorías de mis comandos
				\n>>> ${categorias.map(categoria => `\`${categoria}\``).join(' - ')}
				\nUsa \`${config.prefix}help nombre_categoria\` para ver los comandos de cada categoría`
			)
			.setFooter({
				text: '<obligatorio>[opcional]',
				iconURL:
					'https://w0.peakpx.com/wallpaper/209/412/HD-wallpaper-anime-the-quintessential-quintuplets-nino-nakano.jpg',
			})

		if (args[0]) {
			const { prefixCommands } = getPrefixCommands()
			const search = args[0].toLowerCase()
			const foundCommand =
				prefixCommands.get(search) ||
				prefixCommands.find(c => c.alias?.some(alias => alias.toLowerCase() === search))
			const categoria = categorias.find(categoria => categoria.toLowerCase() === search)

			if (foundCommand) {
				embed
					.setTitle(`Comando ${foundCommand.name}`)
					.setDescription(' ')
					.addFields(
						{ name: 'Descripción', value: `\`\`\`${foundCommand.desc}\`\`\`` },
						{ name: 'Uso', value: `\`${foundCommand.use}\`` }
					)

				if (foundCommand.alias?.length) {
					embed.addFields({
						name: 'Alias',
						value: foundCommand.alias.map(alias => `\`${alias}\``).join(', '),
					})
				}
			} else if (categoria) {
				embed
					.setTitle(`Categoría ${categoria}`)
					.setDescription(categoryList(getCategoryCommands(categoria)))
			} else {
				embed.setDescription(
					`❌ **No se encontró el comando o categoría** ❌ \nUsa \`${config.prefix}help\` para ver los comandos y categorías`
				)
			}
		}

		const selectMenu = new StringSelectMenuBuilder()
			.setCustomId('select-category')
			.setPlaceholder('Selecciona una categoría')
			.addOptions(categorias.map(categoria => ({ label: categoria, value: categoria })))

		const row = new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu)

		await message.reply({ embeds: [embed], components: [row] })

		if (!(message.channel instanceof TextChannel)) return

		const collector = message.channel.createMessageComponentCollector({
			componentType: ComponentType.StringSelect,
			filter: i =>
				i.customId === 'select-category' && i.user.id === message.author.id,
			time: 60000,
		})

		collector.on('collect', async (i: StringSelectMenuInteraction) => {
			const selectedCategory = i.values[0]
			const categoryEmbed = new EmbedBuilder()
				.setTitle(`Categoría ${selectedCategory}`)
				.setDescription(categoryList(getCategoryCommands(selectedCategory)))
				.setColor('Random')

			await i.update({ embeds: [categoryEmbed], components: [row] })
		})
	},
}
