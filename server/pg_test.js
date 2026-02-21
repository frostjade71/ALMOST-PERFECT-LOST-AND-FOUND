const { Client } = require('pg');
const fs = require('fs');

const client = new Client({
    connectionString: 'postgresql://almost_perfect_db_user:K5GzC2ZNRr6mJ31YnF22mE6iE512R33o@dpg-cuseucl2ng1s73db3250-a.singapore-postgres.render.com/almost_perfect_db',
    ssl: { rejectUnauthorized: false }
});

async function runTest() {
    let output = '';
    try {
        await client.connect();
        let res = await client.query("SELECT email, user_id FROM users WHERE role = 'admin'");
        output += 'Admins: ' + JSON.stringify(res.rows) + '\n';

        // What if user_id is the email? Let's check all users just in case it's small.
        let admins = res.rows;
        if (admins.length === 0) {
            output += 'No users found with role="admin"\n';
        }

    } catch (err) {
        output += 'CRASH: ' + err.message + '\n';
    } finally {
        fs.writeFileSync('admin_out.txt', output);
        await client.end();
    }
}

runTest();
