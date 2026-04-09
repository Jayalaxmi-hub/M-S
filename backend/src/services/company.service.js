const { createCompany, listCompanies } = require('../repositories/company.repository');
const { normalizeOptionalString, normalizeString } = require('../utils/validation');

const getAllCompanies = () => listCompanies();

const addCompany = ({ name, website, description, location, createdBy }) =>
  createCompany({
    name: normalizeString(name),
    website: normalizeOptionalString(website),
    description: normalizeOptionalString(description),
    location: normalizeString(location),
    createdBy,
  });

module.exports = {
  getAllCompanies,
  addCompany,
};
