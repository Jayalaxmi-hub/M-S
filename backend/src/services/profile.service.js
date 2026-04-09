const { getProfileByUserId, upsertProfile } = require('../repositories/profile.repository');
const { normalizeOptionalString, normalizeSkills } = require('../utils/validation');

const getProfile = (userId) => getProfileByUserId(userId);

const saveProfile = ({ userId, skills, experience, resumeUrl }) =>
  upsertProfile({
    userId,
    skills: normalizeSkills(skills),
    experience: normalizeOptionalString(experience),
    resumeUrl: normalizeOptionalString(resumeUrl),
  });

module.exports = {
  getProfile,
  saveProfile,
};
