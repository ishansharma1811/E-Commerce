import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Product, Order } from './models.js';
import { auth, admin } from './auth.js';

const router = Router();
const session = u => ({
  token: jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  name: u.name, role: u.role
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof password !== 'string' || password.length < 6)
    return res.status(400).json({ message: 'Password needs 6 or more characters' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email).toLowerCase().trim();
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password)))
    return res.status(401).json({ message: 'Wrong email or password' });
  res.json(session(user));
});

router.get('/products', async (req, res) => {
  const { search, category } = req.query;
  const filter = {};
  if (search) filter.name = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) filter.category = String(category);
  res.json(await Product.find(filter).sort('name'));
});

router.post('/products', auth, admin, async (req, res) => {
  res.status(201).json(await Product.create(req.body));
});

router.put('/products/:id', auth, admin, async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  p ? res.json(p) : res.status(404).json({ message: 'Product not found' });
});

router.delete('/products/:id', auth, admin, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

router.post('/orders', auth, async (req, res) => {
  const { items, address } = req.body;
  if (!Array.isArray(items) || !items.length || !String(address || '').trim())
    return res.status(400).json({ message: 'Cart and address are required' });
  if (!items.every(i => Number.isInteger(i.qty) && i.qty > 0))
    return res.status(400).json({ message: 'Invalid quantity' });

  const bought = [];
  const restore = () => Promise.all(bought.map(b =>
    Product.updateOne({ _id: b.product }, { $inc: { stock: b.qty } })));
  try {
    for (const { id, qty } of items) {
      // Check and reduce stock in one step, so two buyers cannot take the last item
      const p = await Product.findOneAndUpdate({ _id: id, stock: { $gte: qty } }, { $inc: { stock: -qty } });
      if (!p) {
        await restore();
        return res.status(409).json({ message: 'An item is out of stock' });
      }
      bought.push({ product: p._id, name: p.name, price: p.price, qty });
    }
    // Total uses database prices, never prices sent by the browser
    const total = bought.reduce((sum, b) => sum + b.price * b.qty, 0);
    res.status(201).json(await Order.create({ user: req.user.id, items: bought, total, address }));
  } catch (err) {
    await restore();
    throw err;
  }
});

router.get('/orders', auth, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
  res.json(await Order.find(filter).sort('-createdAt'));
});

router.patch('/orders/:id', auth, admin, async (req, res) => {
  const o = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  o ? res.json(o) : res.status(404).json({ message: 'Order not found' });
});

export default router;
