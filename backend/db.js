const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const password = encodeURIComponent(process.env.DB_PASS);

const uri = `mongodb+srv://${process.env.DB_USER}:${password}@${process.env.DB_CLUSTER}.mongodb.net/${process.env.DB_NAME}?retryWrites=true&w=majority`;

mongoose.connect(uri)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

module.exports = mongoose;