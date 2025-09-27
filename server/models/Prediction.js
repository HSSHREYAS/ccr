import mongoose from 'mongoose';

const PredictionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  farm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm'
  },
  cropType: {
    type: String,
    required: [true, 'Please add a crop type'],
    enum: ['Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Other']
  },
  conditions: {
    location: {
      type: String,
      required: [true, 'Please specify the location']
    },
    season: {
      type: String,
      required: [true, 'Please specify the growing season'],
      enum: ['Kharif (Monsoon)', 'Rabi (Winter)', 'Zaid (Summer)']
    },
    rainfall: {
      type: Number,
      required: [true, 'Please add rainfall data in mm']
    },
    temperature: {
      type: Number,
      required: [true, 'Please add average temperature in °C']
    },
    humidity: {
      type: Number,
      required: [true, 'Please add humidity percentage']
    },
    soilPh: {
      type: Number,
      required: [true, 'Please add soil pH level']
    },
    area: {
      type: Number,
      required: [true, 'Please add cultivation area in hectares']
    }
  },
  results: {
    yieldPerHectare: {
      type: Number,
      required: true
    },
    totalProduction: {
      type: Number,
      required: true
    },
    confidence: {
      type: Number,
      required: true
    },
    riskLevel: {
      type: String,
      enum: ['low', 'moderate', 'high'],
      required: true
    },
    riskColor: {
      type: String,
      enum: ['success', 'warning', 'destructive'],
      required: true
    },
    weatherScore: {
      type: Number,
      required: true
    },
    soilScore: {
      type: Number,
      required: true
    },
    recommendations: [
      {
        type: {
          type: String,
          enum: ['success', 'warning', 'info']
        },
        title: String,
        text: String
      }
    ]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
PredictionSchema.index({ user: 1, createdAt: -1 });
PredictionSchema.index({ farm: 1, createdAt: -1 });

export default mongoose.model('Prediction', PredictionSchema);