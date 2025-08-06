const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const { MongoClient } = require("mongodb");
const bcrypt = require('bcrypt');

const bodyParser = require('body-parser');
const app = express();

app.set('view engine', 'pug');
app.set('views', './views');
app.use(express.static(`${__dirname}/assets`));

app.use(bodyParser.urlencoded({ extended: false }));


app.use(morgan('tiny', {
    skip: (req) => req.url.startsWith('/.well-known'),
  }))

const MongoStore = require('connect-mongo');
const mongoUrl = 'mongodb://localhost:27017/site';

app.use(session({
  store: MongoStore.create({
    mongoUrl,
    collectionName: 'sessions',
    ttl: 60 * 60,
  }),
  secret: 'your_secret_key_39393',   // ← ОБОВ’ЯЗКОВО
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 3600000
  },
}));

const client = new MongoClient(mongoUrl);
let tasksCollection;
let userCollection;


async function dbConnect() {
  try {
    await client.connect();
    const db = client.db('site');
    tasksCollection = db.collection('tasks');
    userCollection = db.collection('users');

    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}

app.get('/register', (req, res) => {
  res.render('register');
});

app.post('/register', async (req, res) => {
  let { email, password, role } = req.body;

  email = email.trim().toLowerCase();
  role = (role || 'user').trim().toLowerCase();

  const existing = await userCollection.findOne({ email });
  if (existing) {
    req.session.error = 'user exists';
    return res.redirect('/register');
  }

  const hash = await bcrypt.hash(password, 10);

  await userCollection.insertOne({ email, password: hash, role });

  req.session.success = 'user created successfully, please login';
  res.redirect('/login');

});

app.use((req, res, next) => {
  app.locals.username = req.session?.user || null;
  next();
});

app.get('/', (req, res)=>{
  console.log(req.session.user);
  res.render('main',)
});

app.get('/common', (req, res)=>{
  res.render('common')
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.post('/login', async (req, res) => {
  let { email, password } = req.body;

  email = email.trim().toLowerCase();

  const user = await userCollection.findOne({ email });

  if (!user) {
    return res.status(400).json({ error: 'login or password is incorrect' });
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    return res.status(400).json({ error: 'login or password is incorrect' });
  }

  req.session.email = user.email;
  req.session.role = user.role;

  res.redirect('/dashboard');
});

app.get('/dashboard', async (req, res) => {

  if (!req.session.email || !req.session.role) {
    return res.redirect('/login');
  }

  const role = req.session.role;

  const tasks = await tasksCollection.find({ role }).toArray();
  console.log(tasks);

  res.render('dashboard', {
    email: req.session.email,
    role,
    tasks
  });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

dbConnect().then(() => {
  app.listen(3500, () => {
    console.log('Server http://localhost:3500');
  });
});
