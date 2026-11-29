// Creates an admin account (the register page only creates students)
// Usage: node createAdmin.js <email> <password>
require('dotenv').config({ quiet: true });
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // fixes "querySrv" DNS errors on some networks

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/user.model');

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.log('Usage: node createAdmin.js <email> <password>');
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ email, password: hashedPassword, role: 'admin' });
    console.log(`Admin ${email} created`);
  })
  .catch((err) => console.error('Error:', err.message))
  .finally(() => mongoose.disconnect());
