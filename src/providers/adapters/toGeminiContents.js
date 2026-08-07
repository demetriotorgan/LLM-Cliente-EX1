export function toGeminiContents(message) {
    return [
        {
            role: "user",
            parts: [
                {
                    text: message,
                }
            ]
        }
    ]
}