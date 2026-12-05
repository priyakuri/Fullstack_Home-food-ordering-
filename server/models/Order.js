const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{ dish: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish' }, name: String, price: Number, qty: Number }],
    subtotal: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    delivery: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      landmark: String,
      pincode: { type: String, required: true },
      note: String,
    },
    paymentMethod: { type: String, enum: ['Cash on Delivery', 'UPI'], default: 'Cash on Delivery' },
    paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    upiRef: { type: String, default: '' },
    status: { type: String, enum: ['Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'], default: 'Placed' },
  },
  { timestamps: true }
);
module.exports = mongoose.model('Order', orderSchema);
