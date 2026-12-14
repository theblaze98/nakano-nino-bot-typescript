import { client } from './client'
import { loadApplicationsCommands } from './rest'
import { slashCommandsHandler } from './handlers/commandsHandlers'
import { interactionCreateEnvent } from './events/interationCreate'
import { messageCreateEvent } from './events/messageCreate'
import { presenceUpdateEvent } from './events/presenceUpdate'

client.on('ready', () => {
  console.log(`Logged in as ${client.user?.tag}!`)
  client.application?.commands.set(slashCommandsHandler().map(x => x))
})

loadApplicationsCommands()
messageCreateEvent(client)
interactionCreateEnvent(client)
presenceUpdateEvent(client)

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error("DISCORD_TOKEN no está configurada");
  process.exit(1);
}

console.log("Token detectado:", token.length, "caracteres");

client.login(token).catch(console.error);

