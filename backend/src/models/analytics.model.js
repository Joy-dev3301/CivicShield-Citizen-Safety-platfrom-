const pool = require('../config/db');

const Analytics = {
  async getOverview() {
    const [[reportStats]] = await pool.query(`
      SELECT
        COUNT(*) AS totalReports,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolvedReports,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingReports,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS inProgressReports
      FROM reports
    `);

    const [[emergencyStats]] = await pool.query(`
      SELECT
        COUNT(*) AS totalEmergencies,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completedEmergencies
      FROM emergency_requests
    `);

    return {
      totalReports: Number(reportStats.totalReports || 0),
      resolvedReports: Number(reportStats.resolvedReports || 0),
      pendingReports: Number(reportStats.pendingReports || 0),
      inProgressReports: Number(reportStats.inProgressReports || 0),
      totalEmergencies: Number(emergencyStats.totalEmergencies || 0),
      completedEmergencies: Number(emergencyStats.completedEmergencies || 0)
    };
  },

  async getByDistrict() {
    const [rows] = await pool.query(`
      SELECT d.name AS district_name, COUNT(r.id) AS total
      FROM reports r
      LEFT JOIN districts d ON d.id = r.district_id
      GROUP BY r.district_id, d.name
      ORDER BY total DESC
      LIMIT 15
    `);
    return rows;
  },

  async getByCategory() {
    const [rows] = await pool.query(`
      SELECT
        category,
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved
      FROM reports
      GROUP BY category
      ORDER BY total DESC
    `);
    return rows;
  },

  async getStaffPerformance() {
    const [rows] = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.email,
        COUNT(r.id) AS assigned_count,
        SUM(CASE WHEN r.status = 'resolved' THEN 1 ELSE 0 END) AS resolved_count
      FROM users u
      LEFT JOIN reports r ON r.assigned_staff_id = u.id
      WHERE u.role = 'staff'
      GROUP BY u.id, u.name, u.email
      ORDER BY resolved_count DESC
    `);
    return rows;
  },

  async getBloodOverview() {
    try {
      const [[stats]] = await pool.query(`SELECT COUNT(*) AS totalRequests FROM blood_requests`);
      return { totalRequests: Number(stats.totalRequests || 0) };
    } catch {
      return { totalRequests: 0 };
    }
  }
};

module.exports = Analytics;