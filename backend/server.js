// backend/server.js
// const express = require('express');
// const cors = require('cors');
// const app = express();
// const port = 5000;

// app.use(cors());
// app.use(express.json());

// let products = [ { id: 1, name: 'Product 1', price: 100 },];

// app.get('/products', (req, res) => {
//   res.json(products);
// });

// app.post('/products', (req, res) => {
//   const { name, price } = req.body;
//   if (!name || price == null) {
//     return res.status(400).json({ message: 'Name and price are required' });
//   }
//   const newProduct = {
//     id: products.length + 1,
//     name,
//     price
//   };
//   products.push(newProduct);
//   res.status(201).json(newProduct);
// });

// app.listen(port, () => {
//   console.log(`Backend server running at http://localhost:${port}`);
// });

// const express = require('express');
// const cors = require('cors');
// const app = express();
// const port = 5000;
// const mysql = require('mysql2');


// app.use(cors());
// app.use(express.json());
// const db = mysql.createConnection({
//   host: 'localhost',
//   user: 'root',
//   password: 'Satish#2002@',
//   database: 'userAuthDB'
// });

// db.connect(err => {
//   if (err) throw err;
//   console.log('✅ Connected to MySQL');
// });

// app.get('/register', (req, res) => {
//   db.query('SELECT * FROM users', (err, results) => {
//     if (err) return res.status(500).json({ message: 'Database error' });
//     res.json(results);
//   });
// });
// app.get('/api/orders/:username', (req, res) => {
//   const username = req.params.username;
//   const query = `
//     SELECT o.product_name, o.quantity, o.price, o.order_date
//     FROM orders o
//     JOIN users u ON o.user_id = u.id
//     WHERE u.username = ?
//     ORDER BY o.order_date DESC
//   `;
//   db.query(query, [username], (err, results) => {
//     if (err) return res.status(500).json({ error: 'Database error' });
//     res.json(results);
//   });
// });

// app.post('/register', (req, res) => {
//   const { fullname, email, username, password } = req.body;
//   if (!fullname || !email || !username || !password) {
//     return res.status(400).json({ message: 'All fields are required' });
//   }

//   const query = 'INSERT INTO users (fullname, email, username, password) VALUES (?, ?, ?, ?)';
//   db.query(query, [fullname, email, username, password], (err) => {
//     if (err) {
//       if (err.code === 'ER_DUP_ENTRY') {
//         return res.status(409).json({ message: 'User already exists' });
//       }
//       return res.status(500).json({ message: 'Database error' });
//     }
//     res.status(201).json({ message: '✅ Registration successful' });
//   });
// });
// app.post('/api/orders', (req, res) => {
//   const { username, items } = req.body;
//   if (!username || !items || items.length === 0) {
//     return res.status(400).json({ message: 'Invalid order data' });
//   }

//   const getUserIdQuery = 'SELECT id FROM users WHERE username = ?';
//   db.query(getUserIdQuery, [username], (err, results) => {
//     if (err) {
//       console.error('❌ User fetch failed:', err);
//       return res.status(500).json({ message: 'DB query failed' });
//     }
//     if (results.length === 0) {
//       return res.status(404).json({ message: 'User not found' });
//     }

//     const userId = results[0].id;
//     const values = items.map(item => [userId, item.name, item.quantity, item.price]);

//     const insertQuery = 'INSERT INTO orders (user_id, product_name, quantity, price) VALUES ?';
//     db.query(insertQuery, [values], (err2) => {
//       if (err2) {
//         console.error('❌ Order insert failed:', err2);
//         return res.status(500).json({ message: 'Order insert error' });
//       }
//       res.status(201).json({ message: '✅ Orders stored' });
//     });
//   });
// });
// // app.post('/login', (req, res) => {
// //   const { username, password } = req.body;
// //   const match = users.find(u => u.username === username && u.password === password);
// //   if (!match) {
// //     return res.status(401).json({ message: '❌ Invalid credentials' });
// //   }
// //   res.status(200).json({ message: '✅ Login successful', redirect: '/home' });
// // });
// app.post('/login', (req, res) => {
//   const { username, password } = req.body;
//   const query = 'SELECT * FROM users WHERE username = ? AND password = ?';

//   db.query(query, [username, password], (err, results) => {
//     if (err) return res.status(500).json({ message: 'Database error' });
//     if (results.length === 0) {
//       return res.status(401).json({ message: '❌ Invalid credentials' });
//     }
//     res.status(200).json({ message: '✅ Login successful', redirect: '/home' });
//   });
// });
// app.get('/account/:username', (req, res) => {
//   const { username } = req.params;
//   const query = 'SELECT fullname, email, username FROM users WHERE username = ?';

//   db.query(query, [username], (err, results) => {
//     if (err) return res.status(500).json({ message: 'Database error' });
//     if (results.length === 0) return res.status(404).json({ message: 'User not found' });
//     res.status(200).json(results[0]);
//   });
// });
// app.listen(port, () => {
//   console.log(`Backend running at http://localhost:${port}`);
// });
const bcrypt = require('bcrypt');
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2');

const app = express();
const port = 8000; // ✅ Updated port
const SECRET_KEY = 'your_jwt_secret_key'; 

const SALT_ROUNDS = 10;
// 🔐 Use env variable in production

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Satish#2002@',
  database: 'userAuthDB'
});

db.connect(err => {
  if (err) throw err;
  console.log('✅ Connected to MySQL');
});

// 🔐 JWT Middleware
function verifyToken(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).json({ message: 'No token provided' });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Invalid token' });
    req.username = decoded.username;
    next();
  });
}

// ✅ Login with JWT
// app.post('/login', (req, res) => {
//   const { username, password } = req.body;
//   const query = 'SELECT * FROM users WHERE username = ? AND password = ?';

//   db.query(query, [username, password], (err, results) => {
//     if (err) return res.status(500).json({ message: 'Database error' });
//     if (results.length === 0) {
//       return res.status(401).json({ message: '❌ Invalid credentials' });
//     }

//     const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '1h' });
//     res.status(200).json({ message: '✅ Login successful', token });
//   });
// });

// ✅ Register
// app.post('/register', (req, res) => {
//   const { fullname, email, username, password } = req.body;
//   if (!fullname || !email || !username || !password) {
//     return res.status(400).json({ message: 'All fields are required' });
//   }

//   const query = 'INSERT INTO users (fullname, email, username, password) VALUES (?, ?, ?, ?)';
//   db.query(query, [fullname, email, username, password], (err) => {
//     if (err) {
//       if (err.code === 'ER_DUP_ENTRY') {
//         return res.status(409).json({ message: 'User already exists' });
//       }
//       return res.status(500).json({ message: 'Database error' });
//     }
//     res.status(201).json({ message: '✅ Registration successful' });
//   });
// });

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const query = 'SELECT * FROM users WHERE username = ?';

  db.query(query, [username], async (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (results.length === 0) {
      return res.status(401).json({ message: '❌ Invalid credentials' });
    }

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: '❌ Invalid credentials' });
    }

    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '1h' });
    res.status(200).json({ message: '✅ Login successful', token });
  });
});
app.post('/register', async (req, res) => {
  const { fullname, email, username, password } = req.body;
  if (!fullname || !email || !username || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    console.log(`🔐 Hashed password for ${username}:`, hashedPassword); // ✅ Debug log

    const query = 'INSERT INTO users (fullname, email, username, password) VALUES (?, ?, ?, ?)';
    db.query(query, [fullname, email, username, hashedPassword], (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: 'User already exists' });
        }
        return res.status(500).json({ message: 'Database error' });
      }
      res.status(201).json({ message: '✅ Registration successful' });
    });
  } catch (error) {
    console.error('❌ Hashing error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// ✅ Protected: Get all users
app.get('/register', verifyToken, (req, res) => {
  db.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    res.json(results);
  });
});

// ✅ Protected: Get orders by username
app.get('/api/orders/:username', verifyToken, (req, res) => {
  const username = req.params.username;
  const query = `
    SELECT o.product_name, o.quantity, o.price, o.order_date
    FROM orders o
    JOIN users u ON o.user_id = u.id
    WHERE u.username = ?
    ORDER BY o.order_date DESC
  `;
  db.query(query, [username], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
});

// ✅ Protected: Place orders
app.post('/api/orders', verifyToken, (req, res) => {
  const { username, items } = req.body;
  if (!username || !items || items.length === 0) {
    return res.status(400).json({ message: 'Invalid order data' });
  }

  const getUserIdQuery = 'SELECT id FROM users WHERE username = ?';
  db.query(getUserIdQuery, [username], (err, results) => {
    if (err) {
      console.error('❌ User fetch failed:', err);
      return res.status(500).json({ message: 'DB query failed' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userId = results[0].id;
    const values = items.map(item => [userId, item.name, item.quantity, item.price]);

    const insertQuery = 'INSERT INTO orders (user_id, product_name, quantity, price) VALUES ?';
    db.query(insertQuery, [values], (err2) => {
      if (err2) {
        console.error('❌ Order insert failed:', err2);
        return res.status(500).json({ message: 'Order insert error' });
      }
      res.status(201).json({ message: '✅ Orders stored' });
    });
  });
});

// ✅ Protected: Get account info
app.get('/account/:username', verifyToken, (req, res) => {
  const { username } = req.params;
  const query = 'SELECT fullname, email, username FROM users WHERE username = ?';

  db.query(query, [username], (err, results) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (results.length === 0) return res.status(404).json({ message: 'User not found' });
    res.status(200).json(results[0]);
  });
});

app.listen(port, () => {
  console.log(`🚀 Backend running at http://localhost:${port}`);
});