const express = require('express');
const { isValidEmail } = require('./validators');

const app = express();
app.use(express.json());

// Base de données en mémoire (pour l'exercice)
let students = [
    { id: 1, name: 'Alice', email: 'alice@test.com' },
    { id: 2, name: 'Bob', email: 'bob@test.com' }
];

// --- ROUTES ---

// Route 1 : Vérifier que l'API fonctionne
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});

// Route 2 : Récupérer tous les étudiants
app.get('/students', (req, res) => {
    res.status(200).json(students);
});

// Route 3 : Ajouter un étudiant
app.post('/students', (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }

    if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
    }

    const newStudent = { id: students.length + 1, name, email };
    students.push(newStudent);

    res.status(201).json(newStudent);
});


module.exports = app;