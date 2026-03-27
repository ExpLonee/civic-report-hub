import request from 'supertest';
import app from '../server.js';
import db from '../db.js';

describe('Admin Endpoints', () => {
    let adminToken = '';
    let reportId = '';

    beforeAll(async () => {
        const adminRes = await request(app).post('/api/auth/login').send({ email: 'admin@civic.gov', password: 'Admin@123' });
        adminToken = adminRes.body.token;

        const info = db.prepare(`INSERT INTO reports (user_id, title, description, category, location_text) VALUES (1, 'Admin Test', 'Test desc', 'water', 'Loc')`).run();
        reportId = info.lastInsertRowid;
    });

    it('should fetch all users', async () => {
        const res = await request(app)
            .get('/api/admin/users')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBeTruthy();
    });

    it('should fetch all reports', async () => {
        const res = await request(app)
            .get('/api/admin/reports')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBeTruthy();
    });

    it('should create an authority user', async () => {
        const res = await request(app)
            .post('/api/admin/users/create-authority')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Admin2', email: `admin2_${Date.now()}@civic.gov`, password: 'pass', department: 'water' });

        expect(res.statusCode).toBe(200);
        expect(res.body.user).toHaveProperty('department', 'water');
    });

    it('should override category of a report', async () => {
        const res = await request(app)
            .patch(`/api/admin/reports/${reportId}/category`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ category: 'roads' });

        expect(res.statusCode).toBe(200);

        const check = db.prepare("SELECT category FROM reports WHERE id = ?").get(reportId);
        expect(check.category).toBe('roads');
    });
});
