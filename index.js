// Require the necessary discord.js classes
import { Client, Events, GatewayIntentBits, Guild, ActivityType, AttachmentBuilder } from 'discord.js';
import {GenerateRandomQuestionResponse} from './data/questionResponses.js';
//import {readfile, writefile} from "node:fs/promises";
import dotenv from 'dotenv';
import { readFile, writeFile } from 'node:fs';
import fs from 'fs';
import path from 'path';
import { describe } from 'node:test';
dotenv.config();

const BENNYUSERID = "307955867574206464";
const ZACAHRYUSERID = '405849039649767424';
const COLEUSERID = '606323576714559489';
const BRANDONUSERID = '606711280291545099';
const AMELLIAUSERID = '863884815304491009';
const NOAHUSERID ='783355827545309194';
const SUBORDIANTEHIPPOUSERID = '1091587195971833886';

const pathToNickNameJson = "./data/nicknames.json";


let nicknamesObject;

// Create a new client instance and define intents
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ] 
});

//all lowercase the word that triggers the bot
const WakeWord = "friday ";

const HelpMenuArray = [
    {
        command: "Hello",
        description: "Say Hello."
    },
    {
        command: "Kill [username]",
        description: "I will kill someone for you."
    },
    {
        command: "Will [question]",
        description: "I will answer any question you might have."
    },
    {
        command: "Generate [prompt]",
        description: "I will generate an image for you or a random one."
    },
    {
        command: "Summon [user]",
        description: "I will summon anyone or everyone."
    },
    
];

// When the client is ready, run this code (only once)
client.once(Events.ClientReady, readyClient => {
    console.log(`Ready! Logged in as ${readyClient.user.tag}`);

    //remember the nicknames
    ReadNickNames();

    client.user.setActivity(
    "Ready and waiting sir!",
    {type: ActivityType.Listening,}
    )
});

// Listen for messages and reply to a specific command
client.on(Events.MessageCreate, message => {
    OnClient(message);
});


async function OnClient(message){
    try{
        // Prevent the bot from responding to itself
        if (message.author.bot) return;

        //lower case the message
        let messageText = message.content.toLowerCase();

        //check for wake word
        if(messageText.substring(0,WakeWord.length) != WakeWord && !message.mentions.has(client.user.id)) return;

        //makes a array that seperates each word
        let messageArray = messageText.split(" ");

        //swap out any nicknames
        for(let i = 0; i < messageArray.length; i++){
            let username = CheckForNickName(messageArray[i]);
            //If a username is found replace it
            if(username){
                messageArray[i] = username;
                //console.log(messageArray[i])
            }
        }

        //Check for general statements
            if(messageText.includes("joke")){
                message.channel.send(await getJokeQuote());
                return;
            }
            if(messageText.includes('quote')){
                message.channel.send(await getInsperationalQuote());
                return;
            }


            //string back togther everything after wake word and command
            let realMessage = ''
            for(let j = 2; j < messageArray.length; j++){
                realMessage += messageArray[j] + " ";
            }

        //Makeshift commands
        switch(messageArray[1]){

            case "help":
                let finalMessage = "--------------------------------------\n";
                for(let i = 0; i < HelpMenuArray.length; i++){
                    finalMessage += "+" + HelpMenuArray[i].command + ": ";
                    finalMessage += HelpMenuArray[i].description + "\n";
                }
                finalMessage += "--------------------------------------"
                message.channel.send(finalMessage);
                break;
            case "hello":
                message.channel.send("Hello");
                break;
            case "say":
                message.channel.send(CombineArrayString(2));
                break;
            case "kill":

                if(messageArray[2]){ //message 2 is the name of the person to timeout

                    //user can timeout self
                    if(["me","myself","yourself"].includes(messageArray[2])){
                        //set target to the user who sent it
                        
                        messageArray[2] = message.author.username;
                    }
                    //The user who is going to be banned
                    let targetUser;
                    try{
                        //Find the refrence to the target user
                        const matchingMembers = await message.guild.members.fetch({
                        query: messageArray[2],
                        limit: 1 // Fetch only the closest match
                        });
                        
                        targetUser = matchingMembers.first();
                    }catch(error){
                        console.error('Error fetching member:', error);
                        message.channel.send("Error");
                        return;
                    }

                    if(!targetUser){
                        //Check if a user was found
                        message.channel.send("Who is that?");
                        return;
                    }
                    
                    try{
                        //Time them out
                        const timeoutReason = message.username + " orded me to kill you.";

                        //time out in minutes
                        const timeoutTime = 1;
                        //Time out time is in ms
                        await targetUser.timeout(60000 * timeoutTime,timeoutReason)
                        message.channel.send("Right away sir.");
                    }catch(error){
                        //Failed to time out for some reason
                        message.channel.send("I'm not strong enough sir.");
                    }
                }
                break;
            case "will":
            case "is":
            case "am":
                message.channel.send(GenerateRandomQuestionResponse());
                break;
            case "generate":
                if(messageArray[2] == "random"){
                    SendRandomFromRandom(message);
                    break;
                }
                message.channel.send(await SearchForImage(realMessage));
                break;
            case "summon":
                
                if(messageArray[2] == "all" || messageArray[2] == "everyone"){
                    message.channel.send(`@everyone you have been summoned!`);
                }else if(messageArray[2] == "the"){
                    message.channel.send(`<@${ZACAHRYUSERID}> <@${COLEUSERID}> <@${BRANDONUSERID}> you have been summoned!`);
                }else{
                    let targetUser = await FindUser(message, messageArray[2]);

                    //Check if a target was found
                    if(!targetUser){
                        message.channel.send("Sorry sir, I don't know who that is.");
                        break;
                    }

                    message.channel.send(`${targetUser} you have been summoned!`);
                }
                break;
            default:
                //No commands have been found

                //Check if someone @ the bot
                if (message.mentions.has(client.user.id)) {
                    RespondToAnAt(message);
                    return;
                }

                //True Default
                message.channel.send("What do you want?");
        }
    }catch(error){
        message.channel.send("Sorry something went wrong.");
        console.error(error);
    }
};

client.on('interactionCreate', async (interaction) => {
    if(!interaction.isChatInputCommand()) return;

    if(interaction.commandName === 'add-nickname'){
        interaction.reply(`Adding new nickname for ${interaction.options.get("user").user.username}`);
        AddNickName(interaction.options.get("user").user.username,interaction.options.get("nickname").value);
        interaction.reply("Done!");
    }

    if(interaction.commandName === "nickname-list"){
        
        let output = "";
        for(let user of nicknamesObject){
            if(interaction.options.get("user").user.username == user.username){
                for(let name of user.nicknames){
                    output += name + "\n";
                }
                interaction.reply(output);
                return;
            }
        }
        interaction.reply("No nicknames registered for that user, sir.")
    }

});

async function SearchForImage(query){
    try {
        const response = await fetch(`https://serpapi.com/search.json?engine=google&key=d9e08f737ac0c3640168e413ba9914dbc6c50f395f5f7a5b768a85d2386c45de&q=${query}&google_domain=google.com&hl=en&gl=us&tbm=isch&num=1`);
        const data = await response.json();
        return data.images_results[0].thumbnail;
    } catch (error) {
        console.log("Image fetching error: " + error);
    }
}

function CombineArrayString(startingIndex){
    let finalMessage = "";
        for(let i = startingIndex; i < messageArray.length; i++){
            //starting from the secound word string all words back together
            if(i != startingIndex) finalMessage += " "; //Add a space before every additional word
            finalMessage += messageArray[i];
        }
    return finalMessage;
}

async function RespondToAnAt(message){
    let response = 'error';
        switch(message.author.id){
            case BENNYUSERID:
                response = await getInsperationalQuote();
                break;
            case BRANDONUSERID:
                response = await getJokeQuote();
                break;
            case ZACAHRYUSERID:
                response = RandomArrayValue(["Yuppies", "Yes!", "Yes Sir!", "Absolutly!", "100%!", "Ya", "Da", "Si", "Hai", "Wee Wee", "Totally!","For Sure!","That is Correct!","😁👍"]);
                break;
            case COLEUSERID:
                response = 'Ello govna';
                break;
            case AMELLIAUSERID:
                response = await getJokeQuote();
                break;
            case NOAHUSERID:
                response = "Hello Noah";
                break;
            case SUBORDIANTEHIPPOUSERID:
                response = RandomArrayValue(["⍑ᒷꖎ!¡ ᒲᒷ","⎓∷ᒷᒷ ᒲ|| ᓭ𝙹⚍ꖎ",'╎ᒲ ℸ ̣∷ᔑ!¡!¡ᒷ↸','ᓭᒷℸ ̣ ᒲᒷ ⎓∷ᒷᒷ','╎ ᒷリ⍊𝙹ꖌᒷ ℸ ̣⍑ᒷ ᔑリᓵ╎ᒷリℸ ̣ !¡𝙹∴ᒷ∷ᓭ']);
                break;
            default:
                response = "WHO ARE YOU!";
                break;
        }
        message.channel.send(response);
}

async function getInsperationalQuote(){
    
    try {
        const response = await fetch("https://zenquotes.io/api/random");
        const data = await response.json();

        return `${data[0].q} - ${data[0].a}`;
    } catch (error) {
        console.log("Inpirational Quote fetching error: " + error);
    }
}

async function getJokeQuote(){
    try {
        const response = await fetch('https://v2.jokeapi.dev/joke/Miscellaneous,Dark,Pun?blacklistFlags=religious,political,racist,sexist&type=single');
        const data = await response.json();
        return data.joke;

    } catch (error) {
        console.log("Joke Quote fetching error: " + error);
        return "error";
    }
}

//Checks for any nickname matches, returns null if no match was found
function CheckForNickName(word){
    //Search through all registered nicknames
    for(let child of nicknamesObject){
        for(let name of child.nicknames){
            if(name == word){
                //return the username
                return child.username;
            }
        }
    }
    //return null if no nickname match was found
    return null;
}

function AddNickName(user, newNickName){
    let AUTHERFOUND = false;
    for(let i = 0; i < nicknamesObject.length; i++){
        if(nicknamesObject[i].username == user){
            nicknamesObject[i].nicknames.push(newNickName);
            AUTHERFOUND = true;
            break;
        }
    }
    if(!AUTHERFOUND){
        //We need to add a new author
        nicknamesObject.push({username:user,nicknames:[newNickName]})
    }

    writeJson(pathToNickNameJson, nicknamesObject);
    
}

function RandomArrayValue(array){
    if(array.length == 0) return;
    const index = Math.floor(Math.random() * (array.length))
    return array[index];
}

async function ReadNickNames(){
        readFile(pathToNickNameJson,'utf8', (err, rawData) => {
            if(err){
                console.error(err);
                return;
            }
            const data = JSON.parse(rawData);
            nicknamesObject = data;
            
        });
        
}

async function readJson(filePath){
        readFile(filePath,'utf8', (err, rawData) => {
            if(err){
                console.error(err);
                return;
            }
            const data = JSON.parse(rawData);
            return data;

        });
        
}


async function writeJson(filePath,data){
    try{
        const jsonString = JSON.stringify(data, null, 2);
        await writeFile(filePath, jsonString, 'utf8', (err) => {});
    }catch (error){
        console.error("Error writing JSON:",error);
    }
}

//sends a file from the Random folder
async function SendRandomFromRandom(message){
    try{
        const pathToRandomFile = "./data/Random";

        fs.readdir(path.join(process.cwd(), pathToRandomFile), (err, files) => {

        //console.log(err, files)

        let max = files.length - 1;
        let min = 0;

        let index = Math.round(Math.random() * (max - min) + min);
        let file = files[index];

        //console.log(pathToRandomFile + "/" + file);

        const attachment = new AttachmentBuilder(pathToRandomFile + "/" + file);

        
        //console.log(attachment);

        message.channel.send({content:"Here you go Sir.",files:[attachment]});

    });
    }catch(error){
        console.error(error);

        message.channel.send("Sorry sir, something went wrong with the randomizer.");
    }
}

//given a username will return the user object
async function FindUser(message, username){
    let targetUser;
    try{
        //Find the refrence to the target user
        const matchingMembers = await message.guild.members.fetch({
        query: username,
        limit: 1 // Fetch only the closest match
        });
        
        targetUser = matchingMembers.first();
    }catch(error){
        console.error('Error fetching member:', error);
        return;
    }

    return targetUser;
}

// Log in to Discord with your client's token
client.login(process.env.DISCORD_TOKEN);
