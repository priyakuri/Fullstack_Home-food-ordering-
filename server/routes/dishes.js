const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const Dish = require('../models/Dish');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { available: true };
  res.json(await Dish.find(filter).sort({ createdAt: 1 }));
});

router.post('/', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const dish = await Dish.create({
      name, description, price: Number(price), category: category || 'Main Course',
      image: req.file ? req.file.filename : '',
    });
    res.status(201).json(dish);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) return res.status(404).json({ message: 'Dish not found' });
    const { name, description, price, category } = req.body;
    if (name) dish.name = name;
    if (description !== undefined) dish.description = description;
    if (price) dish.price = Number(price);
    if (category) dish.category = category;
    if (req.file) {
      // remove old image only if it was uploaded from the admin panel
      if (dish.image && /^\d{13}-/.test(dish.image)) fs.unlink(path.join(__dirname, '..', 'uploads', dish.image), () => {});
      dish.image = req.file.filename;
    }
    await dish.save();
    res.json(dish);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id/toggle', protect, adminOnly, async (req, res) => {
  const dish = await Dish.findById(req.params.id);
  if (!dish) return res.status(404).json({ message: 'Dish not found' });
  dish.available = !dish.available;
  await dish.save();
  res.json(dish);
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  const dish = await Dish.findByIdAndDelete(req.params.id);
  if (!dish) return res.status(404).json({ message: 'Dish not found' });
  if (dish.image && /^\d{13}-/.test(dish.image)) fs.unlink(path.join(__dirname, '..', 'uploads', dish.image), () => {});
  res.json({ message: 'Dish deleted' });
});

module.exports = router;
