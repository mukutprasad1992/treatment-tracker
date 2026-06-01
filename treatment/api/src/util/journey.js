const treatmentStatusJSON = require('../config/all.treatment.statuses.json');
const _ = require('lodash');

async function getJourney(therapySteps, treatmentStatus) {
  const template = treatmentStatusJSON;

  // Parse JSON strings to JavaScript objects
  const templateArr = template;
  const therapyStepsString = JSON.stringify(therapySteps);
  const therapyStepsArr = JSON.parse(therapyStepsString);

  // Create a Set of steps from therapySteps for quick lookup
  const therapyStepsMap = new Map(
    therapyStepsArr.map((step) => [step.step, step])
  );

  // Merge and add `used: true` property if step exists in therapySteps
  const mergedResult = templateArr.map((templateStep) => {
    const therapyStep = therapyStepsMap.get(templateStep.step);

    if (therapyStep) {
      // If the step is found in therapySteps, add used, approval, and signature properties
      return {
        ...templateStep,
        used: true,
        approval: therapyStep.approval,
        signature: therapyStep.signature,
      };
    } else {
      // If the step is not found in therapySteps, just add used: false
      return {
        ...templateStep,
        used: false,
        approval: false,
        signature: false,
      };
    }
  });

  const treatmentStatusSeq =
    mergedResult.find((item) => item.step === treatmentStatus?.step)?.seq || -1;

  const updatedResult = mergedResult.map((item) => {
    let status = 0; // default status

    if (item.used) {
      if (item.seq === treatmentStatusSeq) {
        status = treatmentStatus.status;
      } else if (item.seq < treatmentStatusSeq) {
        status = 30;
      } else if (item.seq > treatmentStatusSeq) {
        status = 5;
      }
    }

    return { ...item, status };
  });

  const treatmentSteps = updatedResult.map((item) => {
    if (treatmentStatus?.status === 30 && item.seq > treatmentStatusSeq) {
      // Find the next step with status = 5
      const nextStep = updatedResult.find(
        (nextItem) => nextItem.seq > treatmentStatusSeq && nextItem.status === 5
      );
      if (nextStep && nextStep.seq === item.seq) {
        // Update the status of the next step to 10
        return { ...item, status: 10 };
      }
    }
    return item;
  });

  const treatmentStages = _(treatmentSteps)
    .groupBy("stage") // Group by stage
    .mapValues((stageItems) => {
      const usedItems = stageItems.filter((item) => item.used);
      const statuses = usedItems.map((item) => item.status);
      const hasUsed = stageItems.some((item) => item.used);

      if (!hasUsed) {
        return 0;
      } else if (statuses.some((status) => status === 40)) {
        return 40;
      } else if (hasUsed && statuses.every((status) => status === 30)) {
        return 30;
      } else if (hasUsed && statuses.every((status) => status === 5)) {
        return 5;
      } else if (hasUsed && statuses.some((status) => status >= 20)) {
        return 20;
      } else if (hasUsed && statuses.some((status) => status >= 10)) {
        return 10;
      } else {
        return -1;
      }
    })
    .map((status, stage) => ({ stage, status })) // Convert to array of objects with stage and status
    .value();

  return {
    steps: treatmentSteps,
    stages: treatmentStages,
  };
};

module.exports = getJourney;
