import { jest } from '@jest/globals';

jest.unstable_mockModule('../services/classifier.js', () => ({
    classifyReport: jest.fn().mockResolvedValue({ category: 'roads', confidence: 0.9, reasoning: 'Mock reasoning' })
}));

// We must dynamically import the app after mocking the module
const request = (await import('supertest')).default;
const app = (await import('../server.js')).default;
const db = (await import('../db.js')).default;

describe('Reports Endpoints', () => {
    let token = '';

    beforeAll(async () => {
        db.prepare('DELETE FROM users WHERE email != ?').run('admin@civic.gov');
        db.prepare('DELETE FROM reports').run();
        
        // Register a user to get token
        const res = await request(app)
            .post('/api/auth/register')
            .send({ name: 'Report User', email: 'report@example.com', password: 'password123' });
        token = res.body.token;
    });

    it('should create a report', async () => {
        const res = await request(app)
            .post('/api/reports')
            .set('Authorization', `Bearer ${token}`)
            .field('title', 'Pothole')
            .field('description', 'There is a huge pothole on main street that needs fixing right now.')
            .field('location_text', 'Main Street');

        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('title', 'Pothole');
        expect(res.body).toHaveProperty('category', 'roads');
    });

    it('should fetch my reports', async () => {
        const res = await request(app)
            .get('/api/reports/mine')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0]).toHaveProperty('title', 'Pothole');
    });

    it('should fail without token', async () => {
        const res = await request(app).get('/api/reports/mine');
        expect(res.statusCode).toBe(401);
    });

    it('should return error for short description', async () => {
        const res = await request(app)
            .post('/api/reports')
            .set('Authorization', `Bearer ${token}`)
            .field('title', 'Pothole')
            .field('description', 'Too short')
            .field('location_text', 'Main Street');

        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('error', 'Description must be at least 20 characters long');
    });
});
