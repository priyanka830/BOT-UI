// BotUI.js

import React, { useState } from 'react';
import './BotUI.css'; 
import logo from '../src/images/oracle-logo.png';

const BotUI = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your Oracle IQ Assistant. How can I help you today?", sender: 'bot' },
  ]);
  const [input, setInput] = useState('');

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (input.trim() === '') return;

    // 1. Add user message
    const newUserMessage = { id: messages.length + 1, text: input, sender: 'user' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setInput('');

    // 2. Simulate bot response (Replace this with your actual bot API call)
    setTimeout(() => {
      const botResponse = {
        id: messages.length + 2,
        text: 'Hello how can I help you today?',  
        sender: 'bot',
      };
      setMessages((prevMessages) => [...prevMessages, botResponse]);
    }, 1000);
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        <img
          src={logo} 
          alt="Oracle Logo"
          className="oracle-logo"
        />
        <h2>Oracle-IQ Assist</h2>
      </header>

      {/* Message Window */}
      <div className="messages-window">
        {messages.map((message) => (
          <div key={message.id} className={`message-bubble ${message.sender}`}>
            {message.text}
          </div>
        ))}
      </div>

      {/* Input Form */}
      <form className="input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          aria-label="User input"
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default BotUI;