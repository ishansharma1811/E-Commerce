import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },            // bcrypt hash
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}));

export const Product = model('Product', new Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 1 },
  stock: { type: Number, required: true, min: 0 }
}));

export const Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ product: Schema.Types.ObjectId, name: String, price: Number, qty: Number }],
  total: Number,
  address: { type: String, required: true, trim: true },
  status: { type: String, enum: ['Placed', 'Shipped', 'Delivered'], default: 'Placed' }
}, { timestamps: true }));
