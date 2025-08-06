const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'data.json');

function sanitize(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function readMessages() {
    if (!fs.existsSync(filePath)) return [];
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

function addMessage(username, text) {
    const messages = readMessages();
    const sanitizedUser = sanitize(username.trim());
    const sanitizedText = sanitize(text.trim());

    messages.push({
        username: sanitizedUser,
        text: sanitizedText,
        timestamp: Date.now()
    });

    fs.writeFileSync(filePath, JSON.stringify(messages, null, 2));
}

module.exports = {
    add: addMessage,
    getAll: readMessages
};