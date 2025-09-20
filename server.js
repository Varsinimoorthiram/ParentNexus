const crypto = require('crypto');

const appID = 266235650; // your real App ID
const serverSecret = "4370245a0de72b915f561c03bdb79710"; // your real Server Secret

// Simple token generation function
function generateToken04(appID, userID, serverSecret, effectiveTimeInSeconds, payload) {
  const now = Math.floor(Date.now() / 1000);
  const expire = now + effectiveTimeInSeconds;
  
  const token = {
    app_id: appID,
    user_id: userID,
    nonce: Math.floor(Math.random() * 1000000000),
    ctime: now,
    expire: expire,
    payload: payload || ""
  };
  
  // Create a simple token string (in production, use proper JWT or similar)
  const tokenString = Buffer.from(JSON.stringify(token)).toString('base64');
  return tokenString;
}
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Secret key for JWT (in production, store securely)
const JWT_SECRET = 'your_secret_key_here';

// Mock database
let users = [];
let students = [
  {
    id: 1,
    name: 'Emily Johnson',
    grade: '10th Grade',
    parentId: 1,
    attendance: 95,
    grades: {
      math: 90,
      science: 88,
      english: 91,
      history: 85
    }
  }
];

// Middleware to authenticate token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
}

// Register route
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, name, studentId } = req.body;
    if (!email || !password || !name || !studentId) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'User  already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = users.length + 1;

    const user = {
      id: userId,
      email,
      password: hashedPassword,
      name,
      studentId: parseInt(studentId)
    };

    users.push(user);

    // Link parentId in student if student exists
    const student = students.find(s => s.id === user.studentId);
    if (student) {
      student.parentId = userId;
    } else {
      // If student not found, create a new student record (optional)
      students.push({
        id: user.studentId,
        name: 'Unknown',
        grade: 'Unknown',
        parentId: userId,
        attendance: 0,
        grades: {}
      });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET);

    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login route
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = users.find(u => u.email === email);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET);

    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get student info
app.get('/api/student', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) return res.status(404).json({ error: 'User  not found' });

  const student = students.find(s => s.parentId === user.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  res.json(student);
});

// Get grades
app.get('/api/grades', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) return res.status(404).json({ error: 'User  not found' });

  const student = students.find(s => s.parentId === user.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  res.json(student.grades);
});

// Get attendance
app.get('/api/attendance', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) return res.status(404).json({ error: 'User  not found' });

  const student = students.find(s => s.parentId === user.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });

  res.json({ attendance: student.attendance });
});
// Generate Zego token API
app.get("/api/getZegoToken", (req, res) => {
  const { userID, roomID } = req.query;
  if (!userID || !roomID) {
    return res.status(400).json({ error: "userID and roomID are required" });
  }

  try {
    const effectiveTimeInSeconds = 3600; // valid for 1 hour
    const payload = "";

    const token = generateToken04(
      appID,
      userID,
      serverSecret,
      effectiveTimeInSeconds,
      payload
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate token" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

