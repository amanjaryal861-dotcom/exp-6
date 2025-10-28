const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();

app.use(express.json());

const USER = { username: "user", password: "pass" };
let accountBalance = 1000;
const SECRET = "supersecretkey";

function authenticateJWT(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid token' });
    }
    const token = authHeader.split(' ')[1];
    jwt.verify(token, SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid/expired token' });
        req.user = user;
        next();
    });
}

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === USER.username && password === USER.password) {
        const token = jwt.sign({ username }, SECRET, { expiresIn: '1h' });
        res.json({ token });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

app.get('/balance', authenticateJWT, (req, res) => {
    res.json({ balance: accountBalance });
});

app.post('/deposit', authenticateJWT, (req, res) => {
    let { amount } = req.body;
    amount = Number(amount);
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });
    accountBalance += amount;
    res.json({ balance: accountBalance });
});

app.post('/withdraw', authenticateJWT, (req, res) => {
    let { amount } = req.body;
    amount = Number(amount);
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });
    if (amount > accountBalance) return res.status(400).json({ error: 'Insufficient balance' });
    accountBalance -= amount;
    res.json({ balance: accountBalance });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
