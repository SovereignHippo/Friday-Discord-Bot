import dotenv from 'dotenv';
dotenv.config();

import {REST, Routes, ApplicationCommandOptionType} from 'discord.js';

const commands = [
    {
        name: 'add-nickname',
        description: "Set a nickname",
        options:[
            {
                name:"user",
                description:"The user who you wish to give a nickname.",
                type: ApplicationCommandOptionType.User,
                required: true,
            },
            {
                name:"nickname",
                description:"The nick name you would like to give.",
                type: ApplicationCommandOptionType.String,
                required: true,
            }
        ]
    },
    {
        name: 'nickname-list',
        description: "List someones nicknames",
        options:[
            {
                name:"user",
                description:"The user whos nicknames to list.",
                type: ApplicationCommandOptionType.User,
                required: true,
            }
        ]
    },
    
    

];

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log("Registering slash commands...");
        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), {body: commands}
        )

        console.log("registration sucessful");
    }catch (error) {
        console.log(`There was an error: ${error}`);
    }
})();