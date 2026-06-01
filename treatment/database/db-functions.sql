DELIMITER //

CREATE FUNCTION `fn_getLocation`(_siteId VARCHAR(25)) RETURNS text CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci
    DETERMINISTIC
BEGIN
	
	DECLARE _address text DEFAULT '';

	SELECT CONCAT(siteName, ', ', street1, ', ', street2, ', ', city, ', ', state, ', ', zip, ', ', country) INTO _address
	FROM sitelocation
	WHERE siteId = _siteId;

	RETURN _address;
  
END//

