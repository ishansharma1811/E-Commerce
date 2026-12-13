import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Product } from './models.js';

await mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 60000
});
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
await User.updateOne({ email: ADMIN_EMAIL },
  { name: 'Admin', role: 'admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10) }, { upsert: true });
if (!(await Product.countDocuments())) await Product.insertMany([
  { name: 'Wireless Mouse', category: 'Electronics', price: 599, stock: 20 },
  { name: 'USB Keyboard', category: 'Electronics', price: 899, stock: 15 },
  { name: 'Water Bottle', category: 'Home', price: 349, stock: 40 },
  { name: 'Notebook Set', category: 'Stationery', price: 199, stock: 50 }
]);
console.log('Seeded');
await mongoose.disconnect();
