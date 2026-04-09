const { addCompany, getAllCompanies } = require('../services/company.service');
const { ApiError } = require('../utils/api-error');
const { validateCompanyPayload } = require('../models/company.model');

const listCompaniesController = async (req, res) => {
  const companies = await getAllCompanies();
  res.status(200).json({ success: true, companies });
};

const createCompanyController = async (req, res) => {
  const { name, website, description, location } = req.body;
  const validationError = validateCompanyPayload({ name, website, description, location });

  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const company = await addCompany({
    name,
    website,
    description,
    location,
    createdBy: req.user.sub,
  });

  res.status(201).json({ success: true, company });
};

module.exports = {
  listCompaniesController,
  createCompanyController,
};
