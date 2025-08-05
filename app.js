const express = require('express');
const app = express();

const PORT = 3100;

app.get('/', (req, res) => {
    res.send('home');
});

app.get('/json', (req, res) => {
    res.json({
        title: 'express',
        success: 1
    });
});

app.get('/redirect', (req, res) => {
    res.redirect('/json');
});

app.get('/goods/:id', (req, res) => {
    const id = req.params.id;
    res.json({
        url: 'goods',
        id: id
    });
});

app.get('/q', (req, res) => {
    res.json(req.query);
});

app.get('/random', (req, res) => {
    const min = parseInt(req.query.min);
    const max = parseInt(req.query.max);
    const random = Math.floor(Math.random() * (max - min + 1)) + min;

    res.json({
        "min": min,
        "max": max,
        "random": random
    });
});

app.use((req, res) => {
    res.status(400).send('not found');
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});