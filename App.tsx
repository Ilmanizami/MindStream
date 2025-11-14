
import React, { useState, useEffect, useCallback, useRef } from 'react';
import ChatInterface from './components/ChatInterface';
import TaskBoard from './components/TaskBoard';
import { sendMessageToBot } from './services/geminiService';
import { Task, Message } from './types';
import { BotIcon } from './components/icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatHistoryRef = useRef<Message[]>([]);

  const initializeChat = useCallback(async () => {
    setIsLoading(true);
    try {
      const initialResponse = await sendMessageToBot([], "start conversation");
      if (initialResponse) {
        const initialMessage: Message = {
          role: 'model',
          text: initialResponse.reply
        };
        setMessages([initialMessage]);
        chatHistoryRef.current = [initialMessage];
        setTasks(initialResponse.tasks);
      }
    } catch (error) {
      console.error("Initialization failed:", error);
      const errorMessage: Message = {
        role: 'model',
        text: "Sorry, I couldn't connect to my brain. Please check the API key and refresh the page."
      };
      setMessages([errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSendMessage = async (text: string, imageUrl?: string) => {
    const userMessage: Message = { role: 'user', text, imageUrl };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await sendMessageToBot(chatHistoryRef.current, text, tasks, imageUrl);
      if (response) {
        const botMessage: Message = { role: 'model', text: response.reply };
        setMessages([...newMessages, botMessage]);
        chatHistoryRef.current = [...newMessages, botMessage];
        setTasks(response.tasks);
      } else {
        throw new Error("Empty response from bot");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      const errorMessage: Message = {
        role: 'model',
        text: "I'm having trouble thinking right now. Please try again later."
      };
      setMessages([...newMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTaskUpdate = async (updatedTask: Task) => {
    const newTasks = tasks.map(t => t.id === updatedTask.id ? updatedTask : t);
    setTasks(newTasks);
  
    // Optional: Inform the bot about the manual update
    const updateMessage = `User updated task "${updatedTask.title}" to status "${updatedTask.status}".`;
    setIsLoading(true);
    try {
        const response = await sendMessageToBot(chatHistoryRef.current, updateMessage, newTasks);
        if(response) {
            const botMessage: Message = { role: 'model', text: response.reply };
            setMessages(prev => [...prev, botMessage]);
            chatHistoryRef.current = [...chatHistoryRef.current, {role: 'user', text: updateMessage}, botMessage];
            setTasks(response.tasks);
        }
    } catch (error) {
        console.error("Failed to sync task update:", error);
        // Revert or notify user of sync failure
    } finally {
        setIsLoading(false);
    }
  };


  return (
    <div className="flex flex-col lg:flex-row h-screen bg-gray-900 text-gray-100 font-sans">
      <header className="lg:hidden flex items-center p-4 border-b border-gray-700 bg-gray-800">
          <BotIcon className="h-8 w-8 text-cyan-400 mr-3" />
          <h1 className="text-xl font-bold text-gray-100">Cognitive Load Offloader</h1>
      </header>
      
      {/* Chat Panel */}
      <div className="flex-1 lg:w-1/2 flex flex-col h-full max-h-screen">
        <ChatInterface
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>

      {/* Divider */}
      <div className="w-full h-px lg:w-px lg:h-full bg-gray-700"></div>

      {/* Task Panel */}
      <div className="flex-1 lg:w-1/2 flex flex-col h-full max-h-screen overflow-y-auto scrollbar-thin">
        <TaskBoard tasks={tasks} onTaskUpdate={handleTaskUpdate} />
      </div>
    </div>
  );
};

export default App;