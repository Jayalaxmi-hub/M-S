const { ObjectId } = require('../config/db');

const toObjectId = (value) => {
  if (!value) {
    return null;
  }

  if (value instanceof ObjectId) {
    return value;
  }

  try {
    return new ObjectId(String(value));
  } catch (error) {
    return null;
  }
};

const mapId = (value) => (value ? value.toString() : null);

const mapDocument = (document) => {
  if (!document) {
    return null;
  }

  const { _id, ...rest } = document;
  return {
    id: mapId(_id),
    ...rest,
  };
};

module.exports = {
  toObjectId,
  mapId,
  mapDocument,
};
