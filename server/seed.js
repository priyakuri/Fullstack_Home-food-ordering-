require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Dish = require('./models/Dish');

// Photos live in client/public/dishes (served by Vercel / GitHub Pages).
// Edit names, descriptions and prices here, or later from the Admin panel.
const dishes = [
  { name: 'Jolada Rotti Uta', description: 'Jowar rotti served with ennegayi curry', price: 120, category: 'North Karnataka', image: 'dishes/jolada-rotti-uta.jpg' },
  { name: 'Ennegayi', description: 'Stuffed brinjal curry in spicy groundnut masala', price: 90, category: 'North Karnataka', image: 'dishes/ennegayi.jpg' },
  { name: 'Sajjiroti Uta', description: 'Pearl millet rotti with curry, dal and chutney', price: 120, category: 'North Karnataka', image: 'dishes/sajjiroti-uta.jpg' },
  { name: 'Vade', description: 'Crispy fried vade, freshly made', price: 60, category: 'Snacks', image: 'dishes/vade.jpg' },
  { name: 'Agasi Chutney', description: 'Flax seed chutney powder, homemade', price: 50, category: 'Side Dish', image: 'dishes/agasi-chutney.jpg' },
  { name: 'Mavin Palu', description: 'Traditional mango preparation, tangy and spicy', price: 70, category: 'Side Dish', image: 'dishes/mavin-palu.jpg' },
  { name: 'Ghodi Huggi', description: 'Sweet wheat porridge with dry fruits', price: 80, category: 'Sweets', image: 'dishes/ghodi-huggi.jpg' },
  { name: 'Holige', description: 'Soft sweet flatbread (obbattu), stuffed with jaggery', price: 40, category: 'Sweets', image: 'dishes/holige.jpg' },
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    if (process.argv.includes('--reset')) {
      await Dish.deleteMany({});
      console.log('Old dishes removed');
    }
    // adds only the dishes that are not already in the database
    let added = 0;
    for (const d of dishes) {
      if (!(await Dish.findOne({ name: d.name }))) { await Dish.create(d); added++; }
    }
    if (!(await User.findOne({ email: 'admin@homefood.com' }))) {
      await User.create({ name: 'Admin', email: 'admin@homefood.com', password: await bcrypt.hash('admin123', 10), role: 'admin' });
    }
    console.log(`Seeded: ${added} new dishes added. Admin: admin@homefood.com / admin123`);
  } catch (e) {
    console.error('Seed failed:', e.message);
  }
  process.exit();
})();
