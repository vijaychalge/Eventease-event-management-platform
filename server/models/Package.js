import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a package name'],
      trim: true,
    },
    tier: {
      type: String,
      enum: ['Basic', 'Premium', 'Luxury', 'Custom'],
      default: 'Premium',
    },
    tagline: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Please provide package description'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide package price'],
    },
    currency: {
      type: String,
      default: '$',
    },
    duration: {
      type: String,
      default: 'Full Day Event',
    },
    eventType: {
      type: String,
      default: 'All Event Types',
    },
    features: {
      type: [String],
      required: true,
      default: [],
    },
    image: {
      type: String,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    popular: {
      type: Boolean,
      default: false,
    },
    guestRange: {
      type: String,
      default: 'Up to 150 guests',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Package = mongoose.models.Package || mongoose.model('Package', packageSchema);
export default Package;
