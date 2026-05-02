# Akwaaba Bot 🇬🇭🌍

Akwaaba Bot is a comprehensive, mobile-first web application designed to be the ultimate digital travel companion for tourists visiting Ghana. It seamlessly blends AI-driven chat assistance, interactive maps, and a rich, offline-capable knowledge base covering everything from local attractions and food to culture and safety tips.

"Akwaaba" translates to "Welcome" in Akan, embodying the famous Ghanaian hospitality that this app strives to provide.

## ✨ Features

- **🤖 AI Travel Guide (Chatbot):** An interactive chat interface that uses a local knowledge base to answer questions, recommend places, and provide contextual travel information about Ghana.
- **🗺️ Interactive Map & Routing:** Built with `react-leaflet` and `leaflet-routing-machine`, users can view attractions on a map, search for locations, and get live directions from their current location to their destination.
- **📱 Mobile-First UI/UX:** A highly polished, responsive design featuring splash screens, bottom navigation, beautiful image carousels, and dark mode support.
- **📚 Rich Knowledge Base:** Categorized data covering:
  - 🏛️ **Guide & Attractions:** National parks, historical sites, and museums.
  - 🍛 **Food:** Local delicacies like Jollof, Waakye, and Banku.
  - 🚖 **Transport:** Information on Trotros, ride-hailing apps, and domestic flights.
  - 🏨 **Hotels:** Accommodations ranging from luxury resorts to budget stays.
  - 🎭 **Culture:** Etiquette, greetings, and traditional practices.
  - 🛡️ **Safety:** Emergency contacts and general safety tips for travelers.

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 + Vite
- **Styling:** Custom CSS with CSS Variables for theming (Dark/Light mode)
- **Icons:** Lucide React
- **Maps:** Leaflet & React-Leaflet
- **Routing:** Leaflet Routing Machine

### Data Pipeline
- **Python:** Custom Python parsing scripts (`parse.py`, `parse_culture.py`, etc.) are used to process raw text data (`*_raw.txt`) and convert it into structured JSON arrays stored in the `kb/` directory, which powers the AI Chatbot's matching logic.

## 📁 Project Structure

```
akwaaba_bot/
├── kb/                   # Generated JSON Knowledge Base (attractions, food, etc.)
├── public/               # Public assets (Favicon, etc.)
├── src/                  # React application source code
│   ├── assets/           # Images, SVGs, and splash screens
│   ├── App.jsx           # Main application entry and UI components
│   ├── index.css         # Global styling and CSS variables
│   ├── main.jsx          # React DOM rendering
│   └── matcher.js        # Logic for matching user queries to KB data
├── *raw.txt              # Raw text sources for the knowledge base
├── parse_*.py            # Python scripts to compile raw text into JSON
├── package.json          # Node dependencies and scripts
└── vite.config.js        # Vite configuration
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **Python** (v3.8 or higher, for updating the knowledge base)

### 1. Frontend Setup

Clone the repository and install the JavaScript dependencies:

```bash
git clone https://github.com/LexaStrong/akwaaba_bot.git
cd akwaaba_bot
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### 2. Updating the Knowledge Base

If you want to add new information to the bot, you can modify the raw text files (e.g., `food_raw.txt`, `culture_raw.txt`) and re-run the Python parsers to generate the updated JSON files.

```bash
# Example: updating the food knowledge base
python parse_food.py
```

Ensure you have basic Python installed. No external pip dependencies are required for the standard parsers as they utilize Python's built-in `json` and `re` modules.

## 🤝 Contributing

Contributions are welcome! Whether it's adding new entries to the knowledge base, improving the AI matching algorithm in `matcher.js`, or enhancing the UI, please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
