-- Create an audit table
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50),
    email VARCHAR(100),
    position VARCHAR(50)
);

-- Now, let's create a function to generate our digital signature
DELIMITER //

-- Create triggers
-- Update trigger
CREATE TRIGGER before_employee_update 
BEFORE UPDATE ON employees
FOR EACH ROW
BEGIN
    CALL log_db_change(
        OLD.id,
        'UPDATE',
        JSON_OBJECT('name', OLD.name, 'email', OLD.email, 'position', OLD.position),
        JSON_OBJECT('name', NEW.name, 'email', NEW.email, 'position', NEW.position),
        secret_key
    );
END //


-- Insert trigger
CREATE TRIGGER before_employee_insert 
BEFORE INSERT ON employees
FOR EACH ROW
BEGIN
    CALL log_db_change(
        NEW.id,
        'INSERT',
        '',
        JSON_OBJECT('name', NEW.name, 'email', NEW.email, 'position', NEW.position),
        secret_key
    );
END//

-- Delete trigger
CREATE TRIGGER before_employee_delete
BEFORE DELETE ON employees
FOR EACH ROW
BEGIN
    CALL log_db_change(
        OLD.id,
        'DELETE',
        JSON_OBJECT('name', OLD.name, 'email', OLD.email, 'position', OLD.position),
        '',
        secret_key
    );
END//

DELIMITER ;

