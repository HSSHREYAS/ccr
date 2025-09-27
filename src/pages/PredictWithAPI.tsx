// This file modifies the Predict.tsx component to integrate with the backend APIs

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  Brain, Sprout, BarChart3, HelpCircle, Lightbulb, 
  TrendingUp, Locate, CloudRain
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { environmentAPI, cropsAPI } from "@/lib/api";
import { Switch } from "@/components/ui/switch";
import { useEffect } from "react";

interface PredictionForm {
  cropType: string;
  location: string;
  season: string;
  rainfall: string;
  temperature: string;
  humidity: string;
  soilPh: string;
  area: string;
  useApi: boolean;
}

interface CropOption {
  _id: string;
  name: string;
  seasons: string[];
}

const Predict = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [crops, setCrops] = useState<CropOption[]>([]);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [fetchingEnvironmental, setFetchingEnvironmental] = useState(false);
  
  const [formData, setFormData] = useState<PredictionForm>({
    cropType: "",
    location: "",
    season: "",
    rainfall: "",
    temperature: "",
    humidity: "",
    soilPh: "",
    area: "",
    useApi: true
  });

  // Fetch available crops from the API
  useEffect(() => {
    const loadCrops = async () => {
      try {
        // Use local data if API fetch fails
        const defaultCrops = [
          { _id: "1", name: "Rice", seasons: ["Kharif"] },
          { _id: "2", name: "Wheat", seasons: ["Rabi"] },
          { _id: "3", name: "Maize", seasons: ["Kharif", "Rabi"] },
          { _id: "4", name: "Cotton", seasons: ["Kharif"] },
          { _id: "5", name: "Sugarcane", seasons: ["All Year"] }
        ];
        
        try {
          const response = await cropsAPI.getAllCrops();
          if (response.crops && response.crops.length > 0) {
            setCrops(response.crops);
          } else {
            setCrops(defaultCrops);
          }
        } catch (error) {
          console.error("Error fetching crops:", error);
          setCrops(defaultCrops);
        }
      } catch (error) {
        console.error("Error in crop loading:", error);
      }
    };

    loadCrops();
  }, []);

  const seasons = [
    "Kharif",
    "Rabi",
    "Zaid",
    "All Year"
  ];

  const handleInputChange = (field: keyof PredictionForm, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Get current location using browser geolocation
  const getCurrentLocation = async () => {
    setFetchingLocation(true);
    
    try {
      const position: GeolocationPosition = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        });
      });
      
      const { latitude, longitude } = position.coords;
      
      // Use a reverse geocoding service (using OpenStreetMap Nominatim)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
        { headers: { 'User-Agent': 'CropYieldApp/1.0' } }
      );
      
      const data = await response.json();
      
      // Extract state from address
      const state = data.address.state || data.address.county || '';
      
      if (state) {
        setFormData(prev => ({
          ...prev,
          location: state
        }));
        
        // If API mode is enabled, fetch environmental data
        if (formData.useApi) {
          fetchEnvironmentalData(state);
        }
      }
    } catch (error) {
      console.error("Error getting location:", error);
      toast({
        title: "Location Error",
        description: "Could not retrieve your current location. Please enter it manually.",
        variant: "destructive"
      });
    } finally {
      setFetchingLocation(false);
    }
  };

  // Fetch environmental data from API
  const fetchEnvironmentalData = async (location: string) => {
    if (!location) return;
    
    setFetchingEnvironmental(true);
    
    try {
      const response = await environmentAPI.getEnvironmentalData(location);
      
      if (response.environmentalData) {
        const { weather, soil } = response.environmentalData;
        
        setFormData(prev => ({
          ...prev,
          rainfall: weather.rainfall ? weather.rainfall.toString() : prev.rainfall,
          temperature: weather.temperature ? weather.temperature.toString() : prev.temperature,
          humidity: weather.humidity ? weather.humidity.toString() : prev.humidity,
          soilPh: soil.pH ? soil.pH.toString() : prev.soilPh
        }));
        
        toast({
          title: "Data Retrieved",
          description: `Environmental data for ${location} has been loaded.`,
          variant: "default"
        });
      }
    } catch (error) {
      console.error("Error fetching environmental data:", error);
      toast({
        title: "Data Error",
        description: "Could not retrieve environmental data. Please enter values manually.",
        variant: "destructive"
      });
    } finally {
      setFetchingEnvironmental(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const requiredFields = ['cropType', 'location', 'season', 'area'];
    const missingFields = requiredFields.filter(field => !formData[field as keyof PredictionForm]);
    
    if (missingFields.length > 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields: " + missingFields.join(', '),
        variant: "destructive"
      });
      return;
    }
    
    // If API mode is off, validate environmental fields
    if (!formData.useApi) {
      const environmentalFields = ['rainfall', 'temperature', 'humidity', 'soilPh'];
      const missingEnvFields = environmentalFields.filter(field => !formData[field as keyof PredictionForm]);
      
      if (missingEnvFields.length > 0) {
        toast({
          title: "Missing Environmental Data",
          description: "Please fill in all environmental fields or enable API mode.",
          variant: "destructive"
        });
        return;
      }
    }

    setIsLoading(true);
    
    try {
      // If API mode is on but we don't have environmental data, fetch it now
      if (formData.useApi && (!formData.rainfall || !formData.temperature || !formData.humidity || !formData.soilPh)) {
        await fetchEnvironmentalData(formData.location);
      }
      
      // Process the submission (in a real app, send to backend API)
      // For now, navigate to results with form data
      navigate("/results", { 
        state: {
          ...formData,
          season: formData.season.split(' ')[0], // Extract season name without description
          rainfall: parseFloat(formData.rainfall || "0"),
          temperature: parseFloat(formData.temperature || "0"),
          humidity: parseFloat(formData.humidity || "0"),
          soilPh: parseFloat(formData.soilPh || "0"),
          area: parseFloat(formData.area || "0")
        } 
      });
    } catch (error) {
      console.error("Error processing form:", error);
      toast({
        title: "Submission Error",
        description: "An error occurred while processing your request. Please try again.",
        variant: "destructive"
      });
      setIsLoading(false);
    }
  };

  // Toggle API mode
  const handleApiToggle = (checked: boolean) => {
    handleInputChange("useApi", checked);
    
    // If toggling to API mode and we have a location, fetch environmental data
    if (checked && formData.location) {
      fetchEnvironmentalData(formData.location);
    }
  };

  const features = [
    {
      icon: Brain,
      title: "AI Analysis",
      description: "Our advanced ML models process your data with 95% accuracy"
    },
    {
      icon: Sprout,
      title: "Smart Advisory",
      description: "Get personalized recommendations for better yields"
    },
    {
      icon: BarChart3,
      title: "Risk Assessment",
      description: "Weather, pest, and market risk analysis included"
    }
  ];

  const fieldHelp = {
    cropType: "Select your primary crop. Each crop has specific growing requirements and market dynamics.",
    location: "Enter your state or region. This affects weather patterns and soil conditions.",
    season: "Choose growing season: Kharif (monsoon), Rabi (winter), or Zaid (summer).",
    rainfall: "Annual rainfall in millimeters. Check local meteorological data for accuracy.",
    temperature: "Average temperature during growing season in Celsius.",
    humidity: "Relative humidity percentage. Important for pest and disease risk assessment.",
    soilPh: "Soil pH level (6.0-8.0 typical range). Get soil tested for accurate results.",
    area: "Cultivation area in hectares. Used to calculate total production estimates."
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="section-padding py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-up">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Crop Yield Prediction
            </h1>
            <p className="text-xl text-muted-foreground">
              Enter your farming parameters to get AI-powered yield predictions
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <Card className="card-agricultural animate-slide-in-right">
                <CardHeader>
                  <CardTitle className="flex items-center text-2xl">
                    <Brain className="w-6 h-6 mr-3 text-primary" />
                    Prediction Parameters
                  </CardTitle>
                  <CardDescription>
                    Provide accurate information for the best yield predictions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* API Mode Toggle */}
                    <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <div>
                        <h3 className="font-medium flex items-center">
                          <CloudRain className="w-5 h-5 mr-2 text-primary" />
                          Auto-fetch Environmental Data
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Get rainfall, temperature, humidity and soil pH automatically
                        </p>
                      </div>
                      <Switch 
                        checked={formData.useApi}
                        onCheckedChange={handleApiToggle}
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Crop Type */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Label htmlFor="cropType" className="text-base font-medium">
                            Crop Type *
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <HelpCircle className="w-4 h-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{fieldHelp.cropType}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Select onValueChange={(value) => handleInputChange("cropType", value)}>
                          <SelectTrigger className="input-field">
                            <SelectValue placeholder="Select crop type" />
                          </SelectTrigger>
                          <SelectContent>
                            {crops.map((crop) => (
                              <SelectItem key={crop._id} value={crop.name}>
                                {crop.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Location */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Label htmlFor="location" className="text-base font-medium">
                            Location/State *
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <HelpCircle className="w-4 h-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{fieldHelp.location}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <div className="flex gap-2">
                          <Input
                            id="location"
                            placeholder="e.g., Punjab, Maharashtra"
                            value={formData.location}
                            onChange={(e) => handleInputChange("location", e.target.value)}
                            className="input-field flex-1"
                          />
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={getCurrentLocation}
                            disabled={fetchingLocation}
                            className="flex-shrink-0"
                            title="Get current location"
                          >
                            <Locate className={`w-4 h-4 ${fetchingLocation ? 'animate-spin' : ''}`} />
                          </Button>
                        </div>
                      </div>

                      {/* Season */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Label htmlFor="season" className="text-base font-medium">
                            Growing Season *
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <HelpCircle className="w-4 h-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{fieldHelp.season}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Select onValueChange={(value) => handleInputChange("season", value)}>
                          <SelectTrigger className="input-field">
                            <SelectValue placeholder="Select season" />
                          </SelectTrigger>
                          <SelectContent>
                            {seasons.map((season) => (
                              <SelectItem key={season} value={season}>
                                {season}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Area */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Label htmlFor="area" className="text-base font-medium">
                            Cultivation Area (hectares) *
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <HelpCircle className="w-4 h-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">{fieldHelp.area}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Input
                          id="area"
                          type="number"
                          step="0.1"
                          placeholder="e.g., 10.5"
                          value={formData.area}
                          onChange={(e) => handleInputChange("area", e.target.value)}
                          className="input-field"
                        />
                      </div>
                    </div>

                    {/* Environmental Data Section */}
                    <div className={`p-4 rounded-lg border ${formData.useApi ? 'bg-muted/50' : 'bg-background'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium">Environmental Parameters</h3>
                        {formData.useApi && formData.location && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={fetchingEnvironmental}
                            onClick={() => fetchEnvironmentalData(formData.location)}
                            className="text-xs"
                          >
                            {fetchingEnvironmental ? (
                              <div className="flex items-center">
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary mr-2" />
                                Loading...
                              </div>
                            ) : (
                              <div className="flex items-center">
                                <CloudRain className="w-3 h-3 mr-2" />
                                Refresh Data
                              </div>
                            )}
                          </Button>
                        )}
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Rainfall */}
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Label htmlFor="rainfall" className="text-base font-medium">
                              Annual Rainfall (mm) {!formData.useApi && '*'}
                            </Label>
                            <Tooltip>
                              <TooltipTrigger>
                                <HelpCircle className="w-4 h-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs">{fieldHelp.rainfall}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Input
                            id="rainfall"
                            type="number"
                            placeholder={formData.useApi ? "Auto-fetched" : "e.g., 1200"}
                            value={formData.rainfall}
                            onChange={(e) => handleInputChange("rainfall", e.target.value)}
                            className="input-field"
                            disabled={formData.useApi}
                          />
                        </div>

                        {/* Temperature */}
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Label htmlFor="temperature" className="text-base font-medium">
                              Average Temperature (°C) {!formData.useApi && '*'}
                            </Label>
                            <Tooltip>
                              <TooltipTrigger>
                                <HelpCircle className="w-4 h-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs">{fieldHelp.temperature}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Input
                            id="temperature"
                            type="number"
                            step="0.1"
                            placeholder={formData.useApi ? "Auto-fetched" : "e.g., 25.5"}
                            value={formData.temperature}
                            onChange={(e) => handleInputChange("temperature", e.target.value)}
                            className="input-field"
                            disabled={formData.useApi}
                          />
                        </div>

                        {/* Humidity */}
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Label htmlFor="humidity" className="text-base font-medium">
                              Humidity (%) {!formData.useApi && '*'}
                            </Label>
                            <Tooltip>
                              <TooltipTrigger>
                                <HelpCircle className="w-4 h-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs">{fieldHelp.humidity}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Input
                            id="humidity"
                            type="number"
                            placeholder={formData.useApi ? "Auto-fetched" : "e.g., 75"}
                            value={formData.humidity}
                            onChange={(e) => handleInputChange("humidity", e.target.value)}
                            className="input-field"
                            disabled={formData.useApi}
                          />
                        </div>

                        {/* Soil pH */}
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Label htmlFor="soilPh" className="text-base font-medium">
                              Soil pH {!formData.useApi && '*'}
                            </Label>
                            <Tooltip>
                              <TooltipTrigger>
                                <HelpCircle className="w-4 h-4 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="max-w-xs">{fieldHelp.soilPh}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Input
                            id="soilPh"
                            type="number"
                            step="0.1"
                            placeholder={formData.useApi ? "Auto-fetched" : "e.g., 6.8"}
                            value={formData.soilPh}
                            onChange={(e) => handleInputChange("soilPh", e.target.value)}
                            className="input-field"
                            disabled={formData.useApi}
                          />
                        </div>
                      </div>

                      {formData.useApi && (
                        <p className="text-sm text-muted-foreground mt-4">
                          <span className="italic">These values will be auto-fetched based on your location.</span>
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="btn-primary w-full py-4 text-lg font-semibold"
                    >
                      {isLoading ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3" />
                          Analyzing Data...
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Brain className="w-5 h-5 mr-3" />
                          Get AI Prediction & Advisory
                        </div>
                      )}
                    </Button>

                    {/* Help Tips */}
                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center mb-3">
                        <Lightbulb className="w-5 h-5 text-blue-600 mr-2" />
                        <h4 className="font-semibold text-blue-800">Pro Tips for Better Predictions</h4>
                      </div>
                      <div className="grid md:grid-cols-2 gap-3 text-sm text-blue-700">
                        <div className="flex items-start">
                          <TrendingUp className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" />
                          <span>Enable auto-fetch for real-time data</span>
                        </div>
                        <div className="flex items-start">
                          <TrendingUp className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" />
                          <span>Use your precise location for accuracy</span>
                        </div>
                        <div className="flex items-start">
                          <TrendingUp className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" />
                          <span>Results are stored for offline access</span>
                        </div>
                        <div className="flex items-start">
                          <TrendingUp className="w-4 h-4 mt-0.5 mr-2 flex-shrink-0" />
                          <span>Create an account to save your farms</span>
                        </div>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Features Sidebar */}
            <div className="space-y-6">
              {features.map((feature, index) => (
                <Card 
                  key={feature.title}
                  className="card-agricultural animate-slide-in-right"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <feature.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* New API Feature Card */}
              <Card className="card-agricultural animate-slide-in-right" style={{ animationDelay: "0.3s" }}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <CloudRain className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">
                        API Integration
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        Automatically fetches weather, soil, and regional data from trusted sources
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predict;