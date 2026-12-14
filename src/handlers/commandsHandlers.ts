import { Collection } from 'discord.js'
import { readdirSync } from 'fs'
import { join } from 'path'
import type { SlashCommand } from '@/interface/slashCommandsInterface'
import type { IPrefixCommands } from '@/interface/prefixCommansInterface'

const COMMANDS_ROOT = join(__dirname, '..')

/**
 * Lee las carpetas de comandos y devuelve las rutas de los archivos compilados.
 * Nota: el nombre de las carpetas debe coincidir exactamente con el del repo,
 * en Linux los sistemas de archivos distinguen mayúsculas (prefixCommands != prefixcommands).
 */
const readCommandFiles = (folder: string): string[] =>
	readdirSync(join(COMMANDS_ROOT, folder), { withFileTypes: true })
		.filter(entry => entry.isDirectory())
		.flatMap(entry =>
			readdirSync(join(COMMANDS_ROOT, folder, entry.name))
				.filter(file => file.endsWith('.js') || file.endsWith('.ts'))
				.map(file => join(COMMANDS_ROOT, folder, entry.name, file))
		)

const loadCommands = <T>(folder: string): Collection<string, T> => {
	const commands = new Collection<string, T>()

	for (const file of readCommandFiles(folder)) {
		const { command } = require(file) as { command?: T & { name: string } }
		if (!command?.name) continue
		commands.set(command.name, command)
	}

	return commands
}

let slashCommandsCache: Collection<string, SlashCommand> | null = null
let prefixCommandsCache: Collection<string, IPrefixCommands> | null = null
let aliasMapCache: Collection<string, string> | null = null

/** Slash commands cacheados (se leen una sola vez). */
export const getSlashCommands = () => {
	slashCommandsCache ??= loadCommands<SlashCommand>('slashcommands')
	return slashCommandsCache
}

/** Prefix commands cacheados junto con su mapa de alias. */
export const getPrefixCommands = () => {
	if (!prefixCommandsCache || !aliasMapCache) {
		const commands = loadCommands<IPrefixCommands>('prefixCommands')
		const aliasMap = new Collection<string, string>()

		for (const command of commands.values()) {
			for (const alias of command.alias ?? []) aliasMap.set(alias, command.name)
		}

		prefixCommandsCache = commands
		aliasMapCache = aliasMap
	}

	return { prefixCommands: prefixCommandsCache, aliasMap: aliasMapCache }
}

/** Cuerpo que se envía a la API de Discord al registrar los slash commands. */
export const buildSlashCommandsBody = () =>
	[...getSlashCommands().values()].map(command => ({
		name: command.name,
		description: command.description,
		options: (command.options ?? []).map(option => ({
			name: option.name,
			description: option.description,
			type: option.type,
			required: option.required ?? false,
		})),
	}))
