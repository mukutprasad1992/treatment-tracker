const ResourceService = require('../services/resource');
const logger = require("../util/logger");


function checkPermission (resourceId, action) {
    return async (req, res, next) => {

        try {

            const permissions = await fetchPermissions(req.user.userId);
            req.user.permissions = permissions;
            const userPermissions = req.user.permissions;

            const hasFullPermission = userPermissions.some(permission =>
                permission.resourceId === resourceId && permission.action === 'full'
            );

            const hasReadOnlyPermission = userPermissions.some(permission =>
                permission.resourceId === resourceId && permission.action === 'readonly'
            );

            let hasPermission = false;

            if (action === 'full') {
                // Check if user has full permission
                hasPermission = hasFullPermission;
            } else if (action === 'readonly') {
                // Check if user has either full or readonly permission
                hasPermission = hasFullPermission || hasReadOnlyPermission;
            }

            // If no resourceId match, deny access
            const hasResourceId = userPermissions.some(permission => permission.resourceId === resourceId);
            if (!hasResourceId) {
                logger.warn(`Resource ID ${resourceId} not found in user permissions.`);
                hasPermission = false;
            }

            if (!hasPermission) {
                let error = "Unauthorized: Insufficient permissions";
                logger.warn(error);
                return res.status(403).json({ error });
            }

            next();

        } catch (error) {
            logger.error('Error during permission check:', error);
            return res.status(500).json({ error: error });
        }
    };
};


const fetchPermissions = async (userId) => {
    try {
        const permissions = await ResourceService.getResource(userId);
        return permissions;
    } catch (error) {
        logger.error('Error fetching permissions:', error);
        throw new Error('Unable to fetch permissions: '+error);
    }
};

function checkMultiplePermission (checkArray) {
    return async (req, res, next) => {

        try {
            const permissions = await fetchPermissions(req.user.userId);
            req.user.permissions = permissions;
            const userPermissions = req.user.permissions;

            const filteredArray = permissions.filter(item => {
                return checkArray.some(filterItem => filterItem.resourceId === item.resourceId);
            });

            if (filteredArray?.length > 0) {
                const hasFullPermission = filteredArray?.some(permission =>
                    permission.action === 'full'
                );

                let hasPermission = checkArray.some(permission => permission.action === 'readonly');

                if (!hasPermission) {
                    hasPermission = filteredArray.some(permission => permission.action === 'full');
                }

                if (!hasPermission) {
                    let error = "Unauthorized: Insufficient permissions";
                    logger.warn(error);
                    if (logger.isDebugEnabled()) {
                        logger.debug(`User permissions: ${JSON.stringify(userPermissions)}`);
                        logger.debug(`Required permissions: ${JSON.stringify(checkArray)}`);
                    }
                    return res.status(403).json({ error });
                }

                next();
            } else {
                let error = "Unauthorized: Insufficient permissions";
                logger.warn(error);
                if (logger.isDebugEnabled()) {
                    logger.debug(`User permissions: ${JSON.stringify(userPermissions)}`);
                    logger.debug(`Required permissions: ${JSON.stringify(checkArray)}`);
                }
                return res.status(403).json({ error });
            }
        } catch (error) {
            logger.error('Error during permission check:', error);
            return res.status(500).json({ error: error });
        }
    };
}
module.exports = {
    checkPermission, checkMultiplePermission
};