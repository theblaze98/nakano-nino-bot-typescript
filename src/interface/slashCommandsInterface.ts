import type { ChatInputCommandInteraction, Client } from 'discord.js'

export interface SlashCommandOption {
	name: string
	description: string
	/** ApplicationCommandOptionType (ej: 3 = STRING, 6 = USER) */
	type: number
	required?: boolean
}

export interface SlashCommand {
	name: string
	description: string
	options?: SlashCommandOption[]
	execute: (
		client: Client,
		interaction: ChatInputCommandInteraction
	) => Promise<unknown> | unknown
}
