const { getCollection } = require('../config/db');
const { ApiError } = require('../utils/api-error');
const { mapDocument, mapId, toObjectId } = require('./mongo.utils');

const createCompany = async ({ name, website, description, location, createdBy }) => {
  const companies = getCollection('companies');
  const createdByObjectId = toObjectId(createdBy);
  const document = {
    name,
    website: website || '',
    description: description || '',
    location,
    created_by: createdByObjectId,
    created_at: new Date().toISOString(),
  };

  try {
    const result = await companies.insertOne(document);
    return {
      ...mapDocument({
        _id: result.insertedId,
        ...document,
      }),
      created_by: mapId(document.created_by),
    };
  } catch (error) {
    if (error && error.code === 11000) {
      throw new ApiError(409, 'A company with this name already exists.');
    }

    throw error;
  }
};

const listCompanies = async () => {
  const companies = getCollection('companies');
  const documents = await companies.find({}).sort({ created_at: -1 }).toArray();

  return documents.map((document) => ({
    ...mapDocument(document),
    created_by: mapId(document.created_by),
  }));
};

module.exports = {
  createCompany,
  listCompanies,
};
