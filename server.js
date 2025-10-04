// --- DEPENDENCIES ---
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const cors = require('cors');
const { Web3 } = require('web3');
<<<<<<< HEAD
=======
const crypto = require('crypto'); // ✅ Added for generating random IDs
const multer = require('multer'); // ✅ Added for handling form data
>>>>>>> 0934e72 (Initial commit after modifying project)
require('dotenv').config();

// --- INITIALIZATIONS ---
const app = express();
<<<<<<< HEAD
=======
const upload = multer(); // ✅ Initialize multer
>>>>>>> 0934e72 (Initial commit after modifying project)

// --- SECURITY CHECKS ---
const SESSION_SECRET = process.env.SESSION_SECRET;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const SENDER_ADDRESS = process.env.SENDER_ADDRESS;
const SENDER_PRIVATE_KEY = process.env.SENDER_PRIVATE_KEY;

if (!SESSION_SECRET || !CONTRACT_ADDRESS || !SENDER_ADDRESS || !SENDER_PRIVATE_KEY) {
    console.error("FATAL ERROR: One or more required variables are not set in the .env file.");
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

// --- BLOCKCHAIN SETUP ---
const web3 = new Web3(process.env.WEB3_PROVIDER_URL || 'http://127.0.0.1:7545');
<<<<<<< HEAD
const contractABI = require('./contractabi.json');
const contract = new web3.eth.Contract(contractABI, CONTRACT_ADDRESS);

// FINAL FIX: Sanitize the private key to ensure it's in the correct format.
=======
const contractABI = require('./contractABI.json');
const contract = new web3.eth.Contract(contractABI, CONTRACT_ADDRESS);

// Sanitize the private key to ensure it's in the correct format.
>>>>>>> 0934e72 (Initial commit after modifying project)
let cleanPrivateKey = SENDER_PRIVATE_KEY.trim();
if (!cleanPrivateKey.startsWith('0x')) {
    cleanPrivateKey = '0x' + cleanPrivateKey;
}
const senderAccount = web3.eth.accounts.privateKeyToAccount(cleanPrivateKey);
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
<<<<<<< HEAD
        const { name, email: id, password } = req.body;
        if (!id || !name || !password) return res.status(400).json({ success: false, error: 'Missing critical fields.' });
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute('INSERT INTO patients (patient_id, name, password) VALUES (?, ?, ?)', [id, name, hashedPassword]);
        res.status(201).json({ success: true, message: 'Registration successful! Please log in.' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, error: 'Email Address (ID) is already in use.' });
=======
        const { name, email, password, contact_number, address, gender, dob } = req.body;
        if (!email || !name || !password) return res.status(400).json({ success: false, error: 'Missing critical fields.' });
        
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute(
            'INSERT INTO patient (name, email, password, contact_number, address, gender, dob) VALUES (?, ?, ?, ?, ?, ?, ?)', 
            [name, email, hashedPassword, contact_number, address, gender, dob]
        );
        res.status(201).json({ success: true, message: 'Registration successful! Please log in.' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, error: 'Email Address is already in use.' });
        console.error("Patient registration error:", e);
>>>>>>> 0934e72 (Initial commit after modifying project)
        res.status(500).json({ success: false, error: 'Registration failed due to a server error.' });
    }
});

<<<<<<< HEAD
// FIX: Correctly register a new doctor with all details from the form
app.post('/api/doctor/register', async (req, res) => {
    try {
        // ✅ Destructure ALL fields from the registration form body
        const { name, email, password, contact_number, specialization, hospital_name, availability_status } = req.body;

        // Basic validation
=======
app.post('/api/doctor/register', async (req, res) => {
    try {
        const { name, email, password, contact_number, specialization, hospital_name, availability_status } = req.body;

>>>>>>> 0934e72 (Initial commit after modifying project)
        if (!email || !name || !password || !specialization) {
            return res.status(400).json({ success: false, error: 'Missing required fields.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
<<<<<<< HEAD

        // ✅ Use the correct 'doctor' table and insert into the correct columns
        // NOTE: We do not insert 'doctor_id' because it's an auto-incrementing field.
=======
        
>>>>>>> 0934e72 (Initial commit after modifying project)
        await db.execute(
            'INSERT INTO doctor (name, email, password, contact_number, specialization, hospital_name, availability_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, contact_number, specialization, hospital_name, availability_status]
        );
<<<<<<< HEAD

=======
>>>>>>> 0934e72 (Initial commit after modifying project)
        res.status(201).json({ success: true, message: 'Doctor registered successfully.' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, error: 'Email Address is already in use.' });
        }
        console.error("Doctor registration error:", e);
        res.status(500).json({ success: false, error: 'Registration failed due to a server error.' });
    }
});
<<<<<<< HEAD
app.post('/api/hospital/register', async (req, res) => {
    try {
        const { hospital_name: name, email: id, password } = req.body;
        if (!id || !name || !password) return res.status(400).json({ success: false, error: 'Missing required fields for hospital registration.' });
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute('INSERT INTO hospitals (email, name, password) VALUES (?, ?, ?)', [id, name, hashedPassword]);
        res.status(201).json({ success: true, message: 'Hospital registered successfully.' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, error: 'Registration failed. The Email Address is already in use.' });
=======

app.post('/api/hospital/register', async (req, res) => {
    try {
        const { hospital_name, email, password, phone, address, num_beds, specialties } = req.body;
        if (!email || !hospital_name || !password) return res.status(400).json({ success: false, error: 'Missing required fields for hospital registration.' });
        
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.execute(
            'INSERT INTO hospitals (hospital_name, email, password, phone, address, num_beds, specialties) VALUES (?, ?, ?, ?, ?, ?, ?)', 
            [hospital_name, email, hashedPassword, phone, address, num_beds, specialties]
        );
        res.status(201).json({ success: true, message: 'Hospital registered successfully.' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, error: 'Registration failed. The Email Address is already in use.' });
        console.error("Hospital registration error:", e);
>>>>>>> 0934e72 (Initial commit after modifying project)
        res.status(500).json({ success: false, error: 'Registration failed due to a server error.' });
    }
});

<<<<<<< HEAD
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
        res.status(500).json({ success: false, error: 'Login failed due to a server error.' });
    }
}

app.post('/api/patient/login', (req, res) => handleUserLogin(req, res, 'patients', 'name', 'patient', 'name'));
app.post('/api/doctor/login', (req, res) => handleUserLogin(req, res, 'doctors', 'doctor_id', 'doctor', 'email'));
app.post('/api/hospital/login', (req, res) => handleUserLogin(req, res, 'hospitals', 'email', 'hospital', 'email'));
=======

// ===============================
// ===== LOGIN ENDPOINTS =========
// ===============================
app.post('/api/patient/login', async (req, res) => {
    try {
        const { name, password } = req.body;
        if (!name || !password) return res.status(400).json({ success: false, error: `Name and password are required.` });

        const [rows] = await db.execute(`SELECT * FROM patient WHERE name = ?`, [name]);
        if (rows.length === 0) return res.status(401).json({ success: false, error: 'Invalid credentials.' });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials.' });

        const token = jwt.sign({ id: user.patient_id, name: user.name, type: 'patient' }, SESSION_SECRET, { expiresIn: '8h' });
        res.json({ success: true, token });
    } catch (e) {
        console.error("Patient login error:", e);
        res.status(500).json({ success: false, error: 'Login failed due to a server error.' });
    }
});

app.post('/api/doctor/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ success: false, error: `Email and password are required.` });
        
        const [rows] = await db.execute(`SELECT * FROM doctor WHERE email = ?`, [email]);
        if (rows.length === 0) return res.status(401).json({ success: false, error: 'Invalid credentials.' });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials.' });
        
        const token = jwt.sign({ id: user.doctor_id, name: user.name, type: 'doctor' }, SESSION_SECRET, { expiresIn: '8h' });
        res.json({ success: true, token });
    } catch (e) {
        console.error("Doctor login error:", e);
        res.status(500).json({ success: false, error: 'Login failed due to a server error.' });
    }
});

app.post('/api/hospital/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ success: false, error: `Email and password are required.` });

        const [rows] = await db.execute(`SELECT * FROM hospitals WHERE email = ?`, [email]);
        if (rows.length === 0) return res.status(401).json({ success: false, error: 'Invalid credentials.' });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials.' });

        const token = jwt.sign({ id: user.id, name: user.hospital_name, type: 'hospital' }, SESSION_SECRET, { expiresIn: '8h' });
        res.json({ success: true, token });
    } catch (e) {
        console.error("Hospital login error:", e);
        res.status(500).json({ success: false, error: 'Login failed due to a server error.' });
    }
});

>>>>>>> 0934e72 (Initial commit after modifying project)

// =================================== //
// === DASHBOARD & APPOINTMENT API === //
// =================================== //
<<<<<<< HEAD

// FIX: Corrected table name and added columns for the patient dashboard
app.get('/api/doctors', authenticateToken, async (req, res) => {
    try {
        // ✅ SELECTS the missing hospital_name and availability_status columns
        // ✅ USES the correct 'doctor' table name
=======
app.get('/api/doctors', authenticateToken, async (req, res) => {
    try {
>>>>>>> 0934e72 (Initial commit after modifying project)
        const [doctors] = await db.query(
            'SELECT doctor_id, name, specialization, hospital_name, availability_status FROM doctor'
        );
        res.json(doctors);
    } catch (error) {
        console.error("Error in /api/doctors:", error);
        res.status(500).json({ error: 'Failed to fetch doctors.' });
    }
});

app.get('/api/doctor-details/:id', authenticateToken, async (req, res) => {
    try {
<<<<<<< HEAD
        const [rows] = await db.query('SELECT name, specialization FROM doctors WHERE doctor_id = ?', [req.params.id]);
=======
        const [rows] = await db.query('SELECT name, specialization FROM doctor WHERE doctor_id = ?', [req.params.id]);
>>>>>>> 0934e72 (Initial commit after modifying project)
        if (rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch doctor details.' });
    }
});

app.post('/api/appointments', authenticateToken, async (req, res) => {
    try {
        const { doctor_id, appointment_time } = req.body;
        const patient_id = req.user.id;
<<<<<<< HEAD
        await db.execute('INSERT INTO appointments (patient_id, doctor_id, appointment_time, status) VALUES (?, ?, ?, ?)', [patient_id, doctor_id, appointment_time, 'Pending']);
        res.status(201).json({ message: 'Appointment booked successfully and is now pending approval.' });
    } catch (error) {
=======
        
        // ✅ FIX: Generate a random 8-character consulting ID
        const consulting_id = crypto.randomBytes(4).toString('hex');
        
        // ✅ FIX: Insert the new consulting_id into the database
        await db.execute('INSERT INTO appointment (consulting_id, patient_id, doctor_id, appointment_time, status) VALUES (?, ?, ?, ?, ?)', [consulting_id, patient_id, doctor_id, appointment_time, 'Pending']);
        
        res.status(201).json({ message: 'Appointment booked successfully and is now pending approval.' });
    } catch (error) {
        console.error("Appointment booking error:", error);
>>>>>>> 0934e72 (Initial commit after modifying project)
        res.status(500).json({ error: 'Failed to book appointment.' });
    }
});

<<<<<<< HEAD
// FIX: Corrected query for the doctor's appointments view
app.get('/api/doctor/appointments', authenticateToken, async (req, res) => {
    if (req.user.type !== 'doctor') return res.sendStatus(403);
    try {
        // ✅ USES correct 'appointment' and 'patient' table names
        // ✅ SELECTS patient_id needed for action links
        // ✅ SELECTS consulting_id directly
=======
app.get('/api/doctor/appointments', authenticateToken, async (req, res) => {
    if (req.user.type !== 'doctor') return res.sendStatus(403);
    try {
>>>>>>> 0934e72 (Initial commit after modifying project)
        const [appointments] = await db.query(`
            SELECT 
                a.consulting_id, 
                p.patient_id,
                p.name AS patient_name, 
                p.gender, 
                a.appointment_time, 
                a.status
            FROM appointment a 
            JOIN patient p ON a.patient_id = p.patient_id
            WHERE a.doctor_id = ? AND a.status = 'Approved' 
            ORDER BY a.appointment_time DESC`, [req.user.id]
        );
        res.json(appointments);
    } catch (error) {
        console.error("Error in /api/doctor/appointments:", error);
        res.status(500).json({ error: 'Failed to fetch appointments.' });
    }
});

<<<<<<< HEAD
// FIX: Corrected query for the hospital dashboard to view all appointments
app.get('/api/all-appointments', authenticateToken, async (req, res) => {
    try {
        // ✅ USES correct 'appointment', 'patient', and 'doctor' table names
        // ✅ SELECTS appointment_id correctly
=======
app.get('/api/all-appointments', authenticateToken, async (req, res) => {
    try {
>>>>>>> 0934e72 (Initial commit after modifying project)
        const [appointments] = await db.query(`
            SELECT 
                a.appointment_id, 
                p.name AS patient_name, 
                d.name AS doctor_name, 
                a.appointment_time, 
                a.status
            FROM appointment a 
            JOIN patient p ON a.patient_id = p.patient_id 
            JOIN doctor d ON a.doctor_id = d.doctor_id
            ORDER BY a.appointment_time DESC`);
        res.json(appointments);
    } catch (error) {
        console.error("Error in /api/all-appointments:", error);
        res.status(500).json({ error: 'Failed to fetch appointments.' });
    }
});

<<<<<<< HEAD
// FIX: Correctly update an appointment's status
app.put('/api/appointments/:id/status', authenticateToken, async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params; // Get appointment ID from URL parameter

        // ✅ Use the correct 'appointment' table and 'appointment_id' column
        await db.execute('UPDATE appointment SET status = ? WHERE appointment_id = ?', [status, id]);
        
=======
app.put('/api/appointments/:id/status', authenticateToken, async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;
        await db.execute('UPDATE appointment SET status = ? WHERE appointment_id = ?', [status, id]);
>>>>>>> 0934e72 (Initial commit after modifying project)
        res.json({ message: `Appointment status updated to ${status}` });
    } catch (error) {
        console.error("Error updating status:", error);
        res.status(500).json({ error: 'Failed to update status.' });
    }
});

// ===============================
// ==== BLOCKCHAIN API ROUTES ====
// ===============================
app.get('/api/history/:patientId', authenticateToken, async (req, res) => {
    try {
        const patientId = req.params.patientId;
        const records = await contract.methods.getHistory(String(patientId)).call({ from: SENDER_ADDRESS });
        if (!records || records.length === 0) return res.json({ history: [] });
        const results = records.map(rec => ({
            doctorName: rec.doctorName, disease: rec.disease,
            data: rec.prescriptionText, timestamp: rec.timestamp.toString(),
        })).reverse();
        res.json({ history: results });
    } catch (e) {
        res.status(500).json({ error: 'Failed to retrieve history: ' + e.message });
    }
});
<<<<<<< HEAD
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
        res.status(500).json({ error: 'Blockchain transaction failed: ' + e.message });
    }
});

=======

// ✅ FIX: Use multer middleware to parse multipart/form-data
app.post('/api/prescription', authenticateToken, upload.none(), async (req, res) => {
    if (req.user.type !== 'doctor') return res.sendStatus(403);
    try {
        // Form fields are now in req.body thanks to multer
        const { patient_id, disease, text } = req.body;
        const doctorName = req.user.name;

        if (!patient_id || !disease || !text) {
             return res.status(400).json({ success: false, error: "patient_id, disease, and text are required" });
        }
        
        const contractMethod = contract.methods.addHistory(String(patient_id), doctorName, disease, text);
        const estimatedGas = await contractMethod.estimateGas({ from: SENDER_ADDRESS });
        const receipt = await contractMethod.send({ from: SENDER_ADDRESS, gas: estimatedGas });
        res.json({ success: true, transactionHash: receipt.transactionHash });

    } catch (e) {
        console.error("Blockchain error:", e);
        res.status(500).json({ success: false, error: 'Blockchain transaction failed: ' + e.message });
    }
});


>>>>>>> 0934e72 (Initial commit after modifying project)
// ===============================
// ====== SERVER STARTUP =========
// ===============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
<<<<<<< HEAD
});
=======
});



// shiva
>>>>>>> 0934e72 (Initial commit after modifying project)
