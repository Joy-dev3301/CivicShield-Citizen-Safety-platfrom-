const Analytics = require('../models/analytics.model');

module.exports = {
  async overview(req, res) {
    const data = await Analytics.getOverview();
    res.json(data);
  },

  async byDistrict(req, res) {
    const rows = await Analytics.getByDistrict();
    res.json(rows);
  },

  async byCategory(req, res) {
    const rows = await Analytics.getByCategory();
    res.json(rows);
  },

  async staffPerformance(req, res) {
    const rows = await Analytics.getStaffPerformance();
    res.json(rows);
  },

  async bloodOverview(req, res) {
    const data = await Analytics.getBloodOverview();
    res.json(data);
  }
};