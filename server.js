const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

let registrations = [];
let queueCount = 847;

app.get('/api/check-registration', (req, res) => {
    const { fid } = req.query;
    const user = registrations.find(r => r.fid === fid);
    
    if (user) {
        res.json({
            registered: true,
            position: user.position,
            referralCode: user.referralCode
        });
    } else {
        res.json({ registered: false });
    }
});

app.post('/api/register', (req, res) => {
    const { fid, username, displayName, pfpUrl } = req.body;
    
    const existing = registrations.find(r => r.fid === fid);
    if (existing) {
        return res.json({
            success: false,
            message: 'Already registered',
            position: existing.position
        });
    }
    
    if (queueCount >= 1500) {
        return res.json({
            success: false,
            message: 'Whitelist is full'
        });
    }
    
    const referralCode = `${(username || displayName).split('.')[0]}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    queueCount++;
    
    const registration = {
        fid,
        username,
        displayName,
        pfpUrl,
        position: queueCount,
        referralCode,
        timestamp: new Date().toISOString()
    };
    
    registrations.push(registration);
    
    res.json({
        success: true,
        position: queueCount,
        referralCode: referralCode,
        totalQueue: queueCount
    });
});

app.get('/api/stats', (req, res) => {
    res.json({
        totalRegistered: queueCount,
        spotsRemaining: Math.max(0, 1500 - queueCount)
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});