require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Dish = require('./models/Dish');

// Photos: put dish1.jpg ... dish13.jpg in server/uploads (same order as below).
// Edit names/prices to match your own photos.
const dishes = [
  { name: 'Jolada Rotti Meals', description: 'Jowar rotti with ennegayi and chutney', price: 120, category: 'North Karnataka' },
  { name: 'Ennegayi Palya', description: 'Stuffed brinjal curry, spicy and tasty', price: 90, category: 'North Karnataka' },
  { name: 'Veg Biryani', description: 'Aromatic basmati rice with vegetables', price: 130, category: 'Rice' },
  { name: 'Chicken Biryani', description: 'Home-style chicken dum biryani', price: 180, category: 'Rice' },
  { name: 'Masala Dosa', description: 'Crispy dosa with potato masala', price: 70, category: 'Breakfast' },
  { name: 'Idli Vada', description: 'Soft idli and crispy vada with sambar', price: 60, category: 'Breakfast' },
  { name: 'Puri Bhaji', description: 'Hot puris with potato bhaji', price: 80, category: 'Breakfast' },
  { name: 'Paneer Butter Masala', description: 'Creamy paneer curry', price: 150, category: 'Main Course' },
  { name: 'Chapati Kurma', description: 'Soft chapatis with mixed veg kurma', price: 100, category: 'Main Course' },
  { name: 'Curd Rice', description: 'Cooling curd rice with tempering', price: 60, category: 'Rice' },
  { name: 'Gulab Jamun', description: 'Soft sweet balls in sugar syrup (2 pcs)', price: 50, category: 'Sweets' },
  { name: 'Mysore Pak', description: 'Traditional ghee-rich sweet (4 pcs)', price: 80, category: 'Sweets' },
  { name: 'Filter Coffee', description: 'Fresh South Indian filter coffee', price: 30, category: 'Drinks' },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Dish.deleteMany({});
    await Dish.insertMany(dishes.map((d, i) => ({ ...d, image: `dish${i + 1}.jpg` })));
    if (!(await User.findOne({ email: 'admin@homefood.com' }))) {
      await User.create({ name: 'Admin', email: 'admin@homefood.com', password: await bcrypt.hash('admin123', 10), role: 'admin' });
    }
    console.log('Seeded: 13 dishes + admin (admin@homefood.com / admin123)');
  } catch (e) {
    console.error('Seed failed:', e.message);
  }
  process.exit();
})();
