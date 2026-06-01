const express = require('express');
const router = express.Router();
const RolesController = require('../../controllers/role.controller');
const {checkPermission, checkMultiplePermission} = require('../..//middlewares/checkPermission');
const auditlogs = require('../../middlewares/auditlogs');


/**
 * @swagger
 * /roles/verifyid/{id}:
 *   get:
 *     summary: Verify user ID
 *     description: Checks if a Role ID is a duplicate
 *     tags:
 *      - Role
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Role ID
 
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

router.get('/verifyid/:id', checkMultiplePermission([{'resourceId': 'role_get', 'action': 'readonly'}, {'resourceId': 'roles', 'action': 'readonly'}]), RolesController.verifyid);

/**
 * @swagger
 * /roles/getrolelist:
 *   get:
 *     summary: List Roles
 *     description: Retrieves List of all roles
 *     tags:
 *      - Role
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
 *         description: Number of roles per page
 *       - in: query
 *         name: totalcount
 *         schema:
 *           type: integer
 *         required: false
 *         description: Total count of roles
 *     responses:
 *       200:
 *         description: Roles list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 roles:
 *                   type: array
 *                   items:
 *                     type: object
 */

router.get('/getrolelist', checkMultiplePermission([{'resourceId': 'role_get', 'action': 'readonly'}, {'resourceId': 'roles', 'action': 'readonly'}]), RolesController.roles);

/**
 * @swagger
 * /roles/addrole:
 *   post:
 *     tags:
 *       - Role
 *     summary: "Add a new role"
 *     description: "Creates a new role with the provided details."
 *     parameters:
 *       - name: "body"
 *         in: "body"
 *         description: "Role details to be added."
 *         required: true
 *         schema:
 *           type: "object"
 *           properties:
 *             roleId:
 *               type: "string"
 *               description: "Unique identifier for the role."
 *               example: "admin"
 *             description:
 *               type: "string"
 *               description: "Description of the role."
 *               example: "Administrator with full permissions."
 *             permission:
 *               type: "array"
 *               items:
 *                 type: "object"
 *                 properties:
 *                   resourceId:
 *                     type: "string"
 *                     description: "Identifier for the resource."
 *                     example: "access_request_get"
 *                   action:
 *                     type: "string"
 *                     description: "Action allowed on the resource."
 *                     example: "readonly"
 *               description: "List of permissions associated with the role."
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
 *                 message: "Role added successfully..!"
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
// router.post('/addrole', checkPermission('roles', 'full'), auditlogs('Role', 'add'), RolesController.Addrole);
router.post('/addrole', checkPermission('roles', 'full'), RolesController.Addrole);

/**
 * @swagger
 * /roles/role/{roleId}:
 *   get:
 *     summary: Retrieve a role by its ID
 *     description: Fetches a role and its associated permissions based on the provided role ID.
 *     parameters:
 *       - name: roleId
 *         in: path
 *         required: true
 *         description: The unique identifier of the role to retrieve.
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully retrieved the role
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Role retrieved successfully
 *                 role:
 *                   type: object
 *                   properties:
 *                     roleId:
 *                       type: string
 *                       example: '123'
 *                     description:
 *                       type: string
 *                       example: 'Administrator role'
 *                     lastUpdateAt:
 *                       type: string
 *                       format: date-time
 *                       example: '2024-07-26T12:00:00Z'
 *                     permissions:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           resourceId:
 *                             type: string
 *                             example: 'resource123'
 *                           action:
 *                             type: string
 *                             example: 'read'
 *       404:
 *         description: Role not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Role not found
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Error fetching role from database
 *     tags:
 *       - Role
 */

router.get('/role/:roleId', checkPermission('roles', 'readonly'), RolesController.GetRoleById);
/**
 * @swagger
 * /roles/edit/{id}:
 *   put:
 *     tags:
 *       - Role
 *     summary: Update a role's information
 *     description: This endpoint updates the details of a role, including its description and permissions.
 *     operationId: editRole
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the role to be updated.
 *         required: true
 *         type: string
 *       - name: body
 *         in: body
 *         description: The details of the role to be updated.
 *         required: true
 *         schema:
 *           type: object
 *           properties:
 *             roleId:
 *               type: string
 *               description: The ID of the role.
 *               example: "hello_20020"
 *             description:
 *               type: string
 *               description: The description of the role.
 *               example: "Administrator with full permissions"
 *             permission:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   resourceId:
 *                     type: string
 *                     description: The ID of the resource.
 *                   description:
 *                     type: string
 *                     description: A description of the permission.
 *                   type:
 *                     type: string
 *                     description: The type of permission (e.g., "api").
 *                   route:
 *                     type: string
 *                     description: The route associated with the permission.
 *                   action:
 *                     type: string
 *                     description: The action allowed for the resource (e.g., "readonly").
 *                 required:
 *                   - resourceId
 *                   - action
 *                 example:
 *                   resourceId: "access_request_get"
 *                   description: "API: get therapy access requests"
 *                   type: "api"
 *                   route: "/access-request-get"
 *                   action: "readonly"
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
 *                 message: "Role updated successfully!"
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
// router.put('/edit/:id', checkPermission('roles', 'full'), auditlogs('Role', 'edit'), RolesController.EditRole);
router.put('/edit/:id', checkPermission('roles', 'full'), RolesController.EditRole);

/**
 * @swagger
 * /roles/{id}:
 *   delete:
 *     summary: Delete a role
 *     description: Removes a role from the system based on the provided role ID
 *     tags:
 *      - Role
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the role to delete
 *     responses:
 *       200:
 *         description: Role deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: The role has been deleted successfully.
 *       404:
 *         description: Role not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Role not found.
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Error deleting role from database
 */

// router.delete('/:id', checkPermission('roles', 'full'), auditlogs('Role', 'delete'), RolesController.DeleteRole);
router.delete('/:id', checkPermission('roles', 'full'), RolesController.DeleteRole);

module.exports = router;