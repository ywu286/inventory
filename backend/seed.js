const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');
const Item = require('./models/Item');

dotenv.config();

async function seedDatabase() {
  try {
    const password = encodeURIComponent(process.env.DB_PASS);
    const uri = `mongodb+srv://${process.env.DB_USER}:${password}@${process.env.DB_CLUSTER}.mongodb.net/${process.env.DB_NAME}?retryWrites=true&w=majority`;

    // 连接数据库
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected for seeding');

    // 清空数据
    await User.deleteMany({});
    await Item.deleteMany({});
    console.log('✓ 已清空现有数据');

    // 添加用户（密码加密）
    const hashedUsers = await Promise.all([
      { username: 'admin', password: await bcrypt.hash('admin', 10), role: 'admin' },
      { username: 'user', password: await bcrypt.hash('1234', 10), role: 'user' },
      { username: 'user1', password: await bcrypt.hash('1234', 10), role: 'user' },
    ]);
    await User.insertMany(hashedUsers);
    console.log('✓ 已添加用户数据');

    // 添加商品
    const items = [
      { name: 'apple', quantity: 100, price: 3, date: new Date('2026-01-01') },
      { name: 'orange', quantity: 150, price: 4, date: new Date('2026-01-02') },
      { name: 'water', quantity: 500, price: 1, date: new Date('2026-02-01') },
    ];
    await Item.insertMany(items);
    console.log('✓ 已添加商品数据');

    console.log('\n✅ 数据库初始化完成！');
    process.exit(0);
  } catch (error) {
    console.error('✗ 初始化失败:', error);
    process.exit(1);
  }
}

seedDatabase();