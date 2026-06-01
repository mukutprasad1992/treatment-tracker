DELIMITER //

-- Create triggers
-- Update trigger

CREATE TRIGGER before_treatment_update 
BEFORE UPDATE ON treatment 
FOR EACH ROW 
BEGIN 

    DECLARE secret_key VARCHAR(64);
    SET secret_key = get_db_private_key();

    CALL log_db_change(
        'treatment', 
        OLD.treatmentId,
        'UPDATE',
    JSON_OBJECT(
        'treatmentId', OLD.treatmentId,
        'therapyId', OLD.therapyId,
        'organizationId', OLD.organizationId,
        'siteId', OLD.siteId,
        'patientId', OLD.patientId,
        'subjectId', OLD.subjectId,
        'journeyStatus', OLD.journeyStatus,
        'journeyStep', OLD.journeyStep,
        'status', OLD.status,
        'consentDate', OLD.consentDate,
        'prescreenDate', OLD.prescreenDate,
        'enrollmentDate', OLD.enrollmentDate,
        'comments', OLD.comments
    ),
    JSON_OBJECT(
        'treatmentId', NEW.treatmentId,
        'therapyId', NEW.therapyId,
        'organizationId', NEW.organizationId,
        'siteId', NEW.siteId,
        'patientId', NEW.patientId,
        'subjectId', NEW.subjectId,
        'journeyStatus', NEW.journeyStatus,
        'journeyStep', NEW.journeyStep,
        'status', NEW.status,
        'consentDate', NEW.consentDate,
        'prescreenDate', NEW.prescreenDate,
        'enrollmentDate', NEW.enrollmentDate,
        'comments', NEW.comments
    ),
    secret_key
);

END // 

-- Insert trigger
CREATE TRIGGER before_treatment_insert 
BEFORE INSERT ON treatment 
FOR EACH ROW 
BEGIN 
    DECLARE secret_key VARCHAR(64);
    SET secret_key = get_db_private_key();

    CALL log_db_change(
        'treatment',
        NEW.treatmentId,
        'INSERT',
        '',
        JSON_OBJECT(
            'treatmentId', NEW.treatmentId,
            'therapyId', NEW.therapyId,
            'organizationId', NEW.organizationId,
            'siteId', NEW.siteId,
            'patientId', NEW.patientId,
            'subjectId', NEW.subjectId,
            'journeyStatus', NEW.journeyStatus,
            'journeyStep', NEW.journeyStep,
            'status', NEW.status,
            'consentDate', NEW.consentDate,
            'prescreenDate', NEW.prescreenDate,
            'enrollmentDate', NEW.enrollmentDate,
            'comments', NEW.comments
        ),
        secret_key
    );
END // 

-- Delete trigger
CREATE TRIGGER before_treatment_delete BEFORE DELETE ON treatment FOR EACH ROW 
BEGIN 
    DECLARE secret_key VARCHAR(64);
    SET secret_key = get_db_private_key();

    CALL log_db_change(
    'treatment',
    OLD.treatmentId,
    'DELETE',
    JSON_OBJECT(
        'treatmentId', OLD.treatmentId,
        'therapyId', OLD.therapyId,
        'organizationId', OLD.organizationId,
        'siteId', OLD.siteId,
        'patientId', OLD.patientId,
        'subjectId', OLD.subjectId,
        'journeyStatus', OLD.journeyStatus,
        'journeyStep', OLD.journeyStep,
        'status', OLD.status,
        'consentDate', OLD.consentDate,
        'prescreenDate', OLD.prescreenDate,
        'enrollmentDate', OLD.enrollmentDate,
        'comments', OLD.comments
    ),
    '',
    secret_key
);

END // 

CREATE TRIGGER `tr_unique_therapy_access` 
  BEFORE INSERT ON `therapyaccess` FOR EACH ROW 
  
  BEGIN
	  
	  DECLARE duplicate_count INT DEFAULT 0;
	 
    IF NEW.Status IN ('approved', 'pending') THEN
          
      SELECT COUNT(*) INTO duplicate_count
      FROM therapyaccess
      WHERE userId = NEW.userId 
        AND organizationId = NEW.organizationId 
        AND Status IN ('approved', 'pending');

      IF duplicate_count > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Duplicate entry for user, organization with Approve or Pending status.';
      END IF;
  END IF;

END // 

CREATE TRIGGER `tr_attribute_ordinal` 
BEFORE INSERT ON `entityattributeextensiondefinition` FOR EACH ROW 

BEGIN
	  
    DECLARE max_ordinal INT;

    -- Get the current maximum ordinal for the given therapyId and entityType
    SELECT COALESCE(MAX(ordinal), 0) INTO max_ordinal
    FROM entityattributeextensiondefinition
    WHERE therapyId = NEW.therapyId AND entityType = NEW.entityType;

    -- Set ordinal to the next value
    SET NEW.ordinal = max_ordinal + 1;

END //