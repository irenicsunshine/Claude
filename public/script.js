class ClaudeInterface {
    constructor() {
        this.conversation = [];
        this.isProcessing = false;
        this.initializeElements();
        this.setupEventListeners();
    }

    initializeElements() {
        this.messagesContainer = document.getElementById('messages');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.characterCount = document.querySelector('.character-count');
    }

    setupEventListeners() {
        // Send button click
        this.sendButton.addEventListener('click', () => this.sendMessage());

        // Enter key to send (Shift+Enter for new line)
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Auto-resize textarea and update character count
        this.messageInput.addEventListener('input', () => {
            this.updateCharacterCount();
            this.autoResizeTextarea();
            this.updateSendButton();
        });

        // Initial setup
        this.updateCharacterCount();
        this.updateSendButton();
    }

    updateCharacterCount() {
        const length = this.messageInput.value.length;
        this.characterCount.textContent = `${length} / 10,000`;
        
        if (length > 9000) {
            this.characterCount.style.color = '#dc2626';
        } else if (length > 8000) {
            this.characterCount.style.color = '#d97706';
        } else {
            this.characterCount.style.color = '#9ca3af';
        }
    }

    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
    }

    updateSendButton() {
        const hasText = this.messageInput.value.trim().length > 0;
        this.sendButton.disabled = !hasText || this.isProcessing;
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || this.isProcessing) return;

        this.isProcessing = true;
        this.updateSendButton();

        // Clear welcome message if it exists
        const welcomeMessage = document.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }

        // Add user message
        this.addMessage('user', message);
        this.conversation.push({ role: 'user', content: message });

        // Clear input
        this.messageInput.value = '';
        this.updateCharacterCount();
        this.autoResizeTextarea();

        // Add typing indicator
        const typingIndicator = this.addTypingIndicator();

        try {
            // Send request to server
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    conversation: this.conversation.slice(0, -1) // Don't include the current message
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // Remove typing indicator
            typingIndicator.remove();

            // Add assistant message container
            const assistantMessage = this.addMessage('assistant', '');
            const contentDiv = assistantMessage.querySelector('.message-content');

            // Read the stream
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let assistantResponse = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                assistantResponse += chunk;
                contentDiv.textContent = assistantResponse;
                
                // Auto-scroll to bottom
                this.scrollToBottom();
            }

            // Add to conversation history
            this.conversation.push({ role: 'assistant', content: assistantResponse });

        } catch (error) {
            console.error('Error:', error);
            
            // Remove typing indicator if still present
            if (typingIndicator.parentNode) {
                typingIndicator.remove();
            }

            // Show error message
            this.addMessage('assistant', 'I apologize, but I encountered an error while processing your request. Please check your API key and try again.');
        } finally {
            this.isProcessing = false;
            this.updateSendButton();
        }
    }

    addMessage(role, content) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        const avatar = role === 'user' ? 'U' : 'C';
        const sender = role === 'user' ? 'You' : 'Claude';
        
        messageDiv.innerHTML = `
            <div class="message-header">
                <div class="message-avatar">${avatar}</div>
                <div class="message-sender">${sender}</div>
            </div>
            <div class="message-content">${this.formatContent(content)}</div>
        `;
        
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
        
        return messageDiv;
    }

    addTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message assistant';
        typingDiv.innerHTML = `
            <div class="message-header">
                <div class="message-avatar">C</div>
                <div class="message-sender">Claude</div>
            </div>
            <div class="typing-indicator">
                <div class="typing-dots">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
                <span>Thinking...</span>
            </div>
        `;
        
        this.messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
        
        return typingDiv;
    }

    formatContent(content) {
        // Basic markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/```([^`]+)```/g, '<pre><code>$1</code></pre>');
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    clearConversation() {
        this.conversation = [];
        this.messagesContainer.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                <h2>Hello! I'm Claude</h2>
                <p>I'm an AI assistant created by Anthropic. I can help you with a wide variety of tasks like analysis, math, coding, creative writing, and much more. What would you like to explore together?</p>
            </div>
        `;
    }
}

// Clear conversation function for the header button
function clearConversation() {
    if (window.claudeInterface) {
        window.claudeInterface.clearConversation();
    }
}

// Initialize the interface when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.claudeInterface = new ClaudeInterface();
});
