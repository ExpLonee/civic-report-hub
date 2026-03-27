import request from 'supertest';
import app from '../server.js';
import db from '../db.js';

describe('Authority Endpoints', () => {
    let authToken = '';
    let reportId = '';
    let otherReportId = '';

    beforeAll(async () => {
        const adminRes = await request(app).post('/api/auth/login').send({ email: 'admin@civic.gov', password: 'Admin@123' });
        const adminToken = adminRes.body.token;

        const email = `auth_${Date.now()}@civic.gov`;
        await request(app)
            .post('/api/admin/users/create-authority')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Auth', email: email, password: 'pass', department: 'roads' });
        
        const loginRes = await request(app).post('/api/auth/login').send({ email: email, password: 'pass' });
        authToken = loginRes.body.token;

        const info = db.prepare(`INSERT INTO reports (user_id, title, description, category, location_text) VALUES (1, 'Test', 'Test desc', 'roads', 'Loc')`).run();
        reportId = info.lastInsertRowid;

        const info2 = db.prepare(`INSERT INTO reports (user_id, title, description, category, location_text) VALUES (1, 'Test2', 'Test desc2', 'water', 'Loc')`).run();
        otherReportId = info2.lastInsertRowid;
    });

    it('should fetch department reports', async () => {
        const res = await request(app)
            .get('/api/authority/reports')
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.length).toBeGreaterThan(0);
        expect(res.body[0]).toHaveProperty('category', 'roads');
    });

    it('should update report status', async () => {
        const res = await request(app)
            .patch(`/api/authority/reports/${reportId}/status`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({ status: 'in_progress', authority_note: 'Working on it' });

        expect(res.statusCode).toBe(200);

        const check = db.prepare("SELECT status FROM reports WHERE id = ?").get(reportId);
        expect(check.status).toBe('in_progress');
    });

    it('should not update report from other department', async () => {
        const res = await request(app)
            .patch(`/api/authority/reports/${otherReportId}/status`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({ status: 'in_progress', authority_note: 'Working on it' });

        expect(res.statusCode).toBe(403);
    });
});
