const path = require('path');

const express = require('express');
const app = express();

const messageRoutes = require('./routes/messageRoutes');
const morgan = require('morgan');

app.use(morgan('tiny'));

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));


app.use("/", messageRoutes);

app.use((req, res) => {
    res.status(404).render('not-found');
});

module.exports = app;