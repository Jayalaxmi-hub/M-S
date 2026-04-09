const { getCollection } = require('../config/db');
const { mapDocument, mapId, toObjectId } = require('./mongo.utils');

const getProfileByUserId = async (userId) => {
  const profiles = getCollection('profiles');
  const userObjectId = toObjectId(userId);

  if (!userObjectId) {
    return null;
  }

  const document = await profiles.findOne({ user_id: userObjectId });

  if (!document) {
    return null;
  }

  return {
    ...mapDocument(document),
    user_id: mapId(document.user_id),
  };
};

const upsertProfile = async ({ userId, skills, experience, resumeUrl }) => {
  const profiles = getCollection('profiles');
  const userObjectId = toObjectId(userId);

  if (!userObjectId) {
    return null;
  }

  const now = new Date().toISOString();

  await profiles.updateOne(
    { user_id: userObjectId },
    {
      $set: {
        skills,
        experience,
        resume_url: resumeUrl || '',
        updated_at: now,
      },
      $setOnInsert: {
        user_id: userObjectId,
        created_at: now,
      },
    },
    { upsert: true }
  );

  return getProfileByUserId(userId);
};

module.exports = {
  getProfileByUserId,
  upsertProfile,
};
