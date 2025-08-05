const express = require('express');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR);
}

const app = express();
const PORT = 3100;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'form.html'));
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const name = file.originalname.toLowerCase().replace(/\s+/g, '_');
        cb(null, name);
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = ['application/zip', 'application/x-zip-compressed'];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('only zip files'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 512 * 1024 }
});

app.post('/upload-file', (req, res) => {
    upload.single('file')(req, res, (err) => {
        if (err) {
            if (err.message === 'only zip files') {
                return res.status(400).send('only zip files');
            }
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).send('The file is too large');
            }
            return res.status(500).send('Server error');
        }
        res.send('the file was uploaded successfully');
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});