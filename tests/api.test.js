const request = require('supertest');
const app = require('../src/app');

describe('API Integration Tests', () => {

    describe('GET /health', () => {
        test('should return 200 OK', async () => {
            const response = await request(app).get('/health');
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ status: 'OK' });
        });
    });

    describe('GET /students', () => {
        test('should return list of students', async () => {
            const response = await request(app).get('/students');
            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThanOrEqual(2);
        });
    });

    describe('POST /students', () => {
        test('should create a student with valid data', async () => {
            const newStudent = { name: 'Charlie', email: 'charlie@test.com' };
            const response = await request(app)
                .post('/students')
                .send(newStudent);
            
            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('id');
            expect(response.body.name).toBe('Charlie');
        });

        test('should reject if data is missing', async () => {
            const response = await request(app)
                .post('/students')
                .send({ name: 'Charlie' }); // Email manquant
            
            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Name and email are required');
        });

        test('should reject if email is invalid', async () => {
            const response = await request(app)
                .post('/students')
                .send({ name: 'Charlie', email: 'not-an-email' });
            
            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Invalid email format');
        });
    });
});