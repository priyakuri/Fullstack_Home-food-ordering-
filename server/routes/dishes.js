const router = require('express').Router();
const Dish = require('../models/Dish');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// run multer and turn upload errors (wrong type / too big) into a clean message
const uploadImage = (req, res, next) =>
  upload.single('image')(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Photo must be under 2 MB' : err.message });
    next();
  });

router.get('/', async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { available: true };
  res.json(await Dish.find(filter).sort({ createdAt: 1 }));
});

// Public: photo stored in the database
router.get('/:id/image', async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id).select('+imageData +imageType');
    if (!dish || !dish.imageData) return res.status(404).send('No image');
    res.set('Content-Type', dish.imageType || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(dish.imageData);
  } catch {
    res.status(404).send('No image');
  }
});

router.post('/', protect, adminOnly, uploadImage, async (req, res) => {
  try {
    const { name, description, price, category } = req.body;
    const data = { name, description, price: Number(price), category: category || 'Main Course' };
    if (req.file) Object.assign(data, { image: 'db', imageData: req.file.buffer, imageType: req.file.mimetype });
    const dish = await Dish.create(data);
    res.status(201).json(await Dish.findById(dish._id));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, uploadImage, async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) return res.status(404).json({ message: 'Dish not found' });
    const { name, description, price, category } = req.body;
    if (name) dish.name = name;
    if (description !== undefined) dish.description = description;
    if (price) dish.price = Number(price);
    if (category) dish.category = category;
    if (req.file) {
      dish.image = 'db';
      dish.imageData = req.file.buffer;
      dish.imageType = req.file.mimetype;
    }
    await dish.save();
    res.json(await Dish.findById(dish._id));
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
  res.json({ message: 'Dish deleted' });
});

module.exports = router;
