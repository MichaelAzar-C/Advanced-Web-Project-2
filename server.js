require('dotenv').config({ quiet: true });
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // fixes "querySrv" DNS errors on some networks

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const departmentRoutes = require('./routes/department.routes');
const courseRoutes = require('./routes/course.routes');
const studentRoutes = require('./routes/student.routes');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// so the header partial can always check "user"
app.use((req, res, next) => {
  res.locals.user = null;
  next();
});

app.get('/', (req, res) => res.redirect('/dashboard'));
app.use('/', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/departments', departmentRoutes);
app.use('/courses', courseRoutes);
app.use('/students', studentRoutes);

app.use((req, res) => {
  res.status(404).render('error', { title: 'Not Found', message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  // an invalid id in the url (e.g. /courses/123)
  if (err.name === 'CastError') {
    return res.status(404).render('error', { title: 'Not Found', message: 'Record not found.' });
  }
  console.error(err);
  res.status(500).render('error', { title: 'Error', message: 'Something went wrong.' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
