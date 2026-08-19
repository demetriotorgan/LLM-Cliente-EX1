export function toGeminiContents(history) {

    return history.getMessages().map(message => {
        const role = message.getRole();
        const content = message.getContent();

        return{
            role: role === 'assistant' ? 'model': role,
            parts:[
                {
                    text:content
                }
            ]
        };
    });
}