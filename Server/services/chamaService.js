const pool = require('../config/db');

async function createChama(data, userId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Create the chama.
    const chamaResult = await client.query(
      `INSERT INTO public.chamas
        (name, monthly_amount, due_day, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, monthly_amount, due_day,
                 created_by, created_at`,
      [
        data.name,
        data.monthlyAmount,
        data.dueDay,
        userId
      ]
    );

    const chama = chamaResult.rows[0];

    // Automatically make the creator an admin.
    await client.query(
      `INSERT INTO public.chama_members
        (chama_id, user_id, role)
       VALUES ($1, $2, 'admin')`,
      [chama.id, userId]
    );

    await client.query('COMMIT');

    return {
      ...chama,
      role: 'admin'
    };

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;

  } finally {
    client.release();
  }
}

async function getUserChamas(userId) {
  const result = await pool.query(
    `SELECT
       c.id,
       c.name,
       c.monthly_amount,
       c.due_day,
       c.created_by,
       c.created_at,
       cm.role
     FROM public.chamas c
     INNER JOIN public.chama_members cm
       ON cm.chama_id = c.id
     WHERE cm.user_id = $1
     ORDER BY c.created_at DESC`,
    [userId]
  );

  return result.rows;
}

module.exports = {
  createChama,
  getUserChamas
};
