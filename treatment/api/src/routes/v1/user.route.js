const express = require('express');
const router = express.Router();
const UserController = require('../../controllers/user.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../../middlewares/auditlogs');

/**
 * @swagger
 * /user/verifyid/{id}:
 *   get:
 *     summary: Verify user ID
 *     description: Checks if a user ID is a duplicate
 *     tags:
 *      - User
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: User ID
 
 *     responses:
 *       200:
 *         description: Duplicate check result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 isDuplicate:
 *                   type: boolean
 */

router.get('/verifyid/:id', checkPermission('users', 'readonly'), UserController.verifyid);

router.post(
  "/verify/email",
  checkPermission("users", "readonly"),
  UserController.verifyEmail
);

/**
 * @swagger
 * /user/list:
 *   get:
 *     summary: List users
 *     description: Retrieves List of all users
 *     tags:
 *      - User
 *     parameters:
 *      
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         required: false
 *         description: Page number for pagination
 *       - in: query
 *         name: pagesize
 *         schema:
 *           type: integer
 *         required: false
 *         description: Number of users per page
 *       - in: query
 *         name: totalcount
 *         schema:
 *           type: integer
 *         required: false
 *         description: Total count of users
 *     responses:
 *       200:
 *         description: User list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 alluserlist:
 *                   type: array
 *                   items:
 *                     type: object
 */

router.get('/list', checkPermission('users', 'readonly'), UserController.list);


/**
 * @swagger
 * /user/add:
 *   post:
 *     summary: Create a user
 *     description: Updates user details based on the provided user ID
 *     tags:
 *      - User
 *     parameters:
 *       - in: body
 *         name: userData
 *         description: User details to update
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             userId:
 *               type: string
 *               description: Unique user ID
 *             organizationId:
 *               type: string
 *               description: Organization ID
 *             firstName:
 *               type: string
 *               description: User's first name
 *             lastName:
 *               type: string
 *               description: User's last name
 *             email:
 *               type: string
 *               format: email
 *               description: User's email address
 *             phone:
 *               type: string
 *               description: User's phone number
 *             isActive:
 *               type: boolean
 *               description: Indicates if the user is active
 *             password:
 *               type: string
 *               description: User's password
 *             passwordNextChange:
 *               type: string
 *               format: date
 *               description: Date when the user is required to change their password
 *             roles:
 *               type: array
 *               items:
 *                 type: string
 *               description: List of roles assigned to the user
 *             preferences:
 *               type: object
 *               additionalProperties:
 *                 type: string
 *               description: User's preferences
 *             countryCode:
 *               type: string
 *               description: User's country code
 *           example:
 *             userId: "test_2018"
 *             organizationId: "org_hcp1"
 *             firstName: "John"
 *             lastName: "Doe"
 *             email: "john.doe@example.com"
 *             phone: "+1234567890"
 *             isActive: true
 *             password: "securePassword123"
 *             passwordNextChange: "2024-08-01"
 *             roles:
 *               - "su"
 *               - "test1"
 *             preferences:
 *               landingPage: "dashboard"
 *               language: "en"
 *             countryCode: "US"
 *     responses:
 *       200:
 *         description: Successful operation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     fieldCount:
 *                       type: integer
 *                     affectedRows:
 *                       type: integer
 *                     insertId:
 *                       type: integer
 *                     info:
 *                       type: string
 *                     serverStatus:
 *                       type: integer
 *                     warningStatus:
 *                       type: integer
 *                     changedRows:
 *                       type: integer
 *               example:
 *                 message: "The user has been saved successfully..!"
 *                 user:
 *                   fieldCount: 0
 *                   affectedRows: 1
 *                   insertId: 0
 *                   info: ""
 *                   serverStatus: 2
 *                   warningStatus: 0
 *                   changedRows: 0
 *       400:
 *         description: Bad request, possibly due to duplicate ID or missing roles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *               example:
 *                 error: "Invalid request payload or missing roles"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *               example:
 *                 error: "An unexpected error occurred"
 */

// router.post('/add', checkPermission('users', 'full'), auditlogs('User', 'add'), UserController.add);
router.post('/add', checkPermission('users', 'full'), UserController.add);



/**
 * @swagger
 * /user/{id}:
 *   get:
 *     summary: Get user by ID
 *     description: Fetches details of a user by their ID, with access control based on user permissions.
 *     tags:
 *      - User
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the user to retrieve
 *     responses:
 *       200:
 *         description: User details fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     userId:
 *                       type: string
 *                       example: "test_2018"
 *                     organizationId:
 *                       type: string
 *                       example: "org123"
 *                     firstName:
 *                       type: string
 *                       example: "John"
 *                     lastName:
 *                       type: string
 *                       example: "Doe"
 *                     email:
 *                       type: string
 *                       example: "john.doe@example.com"
 *                     phone:
 *                       type: string
 *                       example: "+1234567890"
 *                     isActive:
 *                       type: boolean
 *                       example: true
 *                     password:
 *                       type: string
 *                       example: "hashedpassword"
 *                     passwordNextChange:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-08-01T00:00:00Z"
 *                     lastUpdateAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-07-25T12:00:00Z"
 *                     countryCode:
 *                       type: string
 *                       example: "US"
 *                     roles:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ["admin", "user"]
 *                     preferences:
 *                       type: object
 *                       additionalProperties: true
 *                       example:
 *                         theme: "dark"
 *                         notifications: true
 *       400:
 *         description: Bad request, e.g., invalid user ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid user ID"
 *       401:
 *         description: Unauthorized, e.g., invalid or missing authorization token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Error retrieving user from database"

 */

router.get('/:id', checkPermission('user_get', 'readonly') || checkPermission('users', 'readonly'), UserController.getUser);

/**
 * @swagger
 * /user/edit/{id}:
 *   put:
 *     summary: Edit a user
 *     description: Updates user details based on the provided user ID
 *     tags:
 *       - User
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: User ID to edit
 *       - in: body
 *         name: userData
 *         description: User details to update
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             userId:
 *               type: string
 *               description: Unique user ID
 *             organizationId:
 *               type: string
 *               description: Organization ID
 *             firstName:
 *               type: string
 *               description: User's first name
 *             lastName:
 *               type: string
 *               description: User's last name
 *             email:
 *               type: string
 *               format: email
 *               description: User's email address
 *             phone:
 *               type: string
 *               description: User's phone number
 *             isActive:
 *               type: boolean
 *               description: Indicates if the user is active
 *             password:
 *               type: string
 *               description: User's password
 *             passwordNextChange:
 *               type: string
 *               format: date
 *               description: Date when the user is required to change their password
 *             roles:
 *               type: array
 *               items:
 *                 type: string
 *               description: List of roles assigned to the user
 *             preferences:
 *               type: object
 *               additionalProperties:
 *                 type: string
 *               description: User's preferences
 *             countryCode:
 *               type: string
 *               description: User's country code
 *           example:
 *             userId: "test_2018"
 *             organizationId: "org_hcp1"
 *             firstName: "John"
 *             lastName: "Doe"
 *             email: "john.doe@example.com"
 *             phone: "+1234567890"
 *             isActive: true
 *             password: "securePassword123"
 *             passwordNextChange: "2024-08-01"
 *             roles:
 *               - "su"
 *               - "test1"
 *             preferences:
 *               landingPage: "dashboard"
 *               language: "en"
 *             countryCode: "US"
 *     responses:
 *       200:
 *         description: Successful operation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     fieldCount:
 *                       type: integer
 *                     affectedRows:
 *                       type: integer
 *                     insertId:
 *                       type: integer
 *                     info:
 *                       type: string
 *                     serverStatus:
 *                       type: integer
 *                     warningStatus:
 *                       type: integer
 *                     changedRows:
 *                       type: integer
 *               example:
 *                 message: "The user has been saved successfully..!"
 *                 user:
 *                   fieldCount: 0
 *                   affectedRows: 1
 *                   insertId: 0
 *                   info: ""
 *                   serverStatus: 2
 *                   warningStatus: 0
 *                   changedRows: 0
 *       400:
 *         description: Bad request, possibly due to duplicate ID or missing roles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *               example:
 *                 error: "Invalid request payload or missing roles"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *               example:
 *                 error: "An unexpected error occurred"
 */

// router.put('/edit/:id', checkPermission('users', 'full'), auditlogs('User', 'edit'), UserController.edit);
router.put('/edit/:id', checkPermission('users', 'full'), UserController.edit);


/**
 * @swagger
 * /user/{id}:
 *   delete:
 *     summary: Delete a user
 *     description: Removes a user from the system based on the provided user ID
 *     tags:
 *      - User
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the user to delete
 *     responses:
 *       200:
 *         description: User deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: The user has been deleted successfully.
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: User not found.
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Error deleting user from database
 */

// router.delete('/:id', checkPermission('users', 'full'), auditlogs('User', 'delete'), UserController.deleteUser);
router.delete('/:id', checkPermission('users', 'full'), UserController.deleteUser);

/**
 * @swagger
 * /user/preferences/{id}:
 *   put:
 *     summary: Update a preference
 *     description: Updates user preference based on the provided user ID
 *     tags:
 *       - User
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: User ID to edit
 *       - in: body
 *         name: userData
 *         description: User details to update
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             language:
 *               type: string
 *               description: Add Language(en,fr,de)
 *             landingPage:
 *               type: string
 *               description: Add Landing Page
 *           example:
 *             language: "en"
 *             landingPage: "dashboard"
 *     responses:
 *       200:
 *         description: Preference updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *               example:
 *                 message: "User updated successfully"
 */

router.put('/preferences/:id', UserController.preferences);


module.exports = router;
