export type Content = {
    role: string;
    parts: [
        {
    text: string;
    }
    ]
}

export type Message = {
    content: string;
    isUser: boolean;
    timestamp: Date;
}