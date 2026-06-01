const db = require("../config/database");
const fs = require("fs");
const path = require("path");
const moment = require("moment");
const getJourney = require('../util/journey');
const logger = require("../util/logger");
const getCurrentLine = require("get-current-line").default;

const DashboardService = {
  getJourneyStatistics: async function (therapyId, loginUser) {
    try {
      const data = await new Promise((resolve, reject) => {

        // For Data Segregation
        let dataSegregation = prepareDataSegregation(loginUser, therapyId);

        const sql = ` SELECT t.treatmentId, t.status, t.organizationId, th.name,th.treatmentJourneySteps
                       ${dataSegregation}; `;

        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving roles from database: " + error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      await Promise.all(
        data.map(async (item) => {
          const journeyStep = await getJourney(
            item.treatmentJourneySteps,
            item.status
          );
          item.journeyStages = journeyStep.stages;
        })
      );

      // Create a function to get random colors for datasets
      const getRandomColor = () => {
        const r = Math.floor(Math.random() * 255);
        const g = Math.floor(Math.random() * 255);
        const b = Math.floor(Math.random() * 255);
        return `rgba(${r}, ${g}, ${b}, 0.7)`;
      };

      // Extract labels (organizationId)
      const labels = [...new Set(data.map(item => item.organizationId))];

      // Collect unique stages across the dataset
      const stages = [...new Set(data.flatMap(item => item.journeyStages.map(stage => stage.stage)))];

      // Initialize datasets to count status = 30 for all treatments in each organization
      const datasets = stages.map(stage => ({
        label: stage,
        data: labels.map(orgId => {
          // Find all treatments for the current organization
          const treatments = data.filter(item => item.organizationId === orgId);

          // Count the number of times the stage has status = 30 for all treatments in the current organization
          let count = 0;
          treatments.forEach(treatment => {
            const stageData = treatment.journeyStages.find(js => js.stage === stage && js.status === 30);
            if (stageData) {
              count += 1; // Increment count if stage status is 30
            }
          });

          return count; // Return total count for the stage with status = 30
        }),
        backgroundColor: getRandomColor(), // Generate random color for each stage
        //barPercentage: 0.6,
        //categoryPercentage: 0.8,
      }));

      const chartData = {
        labels,
        datasets,
      };
      return chartData;
    } catch (error) {
      logger.error(
        `An error occurred while Error retrieving roles from database: error: ${error.message}`
      );
      throw error;
    }
  },
  getOnboardCount: async function (therapyId, filterBy, loginUser) {
    try {
      //console.log("Date From On Board", filterBy);

      let filter = ``;
      if (filterBy === '1W')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) `;
      else if (filterBy === '1M')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) `;
      else if (filterBy === '3M')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 90 DAY) `;
      else if (filterBy === '1Y')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 365 DAY) `;
      else
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) `;

      let dataSegregation = prepareDataSegregation(loginUser, therapyId);

      // console.log("Date From On Board", filterBy);
      const data = await new Promise((resolve, reject) => {
        const sql = ` SELECT t.treatmentId, t.status, th.name,th.treatmentJourneySteps
                      ${dataSegregation} ${filter} ; `;
        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving onboard patient from database: " +
                error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      await Promise.all(
        data.map(async (item) => {
          const journeyStep = await getJourney(
            item.treatmentJourneySteps,
            item.status
          );
          item.journeyStages = journeyStep.stages;
        })
      );

      //console.log(data);

      const count = data.reduce((acc, treatment) => {
        const matchingStages = treatment.journeyStages.filter(
          stage => stage.stage === 'Patient Onboard' && stage.status === 30
        );
        return acc + matchingStages.length;
      }, 0);

      return { count: count };

    } catch (error) {
      logger.error(
        `An error occurred while Error retrieving onboard patient from database: error: ${error.message}`
      );
      throw error;
    }
  },
  getCompletedCount: async function (therapyId, filterBy, loginUser) {
    try {
      // console.log("Date From Completed", filterBy);

      let filter = ``;
      if (filterBy === '1W')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) `;
      else if (filterBy === '1M')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) `;
      else if (filterBy === '3M')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 90 DAY) `;
      else if (filterBy === '1Y')
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 365 DAY) `;
      else
        filter = ` AND t.enrollmentDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) `;

      let dataSegregation = prepareDataSegregation(loginUser, therapyId);

      const data = await new Promise((resolve, reject) => {
        const sql = ` SELECT t.treatmentId, t.status, th.name,th.treatmentJourneySteps
                      ${dataSegregation} ${filter}; `;

        db.query(sql, (error, result) => {
          if (error) { 
						logger.error(error, {sourceFile: __filename, line:getCurrentLine().line});

            reject(
              new Error(
                "Error retrieving onboard patient from database: " +
                error.message
              )
            );
          } else {
            resolve(result);
          }
        });
      });

      await Promise.all(
        data.map(async (item) => {
          const journeyStep = await getJourney(
            item.treatmentJourneySteps,
            item.status
          );
          item.journeyStages = journeyStep.stages;
        })
      );

      //console.log(data);

      const count = data.reduce((acc, treatment) => {
        const matchingStages = treatment.journeyStages.filter(
          stage => stage.stage === 'Infusion' && stage.status === 30
        );
        return acc + matchingStages.length;
      }, 0);


      return { count: count };

    } catch (error) {
      logger.error(
        `An error occurred while Error retrieving onboard patient from database: error: ${error.message}`
      );
      throw error;
    }
  },
};

// Function to prepare data segregation based on user roles
function prepareDataSegregation(loginUser, therapyId) {

  if (loginUser.superuser) {
    return ` FROM treatment t 
              INNER JOIN therapy th ON th.therapyId = t.therapyId 
            WHERE th.therapyId = '${therapyId}' `;
  } else if (loginUser.securityLevel === "Therapy") {
    return ` FROM therapyaccess ta
              INNER JOIN datavisibility d ON ta.organizationId = d.organizationId
              INNER JOIN treatment t ON t.therapyId = d.therapyId
              INNER JOIN therapy th ON th.therapyId = t.therapyId
            WHERE th.therapyId = '${therapyId}' AND ta.status = 'approved' AND ta.userId = '${loginUser.userId}' `;
  } else if (loginUser.securityLevel === "Treatment") {
    return ` FROM therapyaccess ta
              INNER JOIN datavisibility d ON ta.organizationId = d.organizationId
              INNER JOIN treatment t ON t.therapyId = d.therapyId
              INNER JOIN therapy th ON th.therapyId = t.therapyId
              INNER JOIN user u ON u.userId = ta.userId AND u.ownerOrgId = t.organizationId 
            WHERE th.therapyId = '${therapyId}' AND ta.status = 'approved' AND ta.userId = '${loginUser.userId}' `;
  } else if (loginUser.securityLevel === "Product") {
    return ` FROM therapyaccess ta
              INNER JOIN datavisibility d ON ta.organizationId = d.organizationId
              INNER JOIN treatment t ON t.therapyId = d.therapyId
              INNER JOIN therapy th ON th.therapyId = t.therapyId
              INNER JOIN order o ON o.treatmentId = t.treatmentId 
              INNER JOIN drugproduct p ON p.orderId = o.orderId 
              INNER JOIN user u ON u.userId = ta.userId AND u.ownerOrgId = p.organizationId 
            WHERE th.therapyId = '${therapyId}' AND ta.status = 'approved' AND ta.userId = '${loginUser.userId}'`;
  }
  return ''; // Default case (optional)
}

module.exports = DashboardService;
