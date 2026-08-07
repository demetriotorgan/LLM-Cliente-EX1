export function toGeminiSystemInstruction(config){
    return{
        role:"system",
        parts:[
            {
                text:config.systemPrompt
            }
        ]
    };
};

