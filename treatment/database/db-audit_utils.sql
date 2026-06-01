-- Create an audit table

CREATE TABLE IF NOT EXISTS db_audit (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    entity_name VARCHAR(255) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    action VARCHAR(20) NOT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    changed_by VARCHAR(50),
    old_value TEXT,
    new_value TEXT,
    signature VARCHAR(64) NOT NULL
);

-- Now, let's create a function to generate our digital signature
DELIMITER //

CREATE FUNCTION get_db_private_key() 
RETURNS VARCHAR(64)
DETERMINISTIC
BEGIN
    -- add more logic
    RETURN 'your_secret_key_here';
END //

CREATE FUNCTION is_valid_signature(
    p_entity_name VARCHAR(255),
    p_entity_id VARCHAR(255),
    p_secret_key VARCHAR(64)
) RETURNS BOOLEAN
DETERMINISTIC
BEGIN
    DECLARE expected_signature VARCHAR(64);
    DECLARE original_signature VARCHAR(64);
    DECLARE recordValue TEXT;
    
    SELECT CONCAT(entity_name, entity_id, action, old_value, new_value, p_secret_key), signature 
      into recordValue, original_signature 
      from db_audit where entity_name = p_entity_name and entity_id = p_entity_id;

    SET expected_signature = SHA2(recordValue, 256);
    RETURN original_signature = expected_signature;
END //

CREATE FUNCTION generate_signature(
    p_entity_name VARCHAR(255),
    p_entity_id VARCHAR(255),
    p_action VARCHAR(20),
    p_old_value TEXT,
    p_new_value TEXT,
    p_secret_key VARCHAR(64)
) RETURNS VARCHAR(64)
DETERMINISTIC
BEGIN
    DECLARE signature VARCHAR(64);
    SET signature = SHA2(CONCAT(p_entity_name, p_entity_id, p_action, p_old_value, p_new_value, p_secret_key), 256);
    RETURN signature;
END //

-- Next, let's modify our stored procedure to include the signature
CREATE PROCEDURE log_db_change(
    IN p_entity_name VARCHAR(255),
    IN p_entity_id VARCHAR(255),
    IN p_action VARCHAR(20),
    IN p_old_value TEXT,
    IN p_new_value TEXT,
    IN p_secret_key VARCHAR(64)
)
BEGIN
    DECLARE signature VARCHAR(64);
    SET signature = generate_signature(p_entity_name, p_entity_id, p_action, p_old_value, p_new_value, p_secret_key);
    
    INSERT INTO db_audit (entity_name, entity_id, action, changed_by, old_value, new_value, signature)
    VALUES (p_entity_name, p_entity_id, p_action, USER(), p_old_value, p_new_value, signature);
END //

DELIMITER ;

