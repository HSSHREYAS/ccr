# AI CropYield - API Integration Guide

This document outlines the API integration points in the AI CropYield application, explaining how and where the application integrates with external APIs to fetch environmental data based on location.

## API Integration Overview

The AI CropYield application integrates with several external APIs to provide:

1. **Weather Data**: Rainfall, temperature, humidity based on location
2. **Soil Data**: Soil pH and composition based on region
3. **Geocoding**: Converting location names to coordinates

## Frontend API Client

The frontend uses an API client (`src/lib/api.ts`) that handles:

- Communication with the backend server
- Authentication with JWT tokens
- Request/response processing
- Error handling

## Backend Services

The backend provides several services that integrate with external APIs:

### 1. Location Service (`server/services/locationService.js`)

**Purpose**: Geocodes location names into coordinates and fetches comprehensive environmental data.

**Endpoints**:
- `geocodeLocation(locationName)`: Converts a location name to coordinates
- `getEnvironmentalData(locationName)`: Gets complete environmental data for a location

**External API Used**:
- OpenStreetMap Nominatim API for geocoding
  - No API key required
  - Requests are rate-limited and cached

**Example Usage**:
```javascript
// Get environmental data including coordinates, weather, and soil
const environmentalData = await getEnvironmentalData('Karnataka');
```

### 2. Weather Service (`server/services/weatherService.js`)

**Purpose**: Fetches weather data based on coordinates.

**Endpoints**:
- `fetchWeatherData(latitude, longitude)`: Gets weather data for specific coordinates

**External API Used**:
- OpenWeatherMap API
  - Requires API key in `.env` as `WEATHER_API_KEY`
  - Data includes temperature, humidity, rainfall

**Example Usage**:
```javascript
// Get weather data for coordinates
const weatherData = await fetchWeatherData(12.9716, 77.5946);
```

### 3. Soil Service (`server/services/soilService.js`)

**Purpose**: Fetches soil data based on region.

**Endpoints**:
- `fetchSoilData(state, district)`: Gets soil data for a specific region

**External API Used**:
- Custom soil database API (placeholder in development)
  - Will integrate with ISRIC SoilGrids or similar in production
  - Data includes soil pH, texture, and nutrient levels

**Example Usage**:
```javascript
// Get soil data for a state and district
const soilData = await fetchSoilData('Karnataka', 'Bangalore Rural');
```

## API Routes

The backend exposes these API integration points through the following routes:

### Environment API Routes (`server/routes/environment.js`)

1. `GET /api/environment/:location`
   - Gets comprehensive environmental data for a location
   - Combines weather, soil, and geocoding data
   - Returns: location details, weather data, soil data

2. `GET /api/environment/weather/coordinates?lat=<lat>&lng=<lng>`
   - Gets weather data for specific coordinates
   - Returns: temperature, humidity, rainfall, and forecasts

3. `GET /api/environment/soil/region?state=<state>&district=<district>`
   - Gets soil data for a specific region
   - Returns: soil pH, texture, and other properties

## Frontend Integration

The frontend integrates these APIs in several key components:

### 1. Prediction Form (`src/pages/PredictWithAPI.tsx`)

- Uses the API client to fetch environmental data when:
  - A location is entered or selected
  - The user toggles "Auto-fetch Environmental Data" on
  - The user clicks "Refresh Data"

- Integration points:
  - `fetchEnvironmentalData(location)`: Fetches all environmental data for a location
  - `getCurrentLocation()`: Gets the user's current location and fetches its environmental data

### 2. Enhanced Location Service (`src/lib/enhanced-location-service.ts`)

- Extends the basic location functionality with:
  - Browser geolocation integration
  - Reverse geocoding
  - Historical location tracking

### 3. Sync Manager (`src/lib/sync-manager.ts`)

- Manages offline/online synchronization:
  - Stores API requests when offline
  - Resynchronizes with the backend when online
  - Handles conflict resolution

## Example Integration Flow

1. User selects a location in the prediction form
2. Frontend makes API call: `environmentAPI.getEnvironmentalData(location)`
3. Backend receives request at: `GET /api/environment/:location`
4. `locationService.js` geocodes the location using OpenStreetMap
5. Parallel requests fetch weather and soil data
6. Combined data is returned to the frontend
7. Prediction form auto-fills with the retrieved environmental data

## API Fallback Strategy

The application implements fallbacks for API failures:

1. **Cached Data**: The backend caches API responses (12-hour TTL) to:
   - Reduce API calls
   - Provide data during temporary API outages
   - Improve response time

2. **Default Values**: When APIs fail, the system uses:
   - Regional averages based on historical data
   - Seasonal norms for the specified crop
   - Conservative estimates (to prevent overestimation)

3. **Manual Override**: Users can always manually enter values if:
   - APIs are unavailable
   - Users have more accurate local data
   - Auto-fetched data doesn't match local conditions

## Adding New API Integrations

To add a new API integration:

1. Create a new service in `server/services/`
2. Add environment variables in `.env` for any API keys
3. Add new routes in `server/routes/` to expose the API
4. Update the frontend API client in `src/lib/api.ts`
5. Integrate the new functionality in the appropriate frontend components

## API Security Considerations

The application follows these API security best practices:

1. API keys are stored server-side only (in `.env`)
2. All external API requests are made through the backend
3. Responses are sanitized before being sent to the frontend
4. Rate limiting is implemented for public-facing endpoints
5. All API responses are cached to reduce external API calls

## Monitoring and Debugging

API integrations can be monitored and debugged through:

1. Server logs (showing all API requests and responses)
2. Browser console (for frontend API client activity)
3. Network tab in browser dev tools (to inspect API calls)

## API Integration Testing

To test API integrations:

1. Use the placeholder API keys in development
2. Monitor the network tab in browser dev tools
3. Try different locations to test geocoding accuracy
4. Toggle between online and offline mode to test fallbacks