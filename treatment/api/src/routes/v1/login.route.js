const express = require("express");
const router = express.Router();
const loginController = require("../../controllers/login.controller");
const RolesController = require("../../controllers/role.controller");

router.post("/roles", RolesController.roles);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User Login
 *     description: Logs in a user with email and password, returning a JWT token and user preferences.
 *     tags:
 *       - Login
 *     parameters:
 *       - in: body
 *         name: user
 *         description: User's login credentials
 *         required: true
 *         schema:
 *           type: object
 *           required:
 *             - email
 *             - password
 *           properties:
 *             email:
 *               type: string
 *               example: admin@tt.com
 *               description: User's email address
 *             password:
 *               type: string
 *               example: aaaaaaa
 *               description: User's password
 *             userId:
 *               type: string
 *               example: ""
 *               description: User's unique ID
 *     responses:
 *       200:
 *         description: Successful login
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         userId:
 *                           type: string
 *                           example: "123"
 *                         email:
 *                           type: string
 *                           example: admin@tt.com
 *                         organizationId:
 *                           type: string
 *                           example: "org_123"
 *                         securityLevel:
 *                           type: string
 *                           example: "high"
 *                         superuser:
 *                           type: boolean
 *                           example: true
 *                     token:
 *                       type: string
 *                       example: "jwt-token"
 *                     preferences:
 *                       type: object
 *                       additionalProperties:
 *                         type: string
 *                       example:
 *                         theme: "dark"
 *                         language: "en"
 *                 message:
 *                   type: string
 *                   example: null
 *       401:
 *         description: Unauthorized, incorrect username or password
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Username or password incorrect
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred"
 */

router.post("/login", loginController.login);
router.get("/user-access/:id", loginController.userAccess);
router.post("/resetPassword", loginController.resetPassword);
router.put("/changePassword", loginController.changePassword);

module.exports = router;
