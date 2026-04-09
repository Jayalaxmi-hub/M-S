const { getProfile, saveProfile } = require('../services/profile.service');
const { ApiError } = require('../utils/api-error');
const { validateProfilePayload } = require('../models/profile.model');

const getMyProfileController = async (req, res) => {
  const profile = await getProfile(req.user.sub);
  res.status(200).json({ success: true, profile });
};

const upsertMyProfileController = async (req, res) => {
  const skills = Array.isArray(req.body.skills) ? req.body.skills : [];
  const experience = req.body.experience || '';
  const resumeUrl = req.body.resumeUrl || '';
  const validationError = validateProfilePayload({
    skills: req.body.skills,
    experience,
    resumeUrl,
  });

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const profile = await saveProfile({
    userId: req.user.sub,
    skills,
    experience,
    resumeUrl,
  });

  res.status(200).json({ success: true, profile });
};

module.exports = {
  getMyProfileController,
  upsertMyProfileController,
};
