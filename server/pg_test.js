const { Client } = require('pg');

const client = new Client({
    connectionString: 'postgresql://almost_perfect_db_user:K5GzC2ZNRr6mJ31YnF22mE6iE512R33o@dpg-cuseucl2ng1s73db3250-a.singapore-postgres.render.com/almost_perfect_db',
    ssl: { rejectUnauthorized: false }
});

async function runTest() {
    try {
        await client.connect();

        let res = await client.query("INSERT INTO users (user_id, email, role, points) VALUES ('guest', 'guest@example.com', 'user', 0) ON CONFLICT (user_id) DO NOTHING RETURNING *");
        console.log('INSERT GUEST:', res.rows);

        // This is exactly what the backend API query looks like
        let res2 = await client.query("INSERT INTO found_items (user_id, title, description, category, location, date_found) VALUES ('guest', 'Test', 'Test', 'other', 'Test', NOW()) RETURNING *");
        console.log('INSERT FOUND:', res2.rows);

    } catch (err) {
        console.error('CRASH:', err.message);
        console.error('DETAIL:', err.detail);
        console.error('HINT:', err.hint);
    } finally {
        await client.end();
    }
}

runTest();
