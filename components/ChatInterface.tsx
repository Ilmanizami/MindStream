
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { UserIcon, BotIcon, SendIcon, PaperclipIcon } from './icons';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string, imageUrl?: string) => void;
  isLoading: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);
  
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = () => {
    if ((input.trim() || image) && !isLoading) {
      onSendMessage(input.trim(), image || undefined);
      setInput('');
      setImage(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        inputRef.current?.focus();
      };
      reader.readAsDataURL(file);
    }
    // Reset file input to allow selecting the same file again
    e.target.value = '';
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full bg-gray-800">
       <header className="hidden lg:flex items-center p-4 border-b border-gray-700">
          <BotIcon className="h-8 w-8 text-cyan-400 mr-3" />
          <h1 className="text-xl font-bold text-gray-100">Cognitive Load Offloader</h1>
      </header>
      <div className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin">
        <div className="space-y-6">
          {messages.map((message, index) => (
            <div key={index} className={`flex items-start gap-4 ${message.role === 'user' ? 'justify-end' : ''}`}>
              {message.role === 'model' && (
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-cyan-500 flex items-center justify-center">
                  <BotIcon className="h-5 w-5 text-white" />
                </div>
              )}
              <div className={`max-w-md xl:max-w-lg rounded-2xl overflow-hidden ${message.text ? (message.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none') : ''}`}>
                {message.imageUrl && <img src={message.imageUrl} alt="User upload" className="w-full object-cover max-h-60" />}
                {message.text && <p className="whitespace-pre-wrap p-3">{message.text}</p>}
              </div>
              {message.role === 'user' && (
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-600 flex items-center justify-center">
                  <UserIcon className="h-5 w-5 text-white" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 h-8 w-8 rounded-full bg-cyan-500 flex items-center justify-center">
                <BotIcon className="h-5 w-5 text-white" />
              </div>
              <div className="max-w-md xl:max-w-lg px-4 py-3 rounded-2xl bg-gray-700 text-gray-200 rounded-bl-none flex items-center space-x-2">
                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 border-t border-gray-700 bg-gray-800">
        {image && (
          <div className="relative mb-2 w-fit">
            <img src={image} alt="Preview" className="max-h-24 rounded-lg" />
            <button 
              onClick={() => setImage(null)} 
              className="absolute -top-2 -right-2 bg-gray-600 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs hover:bg-gray-500"
              aria-label="Remove image"
            >
              &times;
            </button>
          </div>
        )}
        <div className="relative flex items-center">
           <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
           <button
            onClick={handleAttachClick}
            disabled={isLoading}
            className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-gray-200 disabled:cursor-not-allowed transition-colors mr-2 flex-shrink-0"
            aria-label="Attach file"
          >
            <PaperclipIcon className="h-5 w-5" />
          </button>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Tell me what's on your mind, or attach an image..."
            className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-4 pr-12 text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || (!input.trim() && !image)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-cyan-600 text-white hover:bg-cyan-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
          >
            <SendIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;