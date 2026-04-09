const { getPlatformOverview } = require('../services/admin.service');

const getAdminOverviewController = async (req, res) => {
  const overview = await getPlatformOverview();
  res.status(200).json({ success: true, ...overview });
};

module.exports = {
  getAdminOverviewController,
};
