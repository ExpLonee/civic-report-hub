import request from 'supertest';
import app from '../server.js';
import db from '../db.js';

describe('Auth Endpoints', () => {
    beforeAll(() => {
        db.prepare('DELETE FROM users WHERE email != ?').run('admin@civic.gov');
    });

    it('should register a new citizen', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'John Doe',
                email: 'john@example.com',
                password: 'password123'
            });
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('token');
        expect(res.body.user).toHaveProperty('email', 'john@example.com');
        expect(res.body.user).toHaveProperty('role', 'citizen');
    });

    it('should not register with existing email', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'John Clone',
                email: 'john@example.com',
                password: 'password123'
            });
        
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('error', 'Email already exists');
    });

    it('should login an existing citizen', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'john@example.com',
                password: 'password123'
            });
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('token');
        expect(res.body.user).toHaveProperty('email', 'john@example.com');
    });

    it('should fail login with wrong password', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'john@example.com',
                password: 'wrongpassword'
            });
        
        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty('error', 'Invalid credentials');
    });

    it('should fail registration with missing fields', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Incomplete'
            });
        expect(res.statusCode).toBe(400);
    });

    it('should fail login with missing fields', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'john@example.com'
            });
        expect(res.statusCode).toBe(400);
    });
});
