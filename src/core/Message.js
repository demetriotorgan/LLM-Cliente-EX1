export class Message {
    static VALID_ROLES = ["system", "user", "assistant"];
    
    constructor(role, content) {
        if (!Message.VALID_ROLES.includes(role)) {
            throw new Error(`Role inválida: ${role}`);
        }

        if (typeof content !== "string") {
            throw new Error("O conteúdo da mensagem deve ser um string");
        }
        
        this.role = role;
        this.content = content;
    }
    getRole(){
        return this.role;
    }

    getContent(){
        return this.content;
    }
}