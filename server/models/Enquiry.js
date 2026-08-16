import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      trim: true,
    },
    eventDate: {
      type: String,
      required: [true, 'Event date is required'],
    },
    guestCount: {
      type: Number,
      required: [true, 'Expected guest count is required'],
      min: [1, 'Guest count must be at least 1'],
    },
    package: {
      type: String,
      default: 'Custom / Undecided',
    },
    location: {
      type: String,
      required: [true, 'Event location/city is required'],
      trim: true,
    },
    budget: {
      type: String,
      default: 'Flexible',
    },
    message: {
      type: String,
      default: '',
      maxlength: [2000, 'Message cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: [
        'New',
        'Contacted',
        'In Progress',
        'Confirmed',
        'Completed',
        'Cancelled',
        'new',
        'contacted',
        'in-progress',
        'confirmed',
        'completed',
        'cancelled',
      ],
      default: 'New',
    },
    adminNotes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);
export default Enquiry;
