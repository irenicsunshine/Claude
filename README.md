# Claude Interface

A beautiful, modern web interface that replicates the Claude web experience using the Anthropic API.

## Features

- 🎨 **Beautiful UI**: Clean, modern interface that closely matches Claude's design
- 💬 **Real-time Streaming**: Messages stream in real-time just like the official Claude interface
- 📱 **Responsive Design**: Works perfectly on desktop and mobile devices
- 🔄 **Conversation History**: Maintains context throughout your conversation
- ⚡ **Fast & Lightweight**: Built with vanilla JavaScript for optimal performance
- 🎯 **Simple Setup**: Easy to configure and deploy

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Key

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=your_anthropic_api_key_here
PORT=3000
```

### 3. Run the Application

```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

### 4. Open in Browser

Navigate to `http://localhost:3000` in your web browser.

## Project Structure

```
claude-interface/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # Beautiful CSS styling
│   └── script.js       # Frontend JavaScript
├── server.js           # Express server with Anthropic API integration
├── package.json        # Node.js dependencies
├── .env.example        # Environment variables template
└── README.md          # This file
```

## API Endpoints

- `GET /` - Serves the main interface
- `POST /api/chat` - Handles chat messages with streaming responses
- `GET /api/health` - Health check endpoint

## Features Included

- **Streaming Responses**: Real-time message streaming
- **Message History**: Conversation context is maintained
- **Typing Indicators**: Shows when Claude is thinking
- **Character Counter**: Displays message length
- **Auto-resize Input**: Input field grows with content
- **Keyboard Shortcuts**: Enter to send, Shift+Enter for new line
- **Clear Conversation**: Reset chat history
- **Error Handling**: Graceful error messages
- **Responsive Design**: Mobile-friendly interface

## Customization

You can easily customize the interface by modifying:

- `public/styles.css` - Change colors, fonts, layout
- `public/script.js` - Add new features or modify behavior
- `server.js` - Adjust API settings or add new endpoints

## Security Notes

- Never commit your `.env` file to version control
- Keep your Anthropic API key secure
- Consider adding rate limiting for production use
- Add authentication if deploying publicly

## Troubleshooting

### Common Issues

1. **"API key not found"** - Make sure your `.env` file exists and contains your API key
2. **"Cannot connect to server"** - Ensure the server is running on the correct port
3. **"Streaming not working"** - Check your browser's developer console for errors

### Getting Your Anthropic API Key

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the key to your `.env` file

## License

MIT License - feel free to use this for your own projects!

## Contributing

Feel free to submit issues and pull requests to improve this interface.
