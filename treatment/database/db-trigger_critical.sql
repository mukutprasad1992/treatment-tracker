DELIMITER //

CREATE TRIGGER `update_treatmentId` 
BEFORE INSERT ON `treatment` 
FOR EACH ROW 
BEGIN
  DECLARE _LastId BIGINT DEFAULT 0;
  IF NEW.treatmentId IS NULL OR NEW.treatmentId = '' THEN
    SELECT IFNULL(MAX(id), 0 ) INTO _LastId FROM treatment;
    SET NEW.treatmentId = CONCAT('T-', LPAD(_LastId + 1,  GREATEST(LENGTH(_LastId + 1), 5), '0'));
  END IF;
END//

CREATE TRIGGER update_orderId
BEFORE INSERT
ON `order` FOR EACH ROW
BEGIN
  DECLARE _LastId BIGINT DEFAULT 0;
  IF NEW.orderId IS NULL OR NEW.orderId = '' THEN
    SELECT IFNULL(MAX(id), 0 ) INTO _LastId FROM `order`;
    SET NEW.orderId = CONCAT('O-', LPAD(_LastId + 1,  GREATEST(LENGTH(_LastId + 1), 5), '0'));
  END IF;
END//

