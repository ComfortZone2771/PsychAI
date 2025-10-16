
import React, { useState, useEffect, useRef } from 'react';
import { Case } from '../types';
import { MessageSquareIcon, SendIcon, LoaderIcon } from './Icons';
import { geminiService } from '../services/geminiService';

interface ChatAssistantProps {
    activeCase: Case | null;
}

interface Message {
    role: 'user' | 'ai';
    content: string;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ activeCase }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textAreaRef = useRef<HTMLTextAreaElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);
    
    useEffect(() => {
        // Reset chat when the active case changes
        if (activeCase) {
            setMessages([{
                role: 'ai',
                content: `Chat activated for ${activeCase.candidate_name}. Ask me anything about the case content.`
            }]);
        } else {
            setMessages([{
                role: 'ai',
                content: 'Select a case to activate the assistant.'
            }]);
        }
    }, [activeCase]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
        // Auto-resize textarea
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !activeCase || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // Prepare context from documents and transcripts
        let context = `Case for: ${activeCase.candidate_name}\n\n`;
        activeCase.documents.forEach(doc => {
            if(doc.extracted_text) {
                context += `--- Document: ${doc.file_name} ---\n${doc.extracted_text}\n\n`;
            }
        });
        activeCase.media.forEach(med => {
             if(med.transcript_json?.content) {
                context += `--- Transcript: ${med.file_name} ---\n${med.transcript_json.content}\n\n`;
            }
        });

        try {
            const stream = await geminiService.getChatResponseStream(input, context);
            
            let aiResponse = '';
            setMessages(prev => [...prev, { role: 'ai', content: '' }]);

            for await (const chunk of stream) {
                const chunkText = chunk.text;
                aiResponse += chunkText;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].content = aiResponse;
                    return newMessages;
                });
            }

        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'ai', content: 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setIsLoading(false);
            if (textAreaRef.current) {
               textAreaRef.current.style.height = 'auto';
               textAreaRef.current.focus();
            }
        }
    };
    
    return (
        <aside className="ai-chat-panel">
            <div className="chat-header">
                <h3><MessageSquareIcon className="inline h-5 w-5" /> AI Assistant</h3>
            </div>
            <div className="chat-messages" id="chatMessagesContainer">
                {messages.map((msg, index) => (
                    <div key={index} className={`message-wrapper ${msg.role === 'user' ? 'user' : 'ai'}`}>
                        <div className="message">
                            <p>{msg.content}</p>
                            {isLoading && msg.role === 'ai' && index === messages.length -1 && <span className="streaming-cursor"></span>}
                        </div>
                    </div>
                ))}
                 <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="chat-input-area">
                <textarea
                    ref={textAreaRef}
                    value={input}
                    onChange={handleInputChange}
                    placeholder="Ask a question..."
                    rows={1}
                    disabled={!activeCase || isLoading}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            handleSubmit(e);
                        }
                    }}
                />
                <button type="submit" disabled={!activeCase || isLoading || !input.trim()}>
                    {isLoading ? <LoaderIcon className="h-5 w-5" /> : <SendIcon className="h-5 w-5" />}
                </button>
            </form>
        </aside>
    );
};

export default ChatAssistant;
