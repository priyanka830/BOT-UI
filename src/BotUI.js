import React, { useState, useEffect, useRef } from 'react'; // Import useRef
import './BotUI.css'; // For styling
import logo from '../src/images/oracle-logo.png';

// --- Simulated Data and Functions (Same as original) ---

const PRODUCTS = ['Aconex', 'P6/Unifier', 'Opower', 'OPC', 'TPM', 'EW'];

// Function to simulate backend data fetch
const getIncidentSummary = (product) => {
  // Simulate incident counts for the last period
  return {
    product,
    severity1: Math.floor(Math.random() * 5),
    severity2: Math.floor(Math.random() * 20),
    severity3: Math.floor(Math.random() * 50),
  };
};

// Function to simulate incident details
const getIncidentDetails = (product) => {
  const incDetails = [
    { inc: 'INC0001', desc: 'Critical DB connection failure', status: 'Resolved', start: '2025-09-01 10:00', severity: 1 },
    { inc: 'INC0002', desc: 'UI timeout on login page', status: 'In Progress', start: '2025-09-02 14:30', severity: 2 },
    { inc: 'INC0003', desc: 'Report generation error', status: 'New', start: '2025-09-03 09:15', severity: 3 },
    { inc: 'INC0004', desc: 'Data sync lag in Europe region', status: 'Closed', start: '2025-09-04 11:45', severity: 1 },
    { inc: 'INC0005', desc: 'Incorrect data visualization', status: 'Deferred', start: '2025-09-05 16:00', severity: 2 },
  ];
  return incDetails.map(detail => ({ ...detail, product }));
};

const BOT_AVATAR = '🤖';
const USER_AVATAR = '👤';

// --- Message Components (Same as original) ---

const Message = ({ author, text, isBot }) => (
  <div className={`message ${isBot ? 'bot' : 'user'}`}>
    <span className="avatar">{isBot ? BOT_AVATAR : USER_AVATAR}</span>
    <div className="message-content">{text}</div>
  </div>
);

const ProductSelector = ({ onSelect }) => (
  <div className="product-selector">
    <p>Please select a product:</p>
    <div className="product-buttons">
      {PRODUCTS.map(product => (
        <button key={product} onClick={() => onSelect(product)}>
          {product}
        </button>
      ))}
    </div>
  </div>
);

const IncidentList = ({ details }) => (
  <div className="incident-list">
    <h4>Recent Incidents</h4>
    <table>
      <thead>
        <tr>
          <th>INC No.</th>
          <th>Description</th>
          <th>Status</th>
          <th>Start Time</th>
          <th>Severity</th>
        </tr>
      </thead>
      <tbody>
        {details.map(inc => (
          <tr key={inc.inc}>
            <td>{inc.inc}</td>
            <td>{inc.desc}</td>
            <td>{inc.status}</td>
            <td>{inc.start}</td>
            <td><span className={`severity-${inc.severity}`}>L{inc.severity}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);


// --- Main Chat Component ---

function BotUI() {
  const [messages, setMessages] = useState([]);
  const [currentStep, setCurrentStep] = useState('PRODUCT_SELECT');
  const [selectedProduct, setSelectedProduct] = useState(null);
  // NEW: Create a ref for the messages area
  const messagesEndRef = useRef(null);

  // Function to handle auto-scrolling
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Initial bot message
  useEffect(() => {
    setMessages([{ author: 'bot', text: 'Hello! I am your Oracle-IQ-Assistant. Which product are you interested in?', isBot: true }]);
  }, []);

  // NEW: useEffect to scroll to bottom whenever messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handler to add a new message
  const addMessage = (text, isBot = false) => {
    setMessages(prev => [...prev, { author: isBot ? 'bot' : 'user', text, isBot }]);
  };

  // Function to continue the chat flow without clearing messages
  const continueInquiry = () => {
    // Only update the step and send the initial bot prompt again
    addMessage('Great! Which other product are you interested in?', true);
    setCurrentStep('PRODUCT_SELECT');
    setSelectedProduct(null); // Clear selected product state
  };

  // --- Chat Flow Logic (Same as before) ---

  const handleProductSelect = (product) => {
    setSelectedProduct(product);
    addMessage(`I'm interested in ${product}`, false);

    // Simulate API call for incident summary
    const summary = getIncidentSummary(product);
    const summaryMessage = (
      <>
        For {product} in the last period:
        <ul>
          <li>Severity L1: {summary.severity1} incidents</li>
          <li>Severity L2: {summary.severity2} incidents</li>
          <li>Severity L3: {summary.severity3} incidents</li>
        </ul>
        Do you want to list the incidents?
      </>
    );

    addMessage(summaryMessage, true);
    setCurrentStep('ASK_LIST_INCIDENTS');
  };

  const handleUserResponse = (response) => {
    addMessage(response, false);

    if (currentStep === 'ASK_LIST_INCIDENTS') {
      const lowerResponse = response.toLowerCase();
      if (lowerResponse.includes('yes') || lowerResponse.includes('list')) {
        // Simulate API call for incident details
        const details = getIncidentDetails(selectedProduct);
        addMessage(<IncidentList details={details} />, true);
      }
      // After showing details OR declining to list, ask if they want to continue
      addMessage('Is there anything else I can help you with?', true);
      setCurrentStep('ASK_FOR_CONTINUE');

    } else if (currentStep === 'ASK_FOR_CONTINUE') {
      const lowerResponse = response.toLowerCase();
      if (lowerResponse.includes('yes') || lowerResponse.includes('continue')) {
        // Continue the chat by moving to product selection
        continueInquiry();
      } else if (lowerResponse.includes('no') || lowerResponse.includes('exit') || lowerResponse.includes(`i'm good`)) {
        // Refresh the page
        addMessage('Thank you for using the Oracle-IQ-Assistant. Goodbye!', true);
        // Use a small timeout to let the farewell message display before refresh
        setTimeout(() => {
          window.location.reload();
        }, 1500);
        setCurrentStep('COMPLETE'); // Stop showing interactive input immediately
      } else {
        addMessage('Please select **Yes** to start a new inquiry or **No** to close the chat.', true);
      }
    } else if (currentStep === 'PRODUCT_SELECT') {
      // This block handles if a user types in a product instead of clicking a button
      const foundProduct = PRODUCTS.find(p => response.toLowerCase().includes(p.toLowerCase()));
      if (foundProduct) {
        handleProductSelect(foundProduct);
      } else {
        addMessage('Please use the buttons or type a valid product name from the list.', true);
      }
    }
  };

  // Render content based on the current step
  const renderInputArea = () => {
    if (currentStep === 'PRODUCT_SELECT') {
      return <ProductSelector onSelect={handleProductSelect} />;
    } else if (currentStep === 'ASK_LIST_INCIDENTS') {
      return (
        <div className="product-buttons">
          <button onClick={() => handleUserResponse('Yes, please list them.')}>Yes, List Incidents</button>
          <button onClick={() => handleUserResponse('No, thank you.')}>No, Thank You</button>
        </div>
      );
    } else if (currentStep === 'ASK_FOR_CONTINUE') {
      return (
        <div className="product-buttons">
          <button onClick={() => handleUserResponse('Yes, please continue')}>Yes, please continue</button>
          <button onClick={() => handleUserResponse(`No, I'm good`)}>No, I'm good</button>
        </div>
      );
    } else if (currentStep === 'COMPLETE') {
      // Display nothing or a disabled message after "No" and before the page refresh
      return <p style={{ textAlign: 'center', color: '#888' }}>Closing chat, Bye!...</p>;
    }

    return null;
  };
  return (
    <div className="chat-container">
      <header className="chat-header">
        <img
          src={logo}
          alt="Oracle Logo"
          className="oracle-logo"
        />
        <h2>Oracle-IQ-Assistant</h2>
      </header>

      <div className="messages-area">
        {messages.map((msg, index) => (
          <Message key={index} text={msg.text} isBot={msg.isBot} />
        ))}
        {/* NEW: Empty div with ref to mark the end of messages */}
        <div ref={messagesEndRef} />
      </div>
      <div className="input-area">
        {renderInputArea()}
      </div>
    </div>
  );
}

export default BotUI;

/* NOTE: The CSS code remains unchanged as it already handles the scrollable messages-area. */