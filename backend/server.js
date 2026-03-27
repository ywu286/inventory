const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('./db');

const User = require('./models/User');
const Item = require('./models/Item');
const auth = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());


/* login */
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user) return res.status(400).send('User not found');

    // 比对密码（适配明文密码和加密密码）
    const isPasswordValid = user.password.startsWith('$2') 
      ? await bcrypt.compare(password, user.password)
      : password === user.password;

    if (!isPasswordValid) {
      return res.status(400).send('Incorrect password');
    }

    // 生成 JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      'secret',
      { expiresIn: '7d' }
    );

    res.send({ message: 'Login successful', token, role: user.role });
  } catch (error) {
    res.status(500).send('Login failed: ' + error.message);
  }
});

/* get items */
app.get('/items', auth, async (req, res) => {
  const items = await Item.find();

  const grouped = new Map();
  items.forEach(i => {
    const key = i.name.toLowerCase().trim();
    if (!grouped.has(key)) {
      grouped.set(key, {
        name: i.name,
        quantity: 0,
        price: i.price,
        earliestDate: i.date,
      });
    }
    const item = grouped.get(key);
    item.quantity += i.quantity;
    if (!item.earliestDate || i.date < item.earliestDate) {
      item.earliestDate = i.date;
    }
  });

  res.json(Array.from(grouped.values()));
});

/* add item */
app.post('/items/add', auth, async (req, res) => {
  const { name, quantity, price, date } = req.body;

  await Item.create({ name, quantity, price, date });
  res.sendStatus(200);
});

/* remove item */
app.post('/items/remove', auth, async (req, res) => {
  const { name, quantity } = req.body;

  const items = await Item.find({ name }).sort({ date: 1 });

  let remain = quantity;

  for (let item of items) {
    if (remain <= 0) break;

    if (item.quantity <= remain) {
      remain -= item.quantity;
      await item.deleteOne();
    } else {
      item.quantity -= remain;
      remain = 0;
      await item.save();
    }
  }

  if (remain > 0) return res.status(400).send('Not enough stock');

  res.sendStatus(200);
});

/* get all users */
app.get('/users', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);

  const users = await User.find({}, { password: 0 });
  res.json(users);
});

/* admin create user */
app.post('/users', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);

  const hashed = await bcrypt.hash(req.body.password, 10);

  await User.create({
    username: req.body.username,
    password: hashed,
    role: req.body.role,
  });

  res.sendStatus(200);
});

/* delete user */
app.delete('/users/:id', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);

  await User.findByIdAndDelete(req.params.id);
  res.sendStatus(200);
});

// 确保MongoDB连接后再启动服务器
mongoose.connection.once('connected', () => {
  app.listen(3001, () => console.log('Server running on http://localhost:3001'));
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});