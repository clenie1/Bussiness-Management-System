const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;

// CORS configuration
const corsOptions = {
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json());

// Session setup
app.use(session({
    secret: 'bms_secret_key_2024',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 3600000,
        sameSite: 'lax'
    }
}));

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Your MySQL password (leave empty for XAMPP)
    database: 'bms'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('❌ Database connection failed:', err);
        console.log('\n💡 Troubleshooting:');
        console.log('1. Make sure MySQL is running in XAMPP/WAMP');
        console.log('2. Create database "bms"');
        console.log('3. Run the SQL script to create tables');
        console.log('4. Verify username and password');
        return;
    }
    console.log('✅ Connected to bms database');
    
    // Create bms_users table if not exists
    const createUsersTable = `
        CREATE TABLE IF NOT EXISTS bms_users (
            user_id INT PRIMARY KEY AUTO_INCREMENT,
            username VARCHAR(50) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    db.query(createUsersTable, (err) => {
        if (err) {
            console.error('❌ Error creating users table:', err);
        } else {
            console.log('✅ bms_users table ready');
        }
    });
});

// ============ AUTHENTICATION ROUTES ============

// Create Account
app.post('/api/create-account', async (req, res) => {
    const { username, password, confirmPassword } = req.body;
    
    console.log('📝 Creating account for:', username);
    
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password are required' 
        });
    }
    
    if (password !== confirmPassword) {
        return res.status(400).json({ 
            success: false, 
            message: 'Passwords do not match' 
        });
    }
    
    if (password.length < 4) {
        return res.status(400).json({ 
            success: false, 
            message: 'Password must be at least 4 characters' 
        });
    }
    
    try {
        db.query('SELECT * FROM bms_users WHERE username = ?', [username], async (err, results) => {
            if (err) {
                console.error('Database error:', err);
                return res.status(500).json({ 
                    success: false, 
                    message: 'Server error. Please try again.' 
                });
            }
            
            if (results.length > 0) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Username already exists' 
                });
            }
            
            const hashedPassword = await bcrypt.hash(password, 10);
            
            const insertQuery = `INSERT INTO bms_users (username, password) VALUES (?, ?)`;
            
            db.query(insertQuery, [username, hashedPassword], (err, result) => {
                if (err) {
                    console.error('Error inserting user:', err);
                    return res.status(500).json({ 
                        success: false, 
                        message: 'Error creating account' 
                    });
                }
                
                console.log('✅ Account created successfully:', username);
                res.json({ 
                    success: true, 
                    message: 'Account created successfully! Please login.',
                    userId: result.insertId
                });
            });
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again.' 
        });
    }
});

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    console.log('🔐 Login attempt for:', username);
    
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password required' 
        });
    }
    
    db.query('SELECT * FROM bms_users WHERE username = ?', [username], async (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ 
                success: false, 
                message: 'Server error' 
            });
        }
        
        if (results.length === 0) {
            console.log('❌ User not found:', username);
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }
        
        const user = results[0];
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (isValidPassword) {
            req.session.user = { 
                userId: user.user_id,
                username: user.username
            };
            
            console.log('✅ Login successful:', username);
            res.json({ 
                success: true, 
                message: 'Login successful',
                user: { 
                    username: user.username
                }
            });
        } else {
            console.log('❌ Invalid password for:', username);
            res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }
    });
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ 
                success: false, 
                message: 'Logout failed' 
            });
        }
        res.json({ 
            success: true, 
            message: 'Logged out successfully' 
        });
    });
});

// Check authentication status
app.get('/api/check-auth', (req, res) => {
    if (req.session.user) {
        res.json({ 
            authenticated: true, 
            user: req.session.user 
        });
    } else {
        res.json({ authenticated: false });
    }
});

// Get current user info
app.get('/api/current-user', (req, res) => {
    if (req.session.user) {
        res.json(req.session.user);
    } else {
        res.status(401).json({ error: 'Not logged in' });
    }
});

// Get all users (for testing)
app.get('/api/users', (req, res) => {
    db.query('SELECT user_id, username, created_at FROM bms_users', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// ============ MIDDLEWARE TO PROTECT ROUTES ============
const requireAuth = (req, res, next) => {
    if (req.session && req.session.user) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized - Please login' });
    }
};

// ============ CUSTOMER ROUTES ============

// Get all customers
app.get('/api/customers', requireAuth, (req, res) => {
    db.query('SELECT * FROM bms_customer ORDER BY customer_id DESC', (err, results) => {
        if (err) {
            console.error('Error fetching customers:', err);
            return res.status(500).json([]);
        }
        res.json(results || []);
    });
});

// Add new customer
app.post('/api/customers', requireAuth, (req, res) => {
    const { firstname, lastname, gender, telephone, address, registration_date } = req.body;
    
    db.query(
        'INSERT INTO bms_customer (firstname, lastname, gender, telephone, address, registration_date) VALUES (?, ?, ?, ?, ?, ?)',
        [firstname, lastname, gender, telephone, address, registration_date],
        (err, result) => {
            if (err) {
                console.error('Error adding customer:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, customer_id: result.insertId, message: 'Customer added successfully' });
        }
    );
});

// Update customer
app.put('/api/customers/:id', requireAuth, (req, res) => {
    const { firstname, lastname, gender, telephone, address, registration_date } = req.body;
    const { id } = req.params;
    
    db.query(
        'UPDATE bms_customer SET firstname=?, lastname=?, gender=?, telephone=?, address=?, registration_date=? WHERE customer_id=?',
        [firstname, lastname, gender, telephone, address, registration_date, id],
        (err, result) => {
            if (err) {
                console.error('Error updating customer:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, message: 'Customer updated successfully' });
        }
    );
});

// Delete customer
app.delete('/api/customers/:id', requireAuth, (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT COUNT(*) as count FROM bms_sale WHERE customer_id = ?', [id], (err, results) => {
        if (err) {
            console.error('Error checking customer sales:', err);
            return res.status(500).json({ error: err.message });
        }
        
        if (results[0].count > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Cannot delete customer with existing sales records' 
            });
        }
        
        db.query('DELETE FROM bms_customer WHERE customer_id = ?', [id], (err, result) => {
            if (err) {
                console.error('Error deleting customer:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, message: 'Customer deleted successfully' });
        });
    });
});

// Get customers list for dropdown - FIXED: return empty array on error
app.get('/api/customers/list', requireAuth, (req, res) => {
    db.query('SELECT customer_id, firstname, lastname FROM bms_customer ORDER BY firstname', (err, results) => {
        if (err) {
            console.error('Error fetching customers list:', err);
            return res.status(500).json([]); // Return empty array instead of error
        }
        res.json(results || []);
    });
});

// ============ PRODUCT ROUTES ============

// Get all products
app.get('/api/products', requireAuth, (req, res) => {
    db.query('SELECT * FROM bms_product ORDER BY product_code DESC', (err, results) => {
        if (err) {
            console.error('Error fetching products:', err);
            return res.status(500).json([]);
        }
        res.json(results || []);
    });
});

// Add new product - FIXED: Corrected table name from 'product' to 'bms_product'
app.post('/api/products', requireAuth, (req, res) => {
    const { product_code, product_name, category, price, quantity, supplier, added_date } = req.body;
    
    db.query('SELECT * FROM bms_product WHERE product_code = ?', [product_code], (err, results) => {
        if (err) {
            console.error('Error checking product:', err);
            return res.status(500).json({ error: err.message });
        }
        
        if (results.length > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Product code already exists' 
            });
        }
        
        db.query(
            'INSERT INTO bms_product (product_code, product_name, category, price, quantity, supplier, added_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [product_code, product_name, category, price, quantity, supplier, added_date],
            (err, result) => {
                if (err) {
                    console.error('Error adding product:', err);
                    return res.status(500).json({ error: err.message });
                }
                res.json({ success: true, message: 'Product added successfully' });
            }
        );
    });
});

// Update product - FIXED: Corrected table name
app.put('/api/products/:code', requireAuth, (req, res) => {
    const { product_name, category, price, quantity, supplier, added_date } = req.body;
    const { code } = req.params;
    
    db.query(
        'UPDATE bms_product SET product_name=?, category=?, price=?, quantity=?, supplier=?, added_date=? WHERE product_code=?',
        [product_name, category, price, quantity, supplier, added_date, code],
        (err, result) => {
            if (err) {
                console.error('Error updating product:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, message: 'Product updated successfully' });
        }
    );
});

// Delete product - FIXED: Corrected table name
app.delete('/api/products/:code', requireAuth, (req, res) => {
    const { code } = req.params;
    
    db.query('SELECT COUNT(*) as count FROM bms_sale WHERE product_code = ?', [code], (err, results) => {
        if (err) {
            console.error('Error checking product sales:', err);
            return res.status(500).json({ error: err.message });
        }
        
        if (results[0].count > 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Cannot delete product with existing sales records' 
            });
        }
        
        db.query('DELETE FROM bms_product WHERE product_code = ?', [code], (err, result) => {
            if (err) {
                console.error('Error deleting product:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, message: 'Product deleted successfully' });
        });
    });
});

// Get products list for dropdown - FIXED: return empty array on error
app.get('/api/products/list', requireAuth, (req, res) => {
    db.query('SELECT product_code, product_name, price, quantity FROM bms_product WHERE quantity > 0 ORDER BY product_name', (err, results) => {
        if (err) {
            console.error('Error fetching products list:', err);
            return res.status(500).json([]); // Return empty array instead of error
        }
        res.json(results || []);
    });
});

// ============ SALE ROUTES ============

// Get all sales with customer and product info
app.get('/api/sales', requireAuth, (req, res) => {
    db.query(`
        SELECT s.*, 
               CONCAT(c.firstname, ' ', c.lastname) as customer_name,
               p.product_name,
               p.price as product_price
        FROM bms_sale s
        LEFT JOIN bms_customer c ON s.customer_id = c.customer_id
        LEFT JOIN bms_product p ON s.product_code = p.product_code
        ORDER BY s.sale_id DESC
    `, (err, results) => {
        if (err) {
            console.error('Error fetching sales:', err);
            return res.status(500).json([]);
        }
        res.json(results || []);
    });
});

// Add new sale - FIXED: Corrected table names
app.post('/api/sales', requireAuth, async (req, res) => {
    const { customer_id, product_code, quantity_sold, unitprice, total_amount, saledate, payment_status } = req.body;
    
    db.beginTransaction((err) => {
        if (err) {
            console.error('Transaction error:', err);
            return res.status(500).json({ error: err.message });
        }
        
        db.query('SELECT quantity, price FROM bms_product WHERE product_code = ?', [product_code], (err, results) => {
            if (err) {
                return db.rollback(() => {
                    console.error('Error checking product:', err);
                    res.status(500).json({ error: err.message });
                });
            }
            
            if (results.length === 0) {
                return db.rollback(() => {
                    res.status(400).json({ success: false, message: 'Product not found' });
                });
            }
            
            if (results[0].quantity < quantity_sold) {
                return db.rollback(() => {
                    res.status(400).json({ success: false, message: 'Insufficient stock' });
                });
            }
            
            db.query(
                'INSERT INTO bms_sale (customer_id, product_code, quantity_sold, unitprice, total_amount, saledate, payment_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [customer_id, product_code, quantity_sold, unitprice, total_amount, saledate, payment_status || 'Pending'],
                (err, result) => {
                    if (err) {
                        return db.rollback(() => {
                            console.error('Error inserting sale:', err);
                            res.status(500).json({ error: err.message });
                        });
                    }
                    
                    db.query(
                        'UPDATE bms_product SET quantity = quantity - ? WHERE product_code = ?',
                        [quantity_sold, product_code],
                        (err, updateResult) => {
                            if (err) {
                                return db.rollback(() => {
                                    console.error('Error updating quantity:', err);
                                    res.status(500).json({ error: err.message });
                                });
                            }
                            
                            db.commit((err) => {
                                if (err) {
                                    return db.rollback(() => {
                                        console.error('Commit error:', err);
                                        res.status(500).json({ error: err.message });
                                    });
                                }
                                
                                res.json({ 
                                    success: true, 
                                    sale_id: result.insertId, 
                                    message: 'Sale recorded successfully' 
                                });
                            });
                        }
                    );
                }
            );
        });
    });
});

// Update sale - FIXED: Corrected table name
app.put('/api/sales/:id', requireAuth, (req, res) => {
    const { customer_id, product_code, quantity_sold, unitprice, total_amount, saledate, payment_status } = req.body;
    const { id } = req.params;
    
    db.query(
        'UPDATE bms_sale SET customer_id=?, product_code=?, quantity_sold=?, unitprice=?, total_amount=?, saledate=?, payment_status=? WHERE sale_id=?',
        [customer_id, product_code, quantity_sold, unitprice, total_amount, saledate, payment_status, id],
        (err, result) => {
            if (err) {
                console.error('Error updating sale:', err);
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, message: 'Sale updated successfully' });
        }
    );
});

// Delete sale - FIXED: Corrected table names
app.delete('/api/sales/:id', requireAuth, (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT product_code, quantity_sold FROM bms_sale WHERE sale_id = ?', [id], (err, results) => {
        if (err) {
            console.error('Error fetching sale:', err);
            return res.status(500).json({ error: err.message });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: 'Sale not found' });
        }
        
        const { product_code, quantity_sold } = results[0];
        
        db.beginTransaction((err) => {
            if (err) {
                console.error('Transaction error:', err);
                return res.status(500).json({ error: err.message });
            }
            
            db.query(
                'UPDATE bms_product SET quantity = quantity + ? WHERE product_code = ?',
                [quantity_sold, product_code],
                (err, updateResult) => {
                    if (err) {
                        return db.rollback(() => {
                            console.error('Error restoring quantity:', err);
                            res.status(500).json({ error: err.message });
                        });
                    }
                    
                    db.query('DELETE FROM bms_sale WHERE sale_id = ?', [id], (err, result) => {
                        if (err) {
                            return db.rollback(() => {
                                console.error('Error deleting sale:', err);
                                res.status(500).json({ error: err.message });
                            });
                        }
                        
                        db.commit((err) => {
                            if (err) {
                                return db.rollback(() => {
                                    console.error('Commit error:', err);
                                    res.status(500).json({ error: err.message });
                                });
                            }
                            
                            res.json({ success: true, message: 'Sale deleted successfully' });
                        });
                    });
                }
            );
        });
    });
});

// ============ REPORTS ROUTES - FIXED: Corrected table names ============

// Sales summary report
app.get('/api/reports/sales-summary', requireAuth, (req, res) => {
    db.query(`
        SELECT s.sale_id, s.quantity_sold, s.total_amount, s.saledate, s.payment_status,
               CONCAT(c.firstname, ' ', c.lastname) as customer_name,
               p.product_name
        FROM bms_sale s
        LEFT JOIN bms_customer c ON s.customer_id = c.customer_id
        LEFT JOIN bms_product p ON s.product_code = p.product_code
        ORDER BY s.saledate DESC
    `, (err, results) => {
        if (err) {
            console.error('Error generating sales summary:', err);
            return res.status(500).json([]);
        }
        res.json(results || []);
    });
});

// Product sales summary report
app.get('/api/reports/product-sales', requireAuth, (req, res) => {
    db.query(`
        SELECT p.product_code, p.product_name, p.category,
               COALESCE(SUM(s.quantity_sold), 0) as total_quantity,
               COALESCE(SUM(s.total_amount), 0) as total_revenue
        FROM bms_product p
        LEFT JOIN bms_sale s ON p.product_code = s.product_code
        GROUP BY p.product_code
        ORDER BY total_revenue DESC
    `, (err, results) => {
        if (err) {
            console.error('Error generating product sales:', err);
            return res.status(500).json([]);
        }
        res.json(results || []);
    });
});

// Customer purchase summary report
app.get('/api/reports/customer-purchases', requireAuth, (req, res) => {
    db.query(`
        SELECT c.customer_id, CONCAT(c.firstname, ' ', c.lastname) as customer_name,
               COUNT(s.sale_id) as total_purchases,
               COALESCE(SUM(s.total_amount), 0) as total_spent
        FROM bms_customer c
        LEFT JOIN bms_sale s ON c.customer_id = s.customer_id
        GROUP BY c.customer_id
        ORDER BY total_spent DESC
    `, (err, results) => {
        if (err) {
            console.error('Error generating customer purchases:', err);
            return res.status(500).json([]);
        }
        res.json(results || []);
    });
});

// Payment status summary
app.get('/api/reports/payment-summary', requireAuth, (req, res) => {
    db.query(`
        SELECT payment_status, COUNT(*) as count, SUM(total_amount) as total_amount
        FROM bms_sale
        GROUP BY payment_status
    `, (err, results) => {
        if (err) {
            console.error('Error generating payment summary:', err);
            return res.status(500).json([]);
        }
        res.json(results || []);
    });
});

// ============ DASHBOARD STATS - FIXED: Corrected table names ============
app.get('/api/dashboard/stats', requireAuth, (req, res) => {
    const queries = {
        customers: 'SELECT COUNT(*) as count FROM bms_customer',
        products: 'SELECT COUNT(*) as count FROM bms_product',
        sales: 'SELECT COUNT(*) as count FROM bms_sale',
        lowStock: 'SELECT COUNT(*) as count FROM bms_product WHERE quantity < 10',
        totalRevenue: 'SELECT COALESCE(SUM(total_amount), 0) as total FROM bms_sale WHERE payment_status = "Paid"',
        pendingPayments: 'SELECT COALESCE(SUM(total_amount), 0) as total FROM bms_sale WHERE payment_status = "Pending"'
    };
    
    db.query(queries.customers, (err, customersResult) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.query(queries.products, (err, productsResult) => {
            if (err) return res.status(500).json({ error: err.message });
            
            db.query(queries.sales, (err, salesResult) => {
                if (err) return res.status(500).json({ error: err.message });
                
                db.query(queries.lowStock, (err, lowStockResult) => {
                    if (err) return res.status(500).json({ error: err.message });
                    
                    db.query(queries.totalRevenue, (err, revenueResult) => {
                        if (err) return res.status(500).json({ error: err.message });
                        
                        db.query(queries.pendingPayments, (err, pendingResult) => {
                            if (err) return res.status(500).json({ error: err.message });
                            
                            res.json({
                                totalCustomers: customersResult[0].count,
                                totalProducts: productsResult[0].count,
                                totalSales: salesResult[0].count,
                                lowStockProducts: lowStockResult[0].count,
                                totalRevenue: revenueResult[0].total,
                                pendingPayments: pendingResult[0].total
                            });
                        });
                    });
                });
            });
        });
    });
});

// ============ TEST ROUTE ============
app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'BMS Backend is working perfectly!', 
        database: 'bms',
        tables: ['bms_users', 'bms_customer', 'bms_product', 'bms_sale'],
        status: 'connected',
        timestamp: new Date().toISOString()
    });
});

// ============ START SERVER ============
app.listen(PORT, () => {
    console.log(`
    ═══════════════════════════════════════════════════════════
    🚀 BMS Backend Server Started Successfully!
    ═══════════════════════════════════════════════════════════
    📡 Server URL: http://localhost:${PORT}
    🗄️  Database: bms
    📊 Tables: bms_users, bms_customer, bms_product, bms_sale
    🔐 Authentication: Ready
    🌐 CORS Enabled for: http://localhost:5173, http://localhost:5174
    ✅ Status: Ready to accept requests
    ═══════════════════════════════════════════════════════════
    `);
});