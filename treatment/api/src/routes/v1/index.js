const express = require("express");
const router = express.Router();
const loginroute = require("./login.route");
const RoleRoute = require("./role.route");
const OrgRoute = require("./organization.route");
const UserRoute = require("./user.route");
const ResourceRoute = require("./resource.route");
const TherapyRoute = require("./therapy.route");
const AccessRequestsRoute = require("./access-requests.route");
const Preferences = require("./preferences.route");
const Worktasks = require("./worktasks.route");
const Notification = require("./notification.route");
const OrderRoute = require("./order.route");
const Site = require("./site.route");
const Treatment = require("./treatment.route");
const Patient = require("./patient.route");
const courier = require("./courier.route");
const Common = require("./common.route");
const Comment = require("./comment.route");
const Label = require("./label.route");
const AuditTrail = require("./audit-trail.route");
const Dashboard = require("./dashboard.route");
const AttributeExtenstion = require("./attributeExtenstion.route");

const defaultRoutes = [
  { path: "/auth", route: loginroute },
  { path: "/roles", route: RoleRoute },
  { path: "/org", route: OrgRoute },
  { path: "/order", route: OrderRoute },
  { path: "/user", route: UserRoute },
  { path: "/resource", route: ResourceRoute },
  { path: "/therapy", route: TherapyRoute },
  { path: "/label", route: Label },
  { path: "/access-requests", route: AccessRequestsRoute },
  { path: "/preferences", route: Preferences },
  { path: "/worktasks", route: Worktasks },
  { path: "/notification", route: Notification },
  { path: "/sites", route: Site },
  { path: "/treatment", route: Treatment },
  { path: "/patient", route: Patient },
  { path: "/courier", route: courier },
  { path: "/common", route: Common },
  { path: "/comments", route: Comment },
  { path: "/audit", route: AuditTrail },
  { path: "/dashboard", route: Dashboard },
  { path: "/attributeExtenstion", route: AttributeExtenstion },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

module.exports = router;
