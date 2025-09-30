import Groq from "groq-sdk";
import dotenv from "dotenv";


dotenv.config();


const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main() {
    const completions = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        temperature: 0,
        messages: [
            {
                role: 'system',
                content: `You are a smart personal assistent who answers the asked questions.
                You have access to following tools:
                1. searchWeb({query}: {query:string}) // Search the latest information and realtime data on the internet.`,
            },
            {
                role: 'user',
                // content: 'What is the current weather in Mumbai'
                content: `When was Iphone 16 launched?`,
            }
        ],

        tools: [
            {
                type: "function",
                function: {
                    name: "webSearch",
                    description: "Search the latetst information and realtime data on the internet.",
                    parameters: {
                        type: "object",
                        properties: {
                            query: {
                                type: "string",
                                description: "The search query to perform search on."
                            },
                        },
                        required: ["query"]
                    }
                }
            }
        ],

        tool_choice: 'auto',
    });

    const toolCalls= completions.choices[0].message.tool_calls;
    if(!toolCalls){
        console.log(`Assistant: ${completions.choices[0].message.content}`);
        return;
    }

    for(const tool of toolCalls){
        console.log('tool:', tool);
        const functionName = tool.function.name;
        const functionParams = tool.function.arguments;

        if(functionName === 'webSearch'){
           const toolResult = await webSearch(JSON.parse(functionParams));
           console.log("Tool Result:", toolResult)
        }
    }
    // console.log(JSON.stringify(completions.choices[0].message, null, 2))
};


main();



// Tool - Calling
async function webSearch({ query }) {
    // Here we will do tavili api call
    console.log("Calling web search...")
    return "Iphone was launched on 20 september 2024."
}