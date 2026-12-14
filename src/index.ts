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

const token = process.env.TOKEN;

console.log(token)

console.log("=== BOT DIAGNOSTIC ===");
console.log("Node:", process.version);
console.log("Token exists:", Boolean(token));
console.log("Token length:", token?.length);
console.log("Token trimmed:", token === token?.trim());

if (!token) {
  throw new Error("DISCORD_TOKEN is missing");
}

client.login(token.trim())
  .then(() => console.log("Login successful"))
  .catch((error) => {
    console.error("Discord login failed:", error);
    process.exit(1);
  });