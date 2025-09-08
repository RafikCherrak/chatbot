import React, { useEffect, useRef } from 'react';
import './ChatInterface.scss';
import type { Content, Message } from '../models/Chat.models';

export default function ChatInterface() {
  const [messages, setMessages] = React.useState<string>('');
  const [messagesStock, setMessagesStock] = React.useState<Message[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [chatHistory, setChatHistory] = React.useState<Content[]>([]);

  // Référence pour scroller automatiquement en bas
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll automatique à chaque nouveau message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesStock]);

  const handleSendMessage = async () => {
    if (!messages.trim()) return;

    const currentMessage = messages; // Sauvegarde le message avant de vider le champ
    setMessages('');

    // Ajouter le message utilisateur
    const userMessage: Message = {
      content: currentMessage,
      isUser: true,
      timestamp: new Date(),
    };

    setIsLoading(true);
    setMessagesStock(prev => [...prev, userMessage]);
    setChatHistory(prev => [
      ...prev,
      { role: 'user', parts: [{ text: currentMessage }] },
    ]);

    try {
      const response = await fetch('http://localhost:3000/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: currentMessage,
          history: chatHistory,
        }),
      });

      const data = await response.json();
      console.log('Réponse API :', data);

      // S'assurer que le message IA est bien une string
      const aiMessage: Message = {
        content:
          typeof data === 'string'
            ? data
            : data.reply || JSON.stringify(data),
        isUser: false,
        timestamp: new Date(),
      };

      // Ajouter le message IA au chat
      setMessagesStock(prev => [...prev, aiMessage]);
      setChatHistory(prev => [
        ...prev,
        { role: 'model', parts: [{ text: aiMessage.content }] },
      ]);
    } catch (error) {
      console.error('Erreur envoi message :', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setMessages(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className='container'>
      <div className='chat'>
        {messagesStock.map((message, index) => (
          <div
            key={index}
            className={`message ${message.isUser ? 'user' : 'ai'}`}
          >
            <div className='message__content'>
              {typeof message.content === 'string'
                ? message.content
                : JSON.stringify(message.content)}
            </div>
            <div className='message__timestamp'>
              {message.timestamp.toLocaleTimeString()}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className='input'>
        <input
          type='text'
          name='inputMessage'
          className='input__message'
          value={messages}
          placeholder='Entrez votre message'
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        <button
          className='input__button'
          type='submit'
          onClick={handleSendMessage}
          disabled={isLoading || messages.trim() === ''}
        >
          {isLoading ? 'Envoi...' : 'Envoyer'}
        </button>
      </div>
    </div>
  );
}
