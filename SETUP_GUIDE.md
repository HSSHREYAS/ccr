# AI CropYield - Project Setup Guide

This guide provides instructions on how to set up and run the AI CropYield project.

## Project Overview

The AI CropYield is a smart farming assistant that helps farmers predict crop yields, get environmental data via API, and manage farms with offline-first capabilities. The project consists of:

- React/TypeScript frontend with Vite
- Node.js/Express backend with MongoDB
- API integrations for weather, soil, and location services

## Prerequisites

- Node.js (v16+)
- MongoDB (local or cloud instance)
- NPM or Yarn package manager

## Setup Instructions

### Step 1: Setting up Environment Variables

Create a `.env` file in the `server` directory with the following content:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/cropYieldDB
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
WEATHER_API_KEY=your_weather_api_key_here
```

Replace placeholders with your actual API keys and secrets. You can obtain:
- Weather API key from [OpenWeatherMap](https://openweathermap.org/api)

### Step 2: Starting MongoDB

Ensure MongoDB is running on your system:

```bash
# For Windows, if installed as a service, it should be running
# You can check with:
sc query MongoDB

# If not running, start the MongoDB service:
net start MongoDB

# For a local MongoDB instance, you might need to run:
"C:\Program Files\MongoDB\Server\<version>\bin\mongod.exe" --dbpath="C:\data\db"
```

### Step 3: Backend Setup

```bash
# Navigate to the server directory
cd server

# Install backend dependencies
npm install

# Start the backend server
npm run dev
```

The backend should start on port 5000 (or the port specified in your .env file).

### Step 4: Frontend Setup

```bash
# Navigate back to the project root
cd ..

# Install frontend dependencies
npm install

# Start the frontend development server
npm run dev
```

The frontend should start on port 5173 and open in your browser automatically.

## Verifying Your Setup

1. The backend should display:
   ```
   MongoDB Connected
   Server running on port 5000
   ```

2. The frontend should be accessible at: `http://localhost:5173`

3. You should be able to:
   - Create an account/login
   - Add farms
   - Make predictions using API data
   - Use the app offline

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Check if MongoDB is running
   - Verify your MONGODB_URI in the .env file
   - Ensure network access if using MongoDB Atlas

2. **API Integration Issues**
   - Verify API keys in .env file
   - Check network access to external APIs
   - Look for CORS issues in browser console

3. **Port Already in Use**
   - Change the PORT value in .env
   - Check for other applications using the same port

4. **Node.js Version Compatibility**
   - Ensure you're using Node.js v16 or higher
   - Run `node -v` to check your version

## Project Structure Overview

### Frontend (React/TypeScript)
- `src/components`: UI components including specialized farming tools
- `src/pages`: Main application pages
- `src/lib`: Utility functions and API clients
- `src/hooks`: Custom React hooks for state management

### Backend (Node.js/Express)
- `server/routes`: API endpoints
- `server/models`: MongoDB schemas
- `server/services`: External API integration
- `server/middleware`: Authentication and validation

## Next Steps

1. **Customize API Integrations**:
   - Update the API keys in your .env file
   - Modify the API integration services if needed

2. **Add Real Farm Data**:
   - Populate the database with actual crop data
   - Test predictions with real environmental conditions

3. **Deploy**:
   - Deploy backend to a service like Heroku, Render, or AWS
   - Deploy frontend to Vercel, Netlify, or similar
   - Set up MongoDB Atlas for production database

## Notes

- The application uses JWT for authentication
- Offline functionality is managed through service workers and IndexedDB
- Environmental data is fetched automatically based on location
- All data is synced when online connectivity is restored

For more detailed information, refer to the documentation in the project files and code comments.