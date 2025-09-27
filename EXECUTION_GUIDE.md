# AI CropYield - Project Execution Guide

This guide provides step-by-step instructions for running the AI CropYield project on your local machine, including testing all key features.

## Prerequisites

Before running the project, ensure you have:

1. Node.js (version 16+)
2. MongoDB installed locally or access to a MongoDB instance
3. Required API keys (placeholder values provided for testing)

## Setting Up the Environment

### Step 1: MongoDB Configuration

Start MongoDB:

```bash
# For Windows (if installed as a service)
# Verify MongoDB is running
sc query MongoDB

# Start MongoDB if not running
net start MongoDB

# Alternative: Run MongoDB directly (adjust path as needed)
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe" --dbpath="C:\data\db"
```

### Step 2: Server Environment Variables

Create a `.env` file in the `/server` directory with:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/cropYieldDB
JWT_SECRET=test_secret_key_for_development
JWT_EXPIRE=30d
WEATHER_API_KEY=placeholder_for_testing
```

For production, replace placeholders with actual API keys.

## Running the Project

### Step 1: Start the Backend Server

```bash
# Navigate to server directory
cd server

# Install dependencies if not already installed
npm install

# Start the development server
npm run dev
```

Expected output:
```
MongoDB Connected
Server running on port 5000
```

### Step 2: Start the Frontend Application

Open a new terminal:

```bash
# Navigate to project root (if in server directory)
cd ..

# Install dependencies if not already installed
npm install

# Start the development server
npm run dev
```

The application should automatically open in your browser at: http://localhost:5173

## Testing Key Features

### 1. User Registration and Login

1. Click "Sign Up" on the homepage
2. Create a new account with:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
3. After registration, log in with your credentials

### 2. Create a Farm

1. Navigate to "Farms" section
2. Click "Add New Farm"
3. Enter farm details:
   - Name: Test Farm
   - Location: Karnataka
   - Area: 5
   - Soil Type: Red Soil

### 3. Test Crop Yield Prediction (Online Mode)

1. Navigate to "Predict" page
2. Complete the form:
   - Select a crop (e.g., Rice)
   - Select a season (e.g., Kharif)
   - Enter location (e.g., Karnataka)
   - Enable "Auto-fetch Environmental Data"
   - Enter area: 5
3. Click "Get AI Prediction & Advisory"
4. Review results showing yield prediction and recommendations

### 4. Test Offline Functionality

1. Disable your internet connection (turn off Wi-Fi or disconnect Ethernet)
2. Navigate to "Predict" page again
3. Complete the prediction form (this time, you'll need to manually enter environmental data)
4. Submit the form
5. Verify prediction works offline
6. Check that a notification appears indicating offline mode
7. Turn your internet back on and observe the sync notification

### 5. View Prediction History

1. Navigate to "History" or "Dashboard"
2. View your saved predictions
3. Check that your offline prediction has been synced with the server

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Verify MongoDB is running: `sc query MongoDB`
   - Check MONGODB_URI in your .env file
   - Try connecting with MongoDB Compass to confirm database access

2. **API Error (Weather/Soil Data)**
   - For development testing, the app will use fallback data if APIs fail
   - Check the browser console for specific errors
   - Verify API keys in .env file (for production)

3. **Offline Mode Issues**
   - Ensure IndexedDB is enabled in your browser
   - Check browser console for storage-related errors
   - Clear browser data and try again if sync is not working

4. **Form Submission Errors**
   - Ensure all required fields are filled
   - Check browser console for validation errors

5. **Port Conflicts**
   - If port 5000 is in use, modify PORT in .env file
   - If port 5173 is in use, Vite will automatically suggest an alternative

## Next Steps

### Deployment Preparation

1. **Backend**
   - Update API keys in .env with real production keys
   - Set NODE_ENV=production
   - Deploy to a Node.js hosting service (Heroku, Render, AWS)

2. **Frontend**
   - Build for production: `npm run build`
   - Deploy to a static hosting service (Netlify, Vercel)

3. **Database**
   - Set up MongoDB Atlas for production
   - Update connection string in production environment

### Adding Real Data

For a production-ready application:

1. Import real crop data for different regions of India
2. Update the prediction algorithm with trained ML models
3. Connect to real weather APIs with paid subscriptions for better accuracy

## Conclusion

Your AI CropYield application should now be fully functional with:
- User authentication
- Farm management
- Online/offline crop yield predictions
- Environmental data integration
- Data persistence and synchronization

For further assistance, check the code documentation or refer to the individual component files for detailed implementation details.