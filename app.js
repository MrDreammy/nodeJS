const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3100;

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.render('main');
});

app.get('/form', (req, res) => {
    res.render('form');
});

app.post('/form', (req, res) => {
    const { username, message } = req.body;
    const time = new Date().toLocaleString('uk-UA');

    const newEntry = { username, message, time };
    let guests = [];

    try {
        const data = fs.readFileSync('message.json', 'utf8');
        guests = JSON.parse(data);
    } catch (err) {
        guests = [];
    }

    guests.push(newEntry);

    fs.writeFileSync('message.json', JSON.stringify(guests, null, 2));
    res.redirect('/guests');
});

app.get('/guests', (req, res) => {
    let guests = [];

    try {
        const data = fs.readFileSync('message.json', 'utf8');
        guests = JSON.parse(data);
    } catch (err) {
        guests = [];
    }

    res.render('guests', { guests });
});

app.use((req, res) => {
    res.status(400).send('not found');
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});