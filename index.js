// Require the necessary discord.js classes
import { Client, Events, GatewayIntentBits, Guild } from 'discord.js';
import {GenerateRandomQuestionResponse} from './data/questionResponses.js';
import dotenv from 'dotenv';
dotenv.config();

const BENNYUSERID = "307955867574206464";
const ZACAHRYUSERID = '405849039649767424';
const COLEUSERID = '606323576714559489';
const BRANDONUSERID = '606711280291545099';
const AMELLIAUSERID = '863884815304491009';
const NOAHUSERID ='783355827545309194';
const SUBORDIANTEHIPPOUSERID = '1091587195971833886';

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
        command: "generate [prompt]",
        description: "I will generate an image for you."
    },
];

// When the client is ready, run this code (only once)
client.once(Events.ClientReady, readyClient => {
    console.log(`Ready! Logged in as ${readyClient.user.tag}`);
});

// Listen for messages and reply to a specific command
client.on(Events.MessageCreate, message => {
    OnClient(message);
});

async function OnClient(message){
    // Prevent the bot from responding to itself
    if (message.author.bot) return;

    //lower case the message
    let messageText = message.content.toLowerCase();

    //check for wake word
    if(messageText.substring(0,WakeWord.length) != WakeWord && !message.mentions.has(client.user.id)) return;

    //sets messageText to only the message after the wake word
    let messageArray = messageText.split(" ");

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
            
            message.channel.send(await SearchForImage(realMessage));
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


    
    
}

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

function RandomArrayValue(array){
    if(array.length == 0) return;
    const index = Math.floor(Math.random() * (array.length))
    return array[index];
}


// Log in to Discord with your client's token
client.login(process.env.DISCORD_TOKEN);
