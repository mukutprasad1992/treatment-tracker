const express = require('express');
const router = express.Router();
const OrgController = require('../../controllers/organization.controller');
const {checkPermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../..//middlewares/auditlogs');

/**
 * @swagger
 * /org/verifyid/{id}:
 *   get:
 *     summary: Verify Organization ID
 *     description: Checks if a Organization ID is a duplicate
 *     tags:
 *      - Organization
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


router.get('/verifyid/:id', checkPermission('organizations', 'readonly'), OrgController.verifyid);

/**
 * @swagger
 * /org/list:
 *   get:
 *     summary: List Organization
 *     description: Retrieves List of all Organization
 *     tags:
 *      - Organization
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
 *         description: Number of Organization per page
 *       - in: query
 *         name: totalcount
 *         schema:
 *           type: integer
 *         required: false
 *         description: Total count of Organization
 *     responses:
 *       200:
 *         description: Organization list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 */

router.get('/list', checkPermission('organizations', 'readonly'), OrgController.organizationlist);

/**
 * @swagger
 * /org/add:
 *   post:
 *     summary: Add a new organization
 *     description: Endpoint to add a new organization.
 *     tags:
 *       - Organization
 *     consumes:
 *       - application/json
 *     produces:
 *       - application/json
 *     parameters:
 *       - in: body
 *         name: organization
 *         description: The organization to create
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             organizationId:
 *               type: string
 *               example: org2
 *             name:
 *               type: string
 *               example: Associs
 *             alias:
 *               type: string
 *               example: test
 *             organizationType:
 *               type: string
 *               example: OTHERS
 *             securityLevel:
 *               type: string
 *               example: Treatment
 *             city:
 *               type: string
 *               example: Mexico
 *             state:
 *               type: string
 *               example: US
 *             country:
 *               type: string
 *               example: USA
 *             phone:
 *               type: string
 *               example: 1234567782
 *             contactEmail:
 *               type: string
 *               example: abc@gmail.com
 *             contactName:
 *               type: string
 *               example: ABC
 *             website:
 *               type: string
 *               example: www.ruzin.com
 *             description:
 *               type: string
 *               example: Ketan abc
 *             parentOrganizationId:
 *               type: string
 *               nullable: true
 *               example: null
 *     responses:
 *       200:
 *         description: The organization has been saved successfully..!
 *         schema:
 *           type: object
 *           properties:
 *             message:
 *               type: string
 *               example: The organization has been saved successfully..!
 *             organization:
 *               type: object
 *               properties:
 *                 fieldCount:
 *                   type: integer
 *                   example: 0
 *                 affectedRows:
 *                   type: integer
 *                   example: 1
 *                 insertId:
 *                   type: integer
 *                   example: 0
 *                 info:
 *                   type: string
 *                   example: ""
 *                 serverStatus:
 *                   type: integer
 *                   example: 2
 *                 warningStatus:
 *                   type: integer
 *                   example: 0
 *                 changedRows:
 *                   type: integer
 *                   example: 0
 */
// router.post('/add', checkPermission('organizations', 'full'), auditlogs('Organization', 'add'), OrgController.add);
router.post('/add', checkPermission('organizations', 'full'), OrgController.add);

/**
 * @swagger
 * /org/{id}:
 *   get:
 *     summary: Get Organization by ID
 *     description: Fetches details of an Organization by their ID, with access control based on user permissions.
 *     tags:
 *      - Organization
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the Organization to retrieve
 *     responses:
 *       200:
 *         description: Organization details fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 organization:
 *                   type: object
 *                   properties:
 *                     organizationId:
 *                       type: string
 *                       example: "org1"
 *                     parentOrganizationId:
 *                       type: string
 *                       nullable: true
 *                       example: null
 *                     description:
 *                       type: string
 *                       example: "A sponsor organization"
 *                     securityLevel:
 *                       type: string
 *                       example: "Therapy"
 *                     website:
 *                       type: string
 *                       example: "https://www.sponsor1.com"
 *                     contactEmail:
 *                       type: string
 *                       example: "admin@sponsor1.com"
 *                     contactName:
 *                       type: string
 *                       example: "John Doe"
 *                     city:
 *                       type: string
 *                       example: "Redwood City"
 *                     state:
 *                       type: string
 *                       example: "CA"
 *                     country:
 *                       type: string
 *                       example: "US"
 *                     name:
 *                       type: string
 *                       example: "Sponsor 1"
 *                     alias:
 *                       type: string
 *                       example: "Top Level Sponsor"
 *                     lastUpdateAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-07-16T07:52:56.000Z"
 *                     phone:
 *                       type: string
 *                       example: "408-123-1232"
 *                     type:
 *                       type: string
 *                       example: "Security Group"
 *                     userId:
 *                       type: string
 *                       example: "org1_admin"
 *                     ownerOrgId:
 *                       type: string
 *                       example: "org1"
 *                     firstName:
 *                       type: string
 *                       example: "Admin"
 *                     lastName:
 *                       type: string
 *                       example: "Org1"
 *                     email:
 *                       type: string
 *                       example: "admin@sponsor2.com"
 *                     countryCode:
 *                       type: string
 *                       example: ""
 *                     isActive:
 *                       type: integer
 *                       example: 1
 *                     password:
 *                       type: string
 *                       example: "abbc"
 *                     passwordNextChange:
 *                       type: string
 *                       format: date-time
 *                       example: "1900-01-17T18:38:50.000Z"
 *       400:
 *         description: Bad request, e.g., invalid organization ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid organization ID"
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
 *                   example: "Error retrieving organization from database"
 */
router.get('/:id', checkPermission('organizations', 'readonly'), OrgController.getOrganization);
/**
 * @swagger
 * /edit/{id}:
 *   put:
 *     summary: Edit an existing organization
 *     description: Endpoint to edit an existing organization.
 *     tags:
 *       - Organization
 *     consumes:
 *       - application/json
 *     produces:
 *       - application/json
 *     parameters:
 *       - in: path
 *         name: id
 *         description: ID of the organization to edit
 *         required: true
 *         type: string
 *       - in: body
 *         name: organization
 *         description: The organization details to update
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             organizationId:
 *               type: string
 *               example: org2
 *             name:
 *               type: string
 *               example: Associs
 *             alias:
 *               type: string
 *               example: test
 *             organizationType:
 *               type: string
 *               example: OTHERS
 *             securityLevel:
 *               type: string
 *               example: Treatment
 *             city:
 *               type: string
 *               example: Mexico
 *             state:
 *               type: string
 *               example: US
 *             country:
 *               type: string
 *               example: USA
 *             phone:
 *               type: string
 *               example: 1234567782
 *             contactEmail:
 *               type: string
 *               example: abc@gmail.com
 *             contactName:
 *               type: string
 *               example: ABC
 *             website:
 *               type: string
 *               example: www.ruzin.com
 *             description:
 *               type: string
 *               example: Ketan abc
 *             parentOrganizationId:
 *               type: string
 *               nullable: true
 *               example: null
 *     responses:
 *       200:
 *         description: The organization has been saved successfully..!
 *         schema:
 *           type: object
 *           properties:
 *             message:
 *               type: string
 *               example: The organization has been saved successfully..!
 *             organization:
 *               type: object
 *               properties:
 *                 fieldCount:
 *                   type: integer
 *                   example: 0
 *                 affectedRows:
 *                   type: integer
 *                   example: 1
 *                 insertId:
 *                   type: integer
 *                   example: 0
 *                 info:
 *                   type: string
 *                   example: ""
 *                 serverStatus:
 *                   type: integer
 *                   example: 2
 *                 warningStatus:
 *                   type: integer
 *                   example: 0
 *                 changedRows:
 *                   type: integer
 *                   example: 0
 */
// router.put('/edit/:id', checkPermission('organizations', 'full'), auditlogs('Organization', 'edit'), OrgController.edit);
router.put('/edit/:id', checkPermission('organizations', 'full'), OrgController.edit);

/**
 * @swagger
 * /org/{id}:
 *   delete:
 *     summary: Delete a Organization
 *     description: Removes a Organization from the system based on the provided user ID
 *     tags:
 *      - Organization
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the Organization to delete
 *     responses:
 *       200:
 *         description: Organization deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: The Organization has been deleted successfully.
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Organization not found.
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Error deleting Organization from database
 */

// router.delete('/:id', checkPermission('organizations', 'full'), auditlogs('Organization', 'delete'), OrgController.deleteOrganization);
router.delete('/:id', checkPermission('organizations', 'full'),  OrgController.deleteOrganization);
router.post('/users/:id', checkPermission('organizations', 'full'), OrgController.addUsers);
/**
 * @swagger
 * /orgTypes/list:
 *   get:
 *     summary: Get list of organization types
 *     description: Endpoint to retrieve a list of organization types.
 *     tags:
 *       - Organization
 *     produces:
 *       - application/json
 *     responses:
 *       200:
 *         description: List of organization types
 *         schema:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               organizationType:
 *                 type: string
 *                 example: Sponsor
 *               securityLevel:
 *                 type: string
 *                 example: Therapy
 *               isEditable:
 *                 type: boolean
 *                 example: true
 */
router.get('/orgTypes/list', OrgController.getOrgTypes);



module.exports = router;