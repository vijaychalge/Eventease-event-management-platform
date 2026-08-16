import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a service title'],
      trim: true,
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please provide a service category'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a short description'],
    },
    features: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      required: [true, 'Please provide an image URL'],
    },
    icon: {
      type: String,
      default: 'Sparkles',
    },
    startingPrice: {
      type: Number,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
export default Service;
