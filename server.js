// --- DEPENDENCIES ---
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const cors = require('cors');
const { Web3 } = require('web3');
require('dotenv').config();

// --- INITIALIZATIONS ---
const app = express();

// --- SECURITY CHECKS ---
const SESSION_SECRET = process.env.SESSION_SECRET;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const SENDER_ADDRESS = process.env.SENDER_ADDRESS;
const SENDER_PRIVATE_KEY = process.env.SENDER_PRIVATE_KEY;

if (!SESSION_SECRET || !CONTRACT_ADDRESS || !SENDER_ADDRESS || !SENDER_PRIVATE_KEY) {
    console.error("FATAL ERROR: One or more required variables (SESSION_SECRET, CONTRACT_ADDRESS, SENDER_ADDRESS, SENDER_PRIVATE_KEY) are not set in the .env file.");
    process.exit(1);
}

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// --- DATABASE CONNECTION ---
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hospital_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

// Check Database Connection on Startup
(async () => {
  try {
    await db.query('SELECT 1');
    console.log('✅ Database connection successful.');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
  }
})();

// --- BLOCKCHAIN SETUP ---
const web3 = new Web3(process.env.WEB3_PROVIDER_URL || 'http://127.0.0.1:7545');
const contractABI = require('./contractabi.json'); // Assumes ABI is in a separate file
const contract = new web3.eth.Contract(contractABI, CONTRACT_ADDRESS);
const senderAccount = web3.eth.accounts.privateKeyToAccount(SENDER_PRIVATE_KEY);
web3.eth.accounts.wallet.add(senderAccount);


// --- AUTHENTICATION MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, SESSION_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// ===============================
// === REGISTRATION ENDPOINTS ====
// ===============================
app.post('/api/patient/register', async (req, res) => {
    try {
        const { name, email: id, password } = req.body;
        if (!id || !name || !password) return res.status(400).json({ success: false, error: 'Missing critical fields.' });
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute('INSERT INTO patients (patient_id, name, password) VALUES (?, ?, ?)', [id, name, hashedPassword]);
        res.status(201).json({ success: true, message: 'Registration successful! Please log in.' });
    } catch (e) {
        console.error("Patient Registration error:", e);
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, error: 'Email Address (ID) is already in use.' });
        res.status(500).json({ success: false, error: 'Registration failed due to a server error.' });
    }
});

app.post('/api/doctor/register', async (req, res) => {
    try {
        const { name, email: id, password, specialization } = req.body;
        if (!id || !name || !password || !specialization) return res.status(400).json({ success: false, error: 'Missing required fields.' });
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute('INSERT INTO doctors (doctor_id, name, password, specialization) VALUES (?, ?, ?, ?)', [id, name, hashedPassword, specialization]);
        res.status(201).json({ success: true, message: 'Doctor registered successfully.' });
    } catch (e) {
        console.error("Doctor Registration error:", e);
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, error: 'Email Address (ID) is already in use.' });
        res.status(500).json({ success: false, error: 'Registration failed due to a server error.' });
    }
});

app.post('/api/hospital/register', async (req, res) => {
    try {
        const { hospital_name: name, email: id, password } = req.body;
        if (!id || !name || !password) return res.status(400).json({ success: false, error: 'Missing required fields for hospital registration.' });
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute('INSERT INTO hospitals (email, name, password) VALUES (?, ?, ?)', [id, name, hashedPassword]);
        res.status(201).json({ success: true, message: 'Hospital registered successfully.' });
    } catch (e) {
        console.error("Hospital Registration error:", e);
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, error: 'Registration failed. The Email Address is already in use.' });
        res.status(500).json({ success: false, error: 'Registration failed due to a server error.' });
    }
});

// ===============================
// ===== LOGIN ENDPOINTS =========
// ===============================
async function handleUserLogin(req, res, table, dbIdField, userType, formIdField) {
    const id = req.body[formIdField];
    const { password } = req.body;
    if (!id || !password) return res.status(400).json({ success: false, error: `'${formIdField}' and 'password' are required.` });
    try {
        const [rows] = await db.execute(`SELECT * FROM ${table} WHERE ${dbIdField} = ?`, [id]);
        if (rows.length === 0) return res.status(401).json({ success: false, error: 'Invalid credentials.' });
        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials.' });
        const token = jwt.sign({ id: user[dbIdField], name: user.name, type: userType }, SESSION_SECRET, { expiresIn: '8h' });
        res.json({ success: true, token, user: { id: user[dbIdField], name: user.name, type: userType } });
    } catch (e) {
        console.error(`${userType} Login error:`, e);
        res.status(500).json({ success: false, error: 'Login failed due to a server error.' });
    }
}

app.post('/api/patient/login', (req, res) => handleUserLogin(req, res, 'patients', 'name', 'patient', 'name'));
app.post('/api/doctor/login', (req, res) => handleUserLogin(req, res, 'doctors', 'doctor_id', 'doctor', 'email'));
app.post('/api/hospital/login', (req, res) => handleUserLogin(req, res, 'hospitals', 'email', 'hospital', 'email'));


// ===============================
// ==== DASHBOARD & API ROUTES ===
// ===============================
// FOR DOCTOR DASHBOARD: Fetches appointments for the logged-in doctor
app.get('/api/doctor/appointments', authenticateToken, async (req, res) => {
    // Check if the logged-in user is a doctor
    if (req.user.type !== 'doctor') return res.sendStatus(403); // Forbidden

    try {
        // NOTE: This assumes you have an 'appointments' table.
        const [appointments] = await db.query(`
            SELECT a.id AS consulting_id, p.name AS patient_name, p.gender, a.appointment_time, a.status
            FROM appointments a
            JOIN patients p ON a.patient_id = p.patient_id
            WHERE a.doctor_id = ?
            ORDER BY a.appointment_time DESC`, 
            [req.user.id]
        );
        res.json(appointments);
    } catch (error) {
        console.error("Error fetching doctor appointments:", error);
        res.status(500).json({ error: 'Failed to fetch appointments.' });
    }
});

// FOR HOSPITAL DASHBOARD: Fetches all appointments in the system
app.get('/api/all-appointments', authenticateToken, async (req, res) => {
    try {
        // NOTE: This also assumes you have an 'appointments' table.
         const [appointments] = await db.query(`
            SELECT a.id AS appointment_id, p.name AS patient_name, d.name AS doctor_name, a.appointment_time, a.status
            FROM appointments a
            JOIN patients p ON a.patient_id = p.patient_id
            JOIN doctors d ON a.doctor_id = d.doctor_id
            ORDER BY a.appointment_time DESC`
        );
        res.json(appointments);
    } catch (error) {
        console.error("Error fetching all appointments:", error);
        res.status(500).json({ error: 'Failed to fetch appointments.' });
    }
});
// Get a list of all doctors (replaces /api/available-doctors)
app.get('/api/doctors', authenticateToken, async (req, res) => {
    try {
        // NOTE: I've standardized table names to be plural. Make sure your table is 'doctors'.
        const [doctors] = await db.query('SELECT doctor_id, name, specialization FROM doctors');
        res.json(doctors);
    } catch (error) {
        console.error("Error fetching doctors:", error);
        res.status(500).json({ error: 'Failed to fetch doctors.' });
    }
});




// Get a patient's medical history from the blockchain
app.get('/api/history/:patientId', authenticateToken, async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const records = await contract.methods.getHistory(String(patientId)).call({ from: SENDER_ADDRESS });
        if (!records || records.length === 0) return res.json({ history: [] });
        const results = records.map(rec => ({
            doctorName: rec.doctorName,
            disease: rec.disease,
            data: rec.prescriptionText,
            timestamp: rec.timestamp.toString(),
        })).reverse();
        res.json({ history: results });
    } catch (e) {
        console.error("API Error in /api/history:", e);
        res.status(500).json({ error: 'Failed to retrieve history: ' + e.message });
    }
});

// Add a prescription to the blockchain
app.post('/api/prescription', authenticateToken, async (req, res) => {
    if (req.user.type !== 'doctor') return res.sendStatus(403);
    try {
        const { patientId, disease, text } = req.body;
        const doctorName = req.user.name;
        if (!patientId || !disease || !text) return res.status(400).json({ error: "patientId, disease, and text are required" });
        
        const contractMethod = contract.methods.addHistory(String(patientId), doctorName, disease, text);
        const estimatedGas = await contractMethod.estimateGas({ from: SENDER_ADDRESS });
        const receipt = await contractMethod.send({ from: SENDER_ADDRESS, gas: estimatedGas });
        
        res.json({ success: true, transactionHash: receipt.transactionHash });
    } catch (e) {
        console.error("API Error in /api/prescription:", e);
        res.status(500).json({ error: 'Blockchain transaction failed: ' + e.message });
    }
});


// ===============================
// ====== SERVER STARTUP =========
// ===============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});