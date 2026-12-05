const router = require('express').Router();
const Order = require('../models/Order');
const Dish = require('../models/Dish');
const { protect, adminOnly } = require('../middleware/auth');

const getConfig = () => ({
  deliveryFee: Number(process.env.DELIVERY_FEE ?? 30),
  freeAbove: Number(process.env.FREE_DELIVERY_ABOVE ?? 300),
  upiId: process.env.UPI_ID || '',
});

// Public: delivery fee + UPI id (used by checkout page)
router.get('/config', (req, res) => res.json(getConfig()));

// Customer: place order (all prices calculated on the server)
router.post('/', protect, async (req, res) => {
  try {
    const { items, delivery, paymentMethod, upiRef } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ message: 'Cart is empty' });
    if (!delivery || !delivery.name || !delivery.phone || !delivery.address || !delivery.pincode)
      return res.status(400).json({ message: 'Please fill all delivery details' });

    const method = paymentMethod === 'UPI' ? 'UPI' : 'Cash on Delivery';
    if (method === 'UPI' && (!upiRef || upiRef.trim().length < 8))
      return res.status(400).json({ message: 'Enter the UPI transaction ID after paying' });

    const orderItems = [];
    let subtotal = 0;
    for (const it of items) {
      const dish = await Dish.findById(it.dishId);
      if (!dish || !dish.available) return res.status(400).json({ message: 'A dish in your cart is no longer available' });
      const qty = Math.max(1, Number(it.qty));
      orderItems.push({ dish: dish._id, name: dish.name, price: dish.price, qty });
      subtotal += dish.price * qty;
    }

    const cfg = getConfig();
    const deliveryFee = subtotal >= cfg.freeAbove ? 0 : cfg.deliveryFee;
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      delivery,
      paymentMethod: method,
      paymentStatus: 'Pending', // admin confirms after checking the payment
      upiRef: method === 'UPI' ? upiRef.trim() : '',
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my', protect, async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

router.get('/', protect, adminOnly, async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
});

// Admin: change delivery status (Cash on Delivery orders become Paid when Delivered)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = req.body.status;
  if (req.body.status === 'Delivered' && order.paymentMethod === 'Cash on Delivery') order.paymentStatus = 'Paid';
  await order.save();
  res.json(order);
});

// Admin: confirm payment received
router.put('/:id/payment', protect, adminOnly, async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { paymentStatus: req.body.paymentStatus }, { new: true });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

module.exports = router;
