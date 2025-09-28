// BotUI.js

import React, { useState } from 'react';
import './BotUI.css'; 
import logo from '../src/images/oracle-logo.png';

// Define the available options
const initialProducts = ['Aconex','P6/Unifier','Opower', 'OPC', 'TPM','EW'];
const initialSeverities = ['Sev1', 'Sev2', 'Sev3'];
// NEW: Period options
const initialPeriods = ['Past 1 Month', 'Past 2 Months', 'Past 1 Year'];
// NEW: Action options
const initialActions = ['Get Count', 'Get List'];

const BotUI = () => {
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Hello! I'm your Oracle IQ Assistant. How can I help you today? Please select a product to continue.", 
      sender: 'bot', 
      type: 'text' 
    },
    {
      id: 2,
      options: initialProducts, 
      sender: 'bot',
      type: 'options' 
    }
  ]);

  const [input, setInput] = useState('');
  const [optionsSelected, setOptionsSelected] = useState(false);
  const [severitySelected, setSeveritySelected] = useState(false);
  // NEW: State for Period selection
  const [periodSelected, setPeriodSelected] = useState(false);
  
  // State to hold the user's choices for context in later messages
  const [userChoices, setUserChoices] = useState({});

  // --- NEW FUNCTION: Handle Action (Count/List) Click ---
  const handleActionClick = (action) => {
    // We don't need a specific 'actionSelected' state since this is the final step before the 'fetching' message.
    
    // 1. Add user message
    const newUserMessage = { id: messages.length + 1, text: action, sender: 'user', type: 'text' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    
    // 2. Simulate final bot response (the "Fetching" message)
    setTimeout(() => {
        const { product, severity, period } = userChoices; // Retrieve context

        const botResponse = {
            id: messages.length + 2,
            text: `${action}ing all ${severity} incidents for ${product} from the ${period}. This may take a moment...`,
            sender: 'bot',
            type: 'text'
        };
        setMessages((prevMessages) => [...prevMessages, botResponse]);
    }, 1000);
  };


  // --- NEW FUNCTION: Handle Period Click ---
  const handlePeriodClick = (period) => {
    if (periodSelected) return;

    setPeriodSelected(true);
    
    // Update context with the selected period
    setUserChoices(prev => ({ ...prev, period }));

    // 1. Add user message
    const newUserMessage = { id: messages.length + 1, text: period, sender: 'user', type: 'text' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    
    // 2. Simulate bot acknowledgment and ask for action (Count or List)
    setTimeout(() => {
        const { severity } = userChoices; // Retrieve severity context

        // Bot text message
        const botTextResponse = {
            id: messages.length + 2,
            text: `Thank you. You selected incidents from ${period}. Do you want to **Get the Count** or the **Full List** of the ${severity} incidents?`,
            sender: 'bot',
            type: 'text'
        };
        
        // Bot options message (Action: Count/List)
        const botOptionsResponse = {
            id: messages.length + 3,
            options: initialActions,
            sender: 'bot',
            type: 'action-options' // New type for final action
        };

        setMessages((prevMessages) => [...prevMessages, botTextResponse, botOptionsResponse]);
    }, 1000);
  };

  // --- UPDATED FUNCTION: Handle Severity Click ---
  const handleSeverityClick = (severity) => {
    if (severitySelected) return;

    setSeveritySelected(true);
    
    // Update context with the selected severity
    setUserChoices(prev => ({ ...prev, severity }));

    // 1. Add user message (what they clicked)
    const newUserMessage = { id: messages.length + 1, text: severity, sender: 'user', type: 'text' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    
    // 2. Simulate bot acknowledgment and ask for Period
    setTimeout(() => {
      // Bot text message
      const botTextResponse = {
        id: messages.length + 2,
        text: `Got it, you want to view **${severity}** incidents. Please select the time period you are interested in.`,
        sender: 'bot',
        type: 'text'
      };
      
      // Bot options message (Period)
      const botOptionsResponse = {
        id: messages.length + 3,
        options: initialPeriods,
        sender: 'bot',
        type: 'period-options' // New type for Period selection
      };

      setMessages((prevMessages) => [...prevMessages, botTextResponse, botOptionsResponse]);
    }, 1000);
  };


  // --- UPDATED FUNCTION: Handle Product Selection ---
  const handleOptionClick = (product) => {
    if (optionsSelected) return;

    setOptionsSelected(true);
    
    // Store the selected product
    setUserChoices({ product });

    // 1. Add user message
    const newUserMessage = { id: messages.length + 1, text: product, sender: 'user', type: 'text' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    
    // 2. Simulate bot acknowledgment and ask for severity
    setTimeout(() => {
      // Bot text message
      const botTextResponse = {
        id: messages.length + 2,
        text: `Great! You selected **${product}**. Now, select the severity level of incidents (Sev1, Sev2, Sev3) that you would like to view.`,
        sender: 'bot',
        type: 'text'
      };
      
      // Bot options message (Severity)
      const botOptionsResponse = {
        id: messages.length + 3,
        options: initialSeverities,
        sender: 'bot',
        type: 'severity-options'
      };

      setMessages((prevMessages) => [...prevMessages, botTextResponse, botOptionsResponse]);
    }, 1000);
  };

  // ... (handleSendMessage remains the same)
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (input.trim() === '') return;

    // 1. Add user message
    const newUserMessage = { id: messages.length + 1, text: input, sender: 'user', type: 'text' };
    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setInput('');

    // 2. Simulate a generic bot text response
    setTimeout(() => {
      const botResponse = {
        id: messages.length + 2,
        text: 'I received your message. How can I help you with your inquiry?',
        sender: 'bot',
        type: 'text'
      };
      setMessages((prevMessages) => [...prevMessages, botResponse]);
    }, 1000);
  };

  // --- JSX Rendering ---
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
          <div key={message.id} className={`message-wrapper ${message.sender}`}>
            
            {/* RENDER TEXT MESSAGES */}
            {message.type === 'text' && (
              <div className={`message-bubble ${message.sender}`}>
                {message.text}
              </div>
            )}

            {/* RENDER PRODUCT OPTIONS (Initial set) */}
            {message.type === 'options' && (
              <div className="options-container">
                {message.options.map((option) => (
                  <button
                    key={option}
                    className="option-button"
                    onClick={() => handleOptionClick(option)}
                    disabled={optionsSelected}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}

            {/* RENDER SEVERITY OPTIONS (Second set) */}
            {message.type === 'severity-options' && (
              <div className="options-container">
                {message.options.map((option) => (
                  <button
                    key={option}
                    className="option-button severity-button" 
                    onClick={() => handleSeverityClick(option)}
                    disabled={severitySelected}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}

            {/* RENDER PERIOD OPTIONS (Third set) */}
            {message.type === 'period-options' && (
              <div className="options-container">
                {message.options.map((option) => (
                  <button
                    key={option}
                    className="option-button period-button" 
                    onClick={() => handlePeriodClick(option)}
                    disabled={periodSelected}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
            
            {/* RENDER ACTION OPTIONS (Final set: Count/List) */}
            {message.type === 'action-options' && (
              <div className="options-container">
                {message.options.map((option) => (
                  <button
                    key={option}
                    className="option-button action-button" 
                    onClick={() => handleActionClick(option)}
                    // No disabled state needed here, as it's the final action
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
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
        <button type="submit" className="send-button">Send</button>
      </form>
    </div>
  );
};

export default BotUI;