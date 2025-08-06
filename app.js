const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Article = require('./models/article');

const app = express();
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));

mongoose.connect('mongodb://localhost:27017/test', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'));

app.get('/', async (req, res) => {
  const article = await Article.findOne();

  if (!article) {
    return res.status(404).send('Статтю не знайдено.');
  }

  res.render('article', { article });
});

app.post('/comment/:id', async (req, res) => {
  const { text } = req.body;
  const { id } = req.params;

  if (!text?.trim()) return res.redirect('/');

  await Article.findByIdAndUpdate(id, {
    $push: {
      comments: {
        text,
        visible: true,
        createdAt: new Date()
      }
    }
  });

  res.redirect('/');
});

app.listen(3500, () => {
  console.log('Server running at http://localhost:3500');
});