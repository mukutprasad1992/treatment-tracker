DELIMITER //

CREATE PROCEDURE `save_orderApprovalRequest`(
	IN _loginId VARCHAR(25),
	IN _orderId VARCHAR(50)
)
BEGIN
	
	DECLARE _organizationId VARCHAR(25);
	DECLARE _treatmentId VARCHAR(50);
	DECLARE _approverId VARCHAR(25);
	DECLARE _workId VARCHAR(25) DEFAULT '';
	DECLARE _patient_subject_id VARCHAR(50);

	DECLARE _Message TEXT DEFAULT '';
	DECLARE _ERROR TEXT DEFAULT '';
	DECLARE _StatusCode TEXT DEFAULT '';
	
	DECLARE exit handler for sqlexception
	BEGIN
		GET DIAGNOSTICS CONDITION 1 _StatusCode = RETURNED_SQLSTATE, _ERROR = MESSAGE_TEXT;
		SELECT  _StatusCode, _ERROR;

		ROLLBACK;
	END;

	START TRANSACTION;

	-- Get user's Organization
	-- SELECT ownerOrgId INTO _organizationId FROM `user` WHERE userId = _loginId;

	-- Get treatmentId and Organisation
	SELECT t.treatmentId, t.organizationId 
		, CONCAT( COALESCE(t.patientId, ''),
		        CASE WHEN t.patientId IS NOT NULL AND t.subjectId IS NOT NULL THEN '/' ELSE '' END,
		        COALESCE(t.subjectId, '')
		    ) AS patient_subject_id
		INTO _treatmentId, _organizationId, _patient_subject_id 
	FROM `order` o
		INNER JOIN treatment t ON t.treatmentId = o.treatmentId 
	WHERE o.orderId = _orderId;

	-- Get Organization Approver
	SELECT u.userId INTO _approverId
	FROM `user` u 
		INNER JOIN user_role ur ON ur.userId = u.userId AND u.isActive = 1 
		INNER JOIN `role` r ON r.roleId = ur.roleId 
		INNER JOIN permission p ON p.roleId = r.roleId AND p.resourceId = 'product_order_approval' AND p.`action` = 'full'
	WHERE u.ownerOrgId = _organizationId 
	LIMIT 1 ;

	-- Generate WorkId
	SET _workId = LEFT(REPLACE(UUID(), '-', ''), 25);

-- Create Work Tasks
	INSERT INTO worktask
		(workId, userId, name, description, taskLink, taskStatus, dueDate, `action`, createAt, createBy, lastUpdateAt)
	VALUES(_workId, _approverId, 'Order Approval Request', concat('Drug Product Order for "', _patient_subject_id , '" is waiting for approval.'), concat('/treatment/edit/', _treatmentId, '?orderid=', _orderId, '&workid=', _workId, '&stepId=ApprovalDrug'), 'Open', DATE_ADD(NOW(), INTERVAL 5 DAY), 'review', NOW(), _loginId, NOW());
	
	INSERT INTO user_work (userId, workId, associationType) VALUES (_approverId, _workId, 'assignee');

	-- Update Order Status
	UPDATE `order`
		SET orderStatus = 'submitted', workId = _workId
	WHERE orderId = _orderId;

	
	
COMMIT;
	
SELECT _workId;

END //

CREATE PROCEDURE `save_TherapyAccessRequest`(
	IN _loginId VARCHAR(25),
	IN _userId VARCHAR(25),
	IN _therapyId VARCHAR(25),
	IN _justification VARCHAR(100)
)
BEGIN
	
	DECLARE _organizationId VARCHAR(25);
  DECLARE _approverId VARCHAR(25);
  DECLARE _workId VARCHAR(25) DEFAULT '';

  DECLARE _therapyName VARCHAR(50) DEFAULT '';
  DECLARE _userName VARCHAR(100) DEFAULT '';

  DECLARE _Message TEXT DEFAULT '';
  DECLARE _ERROR TEXT DEFAULT '';
  DECLARE _StatusCode TEXT DEFAULT '';
  
  DECLARE exit handler for sqlexception
  BEGIN
    GET DIAGNOSTICS CONDITION 1 _StatusCode = RETURNED_SQLSTATE, _ERROR = MESSAGE_TEXT;
    SELECT  _StatusCode, _ERROR;

    ROLLBACK;
  END;

  START TRANSACTION;

  -- Get user's info
  SELECT concat(firstname, ' ', lastname) INTO _userName FROM `user` WHERE userId = _userId;

  -- Get Organization Approver
  SELECT u.userId, t.name INTO _approverId, _therapyName
  FROM user u 
    INNER JOIN user_role ur ON ur.userId = u.userId AND u.isActive = 1 
    INNER JOIN role r ON r.roleId = ur.roleId 
    INNER JOIN permission p ON p.roleId = r.roleId AND p.resourceId = 'therapy_access_approval' AND p.action = 'full'
    INNER JOIN therapy t on u.ownerOrgId = t.ownerOrgId 
  WHERE t.therapyId = _therapyId
  LIMIT 1 ;
  
  -- Insert into datavisibility
  SET _organizationId = '';
  SELECT organizationId  INTO _organizationId
  FROM datavisibility 
  WHERE therapyId = _therapyId
    AND organizationId like 'sg%'
    AND organizationId NOT IN (SELECT organizationId FROM datavisibility WHERE therapyId != _therapyId )
  GROUP BY organizationId
  LIMIT 1;
  -- HAVING count(*) = 1;

  IF (_organizationId = '') THEN 
  
    SET _organizationId = CONCAT('sg_', _therapyId);
       -- Create a new security group organisation
    INSERT INTO organization (organizationId, securityLevel, name,  `type`)
    VALUES(_organizationId , 'Therapy', _organizationId, 'Security Group');   
  
    INSERT IGNORE INTO datavisibility
    (organizationId, therapyId, note, lastUpdateAt)
    VALUES(_organizationId, _therapyId, '', NOW());
    
  
  END IF;



/*
  IF EXISTS (SELECT organizationId FROM datavisibility WHERE organizationId = _organizationId AND therapyId = _therapyId ) THEN
    
    SET _organizationId = CONCAT('sg_', _therapyId);
       -- Create a new security group organisation
      INSERT INTO organization (organizationId, securityLevel, name,  `type`)
    VALUES(_organizationId , 'Therapy', _organizationId, 'Security Group');   
      
        
    END IF;
   */
   

  -- Generate WorkId
  SET _workId = LEFT(REPLACE(UUID(), '-', ''), 25);

  -- Create Work Tasks
  INSERT INTO worktask
  (workId, userId, name, description, taskLink, taskStatus, dueDate, `action`, createAt, createBy, lastUpdateAt)
  VALUES(_workId, _approverId, 'Therapy Access Request', concat('Request access to "', _therapyName, '" for user "', _userName, '".' ) , concat('/therapyaccess/', _userId, '/', _therapyId, '/', _workId), 'Open', DATE_ADD(NOW(), INTERVAL 5 DAY), 'review', NOW(), _loginId, NOW());
  
  INSERT INTO user_work (userId, workId, associationType) VALUES (_approverId, _workId, 'assignee');

  -- Insert in Therapy Acceess
  INSERT INTO therapyaccess
  (userId, organizationId, status, note, requestAt, lastUpdateAt, workId)
  VALUES(_userId, _organizationId, 'pending', _justification, NOW(), NOW(), _workId);
  
COMMIT;
  
SELECT _workId;

END //

CREATE PROCEDURE `update_attribute_ordinal`(
	IN _attributeDefId BIGINT(20),
    IN _orderDirection VARCHAR(4)
)
BEGIN
	
	DECLARE _therapyId VARCHAR(25);
    DECLARE _entityType VARCHAR(25);
    DECLARE _ordinal INT DEFAULT 0;

    DECLARE _attributeDefId_q BIGINT(20);
    DECLARE _ordinal_q INT DEFAULT 0;

    DECLARE _Message TEXT DEFAULT '';
    DECLARE _ERROR TEXT DEFAULT '';
    DECLARE _StatusCode TEXT DEFAULT '';

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        GET DIAGNOSTICS CONDITION 1 _StatusCode = RETURNED_SQLSTATE, _ERROR = MESSAGE_TEXT;
        SELECT _StatusCode, _ERROR;
        ROLLBACK;
    END;

	START TRANSACTION;

    SELECT therapyId, entityType, ordinal INTO _therapyId, _entityType, _ordinal
    FROM entityattributeextensiondefinition 
    WHERE attributeDefId = _attributeDefId;

    IF (_orderDirection = 'up') THEN 
    
        SELECT attributeDefId, ordinal INTO _attributeDefId_q, _ordinal_q
        FROM entityattributeextensiondefinition 
        WHERE therapyId = _therapyId AND entityType = _entityType
            AND ordinal < _ordinal
        ORDER BY ordinal DESC 	
        LIMIT 1;
       
    ELSEIF (_orderDirection = 'down') THEN 
    
        SELECT attributeDefId, ordinal INTO _attributeDefId_q, _ordinal_q
        FROM entityattributeextensiondefinition 
        WHERE therapyId = _therapyId AND entityType = _entityType
             AND ordinal > _ordinal
        ORDER BY ordinal  	
        LIMIT 1;	
       
    END IF;
   
   IF (_ordinal_q > 0 ) THEN 

		UPDATE entityattributeextensiondefinition 
	    SET ordinal = _ordinal 
	    WHERE attributeDefId = _attributeDefId_q;
	
	    UPDATE entityattributeextensiondefinition 
	    SET ordinal = _ordinal_q 
	    WHERE attributeDefId = _attributeDefId;
   
   END IF;


COMMIT;
	

END //
