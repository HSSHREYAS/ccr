import mongoose from 'mongoose';

const FarmSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a farm name'],
    trim: true
  },
  location: {
    state: {
      type: String,
      required: [true, 'Please add a state']
    },
    district: {
      type: String
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  area: {
    type: Number,
    required: [true, 'Please add farm area in hectares']
  },
  soilType: {
    type: String,
    enum: ['Alluvial', 'Black', 'Red', 'Laterite', 'Mountain', 'Desert', 'Other'],
    default: 'Other'
  },
  soilPh: {
    type: Number,
    min: 0,
    max: 14
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the 'updatedAt' field on save
FarmSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('Farm', FarmSchema);