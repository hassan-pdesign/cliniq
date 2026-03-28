require('dotenv').config();
const express = require('express');
const helmet  = require('helmet');
const cors    = require('cors');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

// API key auth middleware
app.use((req, res, next) => {
  if (req.path === '/health') return next();
  const key = req.headers['x-api-key'];
  if (key !== process.env.API_SECRET_KEY)
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORISED', message: 'Unauthorised' } });
  next();
});

app.get('/health', (_, res) => res.json({ status: 'ok', ts: Date.now() }));

app.use('/api/patients',     require('./routes/patients'));
app.use('/api/treatments',   require('./routes/treatments'));
app.use('/api/payments',     require('./routes/payments'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/doctors',      require('./routes/doctors'));
app.use('/api/media',        require('./routes/media'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`CLINIQ API running on port ${PORT}`));
