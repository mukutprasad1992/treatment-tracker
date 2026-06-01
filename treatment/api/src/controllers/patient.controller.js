const auditTrail = require('../middlewares/auditlogs');
const PatientService = require('../services/patient');
const logger = require("../util/logger");

const patientlist = async (req, res, next) => {
  try {
    const patientlist = await PatientService.getAllPatient();
    logger.info(`Patient list has been fetched successfully.`);
    res.status(200).json({ patientlist });
  } catch (error) {
    logger.error(`Error while fetching patient list: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const getPatient = async (req, res, next) => {
  try {
    const patientId = req.params.id;
    const patient = await PatientService.getPatient(patientId);
    logger.info(`Patient details has been fetched successfully.`);
    res.status(200).json({ patient });
  } catch (error) {
    logger.error(`Error while fetching the patient details: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

const getTreatmentForPatientSubject = async (req, res, next) => {
  try {
    const therapyID = req.params.id;
    const getTreatmentDetails =
      await PatientService.getTreatmentForPatientSubject(therapyID);
    logger.info(`Treatment details for patient has been fetched successfully.`);
    res.status(200).json({ getTreatmentDetails });
  } catch (error) {
    logger.error(
      `Error while fetching the treatment details: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const verifyid = async (req, res, next) => {
  try {
    const { id, orderis } = req.params;
    const patient = await PatientService.getPatient(id, orderis);
    if (patient && patient.length > 0) {
      logger.info(`Duplicate key check: Patient ID ${id} exists.`);
      res.status(200).json({ message: "Duplicate key", isDuplicate: true });
    } else {
      logger.info(`Unique key check: Patient ID ${id}.`);
      res.status(200).json({ message: "Unique key", isDuplicate: false });
    }
  } catch (error) {
    logger.error(
      `Error checking patient ID ${req.params.id}: ${error.message}`
    );
    res.status(500).json({ error: error.message });
  }
};

const add = async (req, res, next) => {
  try {
    const { patientId, firstname, lastname, birthday, medicalId } = req.body;

    const PatientData = {
      patientId,
      firstname,
      lastname,
      birthday,
      medicalId,
    };

    const Patient = await PatientService.add(PatientData);
    await auditTrail.auditlogs("Patient", "add", req);
    logger.info(`The patient has been saved successfully`);
    res.json({
      message: "The patient has been saved successfully..!",
      Patient,
    });
  } catch (error) {
    if (error.message.includes("Duplicate entry")) {
      logger.error(`This Patient ID already exists: ${error.message}`);
      return res.status(400).json({ error: "This Patient ID already exists" });
    }
    logger.error(`Error while adding patient: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  patientlist,
  verifyid,
  add,
  getPatient,
  getTreatmentForPatientSubject,
};