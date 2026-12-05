const mongoose = require('mongoose');
const dishSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true },
    category: { type: String, default: 'Main Course' },
    // 'dishes/xxx.jpg' = photo shipped with the frontend, 'db' = photo uploaded from admin and
    // stored in MongoDB, anything else = old file name inside server/uploads
    image: { type: String, default: '' },
    imageData: { type: Buffer, select: false },
    imageType: { type: String, select: false },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Dish', dishSchema);
