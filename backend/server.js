const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/forms', require('./routes/formRoutes'));
app.use('/api/responses', require('./routes/responseRoutes'));

// Serve the browser app alongside the API when built from the repository root.
const path = require('path');
const build = path.resolve(__dirname, '../frontend/build');
app.use((req, res, next) => {
  if (process.env.RENDER_GIT_COMMIT) res.set('X-Revision', process.env.RENDER_GIT_COMMIT);
  next();
});
if (require('fs').existsSync(path.join(build, 'index.html'))) {
  app.use('/static', express.static(path.join(build, 'static')));
  app.get(['/', '/login', '/register', '/dashboard', '/generate', '/form/:id', '/form/:id/responses'],
    (req, res) => res.sendFile(path.join(build, 'index.html')));
}

app.get('/', (req, res) => {
  res.send('Dynamic Form Builder API is running');
});

// Error handler middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});