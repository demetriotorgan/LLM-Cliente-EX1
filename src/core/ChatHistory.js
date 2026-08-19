import { Message } from "./Message";

export class ChatHistory{
    constructor(){
        this.messages = [];
    }

    addMessage(message){
        if(!(message instanceof Message)){
            throw new Error("ChatHistory aceita apenas objetos Message");
        }
        this.messages.push(message);
    }

    getMessages(){
        return this.messages;
    }

    clear(){
        this.messages = [];
    }

    getLastMessage(){
        return this.messages[this.messages.length-1];
    }
}