-- api_logs definition

CREATE TABLE `api_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `userid` varchar(25) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `requestUrl` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `requestData` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `responseHttpCode` int NOT NULL,
  `response` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ipAddress` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `requestTimestamp` timestamp NULL DEFAULT NULL,
  `responseTimestamp` timestamp NULL DEFAULT NULL,
  `requestHeaders` json DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=318 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- audittrail definition

CREATE TABLE `audittrail` (
  `changeId` bigint NOT NULL AUTO_INCREMENT,
  `changeAt` datetime NOT NULL,
  `changeBy` varchar(25) NOT NULL,
  `summary` varchar(255) NOT NULL,
  `detail` text COMMENT 'This is the detail information in JSON form',
  `event` varchar(100) DEFAULT NULL,
  `bizEntityType` enum('Therapy','Treatment','Product','Sample','Report','Orangization','User','Role','Others') DEFAULT NULL COMMENT 'This is the business entity type: such as, therapy, treatment, sample, product, etc.',
  `bizEntityId` varchar(100) DEFAULT NULL COMMENT 'This is the corresponding business entity identifier, such as, "Treatment 123", "Therapy A", etc.  The main usage is to create a mechanism for change history for individual business entity',
  `bizSubType` varchar(100) DEFAULT NULL COMMENT 'The secondary entity type',
  `bizSubEntityId` varchar(100) DEFAULT NULL COMMENT 'The secondary entity Id',
  `changeOn` varchar(100) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL COMMENT 'The location (mainly GUI) where changes occur',
  `signature` varchar(255) DEFAULT NULL COMMENT 'This is a signature for this record based on (all columns except changeId and signature)',
  PRIMARY KEY (`changeId`)
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb3;


-- country definition

CREATE TABLE `country` (
  `country_code` char(2) DEFAULT NULL,
  `country_name` varchar(45) DEFAULT NULL,
  KEY `idx_country_code` (`country_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- db_audit definition

CREATE TABLE `db_audit` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `entity_name` varchar(255) NOT NULL,
  `entity_id` varchar(255) NOT NULL,
  `action` varchar(20) NOT NULL,
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `changed_by` varchar(50) DEFAULT NULL,
  `old_value` text,
  `new_value` text,
  `signature` varchar(64) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- emaillogs definition

CREATE TABLE `emaillogs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `send_to` varchar(512) NOT NULL,
  `send_from` varchar(150) NOT NULL,
  `email_subject` varchar(255) NOT NULL,
  `email_body` longtext NOT NULL,
  `send_status` int NOT NULL DEFAULT '0',
  `send_date` timestamp NULL DEFAULT NULL,
  `message` text,
  `send_retries` int unsigned NOT NULL DEFAULT '0',
  `send_success_timestamp` timestamp NULL DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb3;


-- patientInfo definition

CREATE TABLE `patientInfo` (
  `patientId` varchar(25) NOT NULL,
  `firstname` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `lastname` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `birthday` date DEFAULT NULL COMMENT 'This is needed for ISBT128 labelling',
  `medicalId` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL COMMENT 'This is needed for ISBT128 labelling',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`patientId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- resource definition

CREATE TABLE `resource` (
  `resourceId` varchar(25) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  `type` enum('page','api','action','pii_data','others') NOT NULL DEFAULT 'page' COMMENT '''page'': for GUI related resources\n''api'': for API methods\n''action'': for actionable GUI controls such as  links, buttons, \n''pii_data'': for tightly controlled PII data\n''others'': for future resource types',
  `route` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`resourceId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- `role` definition

CREATE TABLE `role` (
  `roleId` varchar(25) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`roleId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- timezone definition

CREATE TABLE `timezone` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `timezoneIdentifier` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `name` varchar(50) NOT NULL,
  `country_code` char(2) DEFAULT NULL,
  `timezone_code` varchar(10) DEFAULT NULL,
  `utc_offset_minutes` int NOT NULL,
  `dst` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=884 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- organization definition

CREATE TABLE `organization` (
  `organizationId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `parentOrganizationId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `description` varchar(100) DEFAULT NULL,
  `type` enum('built-in','Sponsor','CRO','HCP','LAB','CDMO','Security Group','OTHERS') NOT NULL DEFAULT 'Security Group',
  `securityLevel` enum('Therapy','Treatment','Product') NOT NULL DEFAULT 'Therapy',
  `website` varchar(100) DEFAULT NULL,
  `contactEmail` varchar(100) DEFAULT NULL,
  `contactName` varchar(50) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(25) DEFAULT NULL,
  `country` varchar(50) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `alias` varchar(100) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`organizationId`),
  KEY `Organization_Organization_FK` (`parentOrganizationId`),
  CONSTRAINT `Organization_Organization_FK` FOREIGN KEY (`parentOrganizationId`) REFERENCES `organization` (`organizationId`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- permission definition

CREATE TABLE `permission` (
  `roleId` varchar(25) NOT NULL,
  `resourceId` varchar(25) NOT NULL,
  `action` enum('readonly','full') NOT NULL DEFAULT 'full',
  PRIMARY KEY (`roleId`,`resourceId`),
  KEY `Permission_Resource_FK` (`resourceId`),
  CONSTRAINT `Permission_Resource_FK` FOREIGN KEY (`resourceId`) REFERENCES `resource` (`resourceId`) ON DELETE CASCADE,
  CONSTRAINT `Permission_Role_FK` FOREIGN KEY (`roleId`) REFERENCES `role` (`roleId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- sitelocation definition

CREATE TABLE `sitelocation` (
  `siteId` varchar(25) NOT NULL,
  `ownerOrgId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `siteName` varchar(50) NOT NULL,
  `type` enum('Clinic','Lab','Manufacturer','Other') NOT NULL DEFAULT 'Clinic',
  `description` varchar(100) DEFAULT NULL,
  `street1` varchar(100) NOT NULL,
  `street2` varchar(100) DEFAULT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `zip` varchar(25) DEFAULT NULL,
  `country` varchar(50) NOT NULL,
  `contactName` varchar(100) DEFAULT NULL,
  `contactPhone` varchar(40) DEFAULT NULL,
  `contactEmail` varchar(100) DEFAULT NULL,
  `timezoneIdentifier` varchar(50) NOT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`siteId`),
  KEY `SiteLocation_Organization_FK` (`ownerOrgId`),
  CONSTRAINT `SiteLocation_Organization_FK` FOREIGN KEY (`ownerOrgId`) REFERENCES `organization` (`organizationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- therapy definition

CREATE TABLE `therapy` (
  `therapyId` varchar(25) NOT NULL,
  `sampleTypes` json NOT NULL COMMENT 'This is a json array object: such as [''Whole Blood'', ''Blood PBMC'', ''Tissue'']',
  `treatmentStatuses` json NOT NULL COMMENT 'This is a json array object for all possible statuses for a treatment',
  `name` varchar(50) NOT NULL,
  `phase` enum('Commercial','Trial1','Trial2','Trial3') NOT NULL DEFAULT 'Trial1',
  `status` enum('Planning','InProgress','Close') NOT NULL DEFAULT 'InProgress',
  `startDate` date DEFAULT NULL,
  `endDate` date DEFAULT NULL,
  `treatmentJourneySteps` json NOT NULL COMMENT 'This is a json array object for all possible steps for a treatment journey',
  `drugAvailabilityDelayDefault` int unsigned NOT NULL COMMENT 'This is the estimated time (in days) when the drug would be available since ordered.   0 indicates auto - that is, system should find from scheduling integration',
  `monitoringAfterTreatment` tinyint(1) NOT NULL DEFAULT '0',
  `monitoringSampleType` enum('Blood','Tissue','Other') DEFAULT 'Blood',
  `multipleRawSampleForProduct` tinyint(1) NOT NULL DEFAULT '0',
  `productName` varchar(100) DEFAULT NULL,
  `modalityType` enum('Gene','Cell','Other') NOT NULL DEFAULT 'Cell',
  `modalitySubType` enum('Autologous','Allogeneic') NOT NULL DEFAULT 'Autologous',
  `ownerOrgId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`therapyId`),
  KEY `therapy_organization_FK` (`ownerOrgId`),
  CONSTRAINT `therapy_organization_FK` FOREIGN KEY (`ownerOrgId`) REFERENCES `organization` (`organizationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- therapy_site definition

CREATE TABLE `therapy_site` (
  `therapyId` varchar(25) NOT NULL,
  `siteId` varchar(25) NOT NULL,
  `note` varchar(100) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`therapyId`,`siteId`),
  KEY `Therapy_Site_SiteLocation_FK` (`siteId`),
  CONSTRAINT `Therapy_Site_SiteLocation_FK` FOREIGN KEY (`siteId`) REFERENCES `sitelocation` (`siteId`),
  CONSTRAINT `Therapy_Site_Therapy_FK` FOREIGN KEY (`therapyId`) REFERENCES `therapy` (`therapyId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- treatment definition

CREATE TABLE `treatment` (
  `id` bigint unsigned NOT NULL,
  `treatmentId` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `therapyId` varchar(25) NOT NULL,
  `organizationId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `siteId` varchar(25) DEFAULT NULL,
  `patientId` varchar(25) DEFAULT NULL,
  `subjectId` varchar(25) DEFAULT NULL,
  `journeyStatus` enum('success','failed','pending') NOT NULL DEFAULT 'success' COMMENT 'This is status of the last step of the patient treatment journey',
  `journeyStep` int NOT NULL DEFAULT '0',
  `status` json NOT NULL COMMENT 'This is to store information of current step and its status.',
  `consentDate` date DEFAULT NULL,
  `prescreenDate` date DEFAULT NULL,
  `enrollmentDate` date DEFAULT NULL COMMENT 'This is the date when the patient treatment is approved',
  `comments` varchar(100) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`id`),
  UNIQUE KEY `treatment_unique` (`treatmentId`),
  UNIQUE KEY `therapy_subject_unique` (`therapyId`,`subjectId`),
  KEY `treatment_organization_FK` (`organizationId`),
  KEY `treatment_sitelocation_FK` (`siteId`),
  KEY `treatment_patientInfo_FK` (`patientId`),
  CONSTRAINT `treatment_organization_FK` FOREIGN KEY (`organizationId`) REFERENCES `organization` (`organizationId`) ON DELETE CASCADE,
  CONSTRAINT `treatment_patientInfo_FK` FOREIGN KEY (`patientId`) REFERENCES `patientInfo` (`patientId`) ON DELETE CASCADE,
  CONSTRAINT `treatment_sitelocation_FK` FOREIGN KEY (`siteId`) REFERENCES `sitelocation` (`siteId`),
  CONSTRAINT `treatment_therapy_FK` FOREIGN KEY (`therapyId`) REFERENCES `therapy` (`therapyId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- `user` definition

CREATE TABLE `user` (
  `userId` varchar(25) NOT NULL,
  `ownerOrgId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `firstName` varchar(50) DEFAULT NULL,
  `lastName` varchar(50) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(25) DEFAULT NULL,
  `countryCode` varchar(10) NOT NULL DEFAULT 'US',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `password` varchar(255) NOT NULL,
  `passwordNextChange` date DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`userId`),
  UNIQUE KEY `user_unique` (`email`),
  KEY `User_Organization_FK` (`ownerOrgId`),
  CONSTRAINT `User_Organization_FK` FOREIGN KEY (`ownerOrgId`) REFERENCES `organization` (`organizationId`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- user_role definition

CREATE TABLE `user_role` (
  `userId` varchar(25) NOT NULL,
  `roleId` varchar(25) NOT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`userId`,`roleId`),
  KEY `User_Role_Role_FK` (`roleId`),
  CONSTRAINT `User_Role_Role_FK` FOREIGN KEY (`roleId`) REFERENCES `role` (`roleId`) ON DELETE CASCADE,
  CONSTRAINT `User_Role_User_FK` FOREIGN KEY (`userId`) REFERENCES `user` (`userId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- userpreference definition

CREATE TABLE `userpreference` (
  `userId` varchar(25) NOT NULL,
  `preferenceName` varchar(100) NOT NULL,
  `preferenceValue` text,
  PRIMARY KEY (`userId`,`preferenceName`),
  CONSTRAINT `UserPreference_User_FK` FOREIGN KEY (`userId`) REFERENCES `user` (`userId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- worktask definition

CREATE TABLE `worktask` (
  `workId` varchar(25) NOT NULL,
  `userId` varchar(25) DEFAULT NULL COMMENT 'This is the owner userId',
  `name` varchar(50) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  `taskLink` varchar(100) DEFAULT NULL,
  `taskStatus` enum('Open','InProgress','Complete','Cancel') CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL DEFAULT 'Open',
  `dueDate` datetime DEFAULT NULL,
  `action` enum('review','approve','other') DEFAULT NULL,
  `createAt` datetime NOT NULL,
  `createBy` varchar(25) DEFAULT NULL COMMENT 'Either by user (userId) or by ''System''',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`workId`),
  KEY `WorkTask_User_FK` (`userId`),
  CONSTRAINT `WorkTask_User_FK` FOREIGN KEY (`userId`) REFERENCES `user` (`userId`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- datavisibility definition

CREATE TABLE `datavisibility` (
  `organizationId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `therapyId` varchar(25) NOT NULL,
  `note` varchar(100) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`organizationId`,`therapyId`),
  KEY `DataVisibility_Therapy_FK` (`therapyId`),
  CONSTRAINT `DataVisibility_Organization_FK` FOREIGN KEY (`organizationId`) REFERENCES `organization` (`organizationId`) ON DELETE CASCADE,
  CONSTRAINT `DataVisibility_Therapy_FK` FOREIGN KEY (`therapyId`) REFERENCES `therapy` (`therapyId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- entityattributeextensiondefinition definition

CREATE TABLE `entityattributeextensiondefinition` (
  `attributeDefId` bigint NOT NULL AUTO_INCREMENT,
  `therapyId` varchar(25) NOT NULL,
  `entityType` enum('Treatment','Product','Sample','Order','Shipment') CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL DEFAULT 'Treatment',
  `name` varchar(100) NOT NULL,
  `dataType` enum('Number','String','DateTime','Boolean','Date') CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL DEFAULT 'String',
  `defaultValue` varchar(100) DEFAULT NULL,
  `constraints` json DEFAULT NULL,
  `ordinal` int unsigned NOT NULL DEFAULT '0',
  `defaultLabel` varchar(100) NOT NULL,
  `required` tinyint(1) NOT NULL DEFAULT '0',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`attributeDefId`),
  KEY `EntityAttributeExtensionDefinition_Therapy_FK` (`therapyId`),
  CONSTRAINT `EntityAttributeExtensionDefinition_Therapy_FK` FOREIGN KEY (`therapyId`) REFERENCES `therapy` (`therapyId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- fieldlabel definition

CREATE TABLE `fieldlabel` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `therapyId` varchar(25) NOT NULL,
  `fieldName` varchar(100) NOT NULL COMMENT 'This is a dot separated string',
  `language` varchar(10) NOT NULL COMMENT 'This is the language code with variant code',
  `overrideValue` varchar(100) DEFAULT NULL,
  `entity` enum('All','Treatment','Product','Sample') NOT NULL DEFAULT 'All',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`id`),
  KEY `FieldLabel_Therapy_FK` (`therapyId`),
  CONSTRAINT `FieldLabel_Therapy_FK` FOREIGN KEY (`therapyId`) REFERENCES `therapy` (`therapyId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb3;


-- integration definition

CREATE TABLE `integration` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `therapyId` varchar(25) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `url` varchar(255) NOT NULL,
  `client_id` varchar(255) DEFAULT NULL,
  `client_secret` varchar(255) DEFAULT NULL,
  `app_key` varchar(255) DEFAULT NULL,
  `type` enum('Courier','Patient','Product','Schedule') DEFAULT NULL,
  `defaultAccount` varchar(50) DEFAULT NULL,
  `additionalParameters` json DEFAULT NULL COMMENT 'This is for additional integration parameters as an array of key-value pairs.',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`id`),
  KEY `integration_therapy_FK` (`therapyId`),
  CONSTRAINT `integration_therapy_FK` FOREIGN KEY (`therapyId`) REFERENCES `therapy` (`therapyId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- notifications definition

CREATE TABLE `notifications` (
  `notificationId` bigint NOT NULL AUTO_INCREMENT,
  `userId` varchar(25) NOT NULL,
  `message` varchar(200) NOT NULL,
  `status` tinyint NOT NULL DEFAULT '0',
  `createAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `workId` varchar(25) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notificationId`),
  KEY `notifications_worktask_FK` (`workId`),
  CONSTRAINT `notifications_worktask_FK` FOREIGN KEY (`workId`) REFERENCES `worktask` (`workId`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb3;


-- `order` definition

CREATE TABLE `order` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `orderId` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `treatmentId` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `type` enum('Product','Sample') NOT NULL DEFAULT 'Product',
  `orderDate` date NOT NULL,
  `orderStatus` enum('draft','submitted','approved','in progress','completed','cancelled') NOT NULL DEFAULT 'draft',
  `coiNumber` varchar(50) DEFAULT NULL,
  `targetCompletionDate` date DEFAULT NULL,
  `estimateProductArrivalDate` date DEFAULT NULL,
  `estimateInfusionDate` date DEFAULT NULL,
  `actualProductArrivalDate` date DEFAULT NULL,
  `actualInfusionDate` date DEFAULT NULL,
  `sampleCollectionSiteId` varchar(25) DEFAULT NULL COMMENT 'This is the location where the sample to be collected, and it is one of the sites owned by the clinical site/HCP',
  `drugDeliverySiteId` varchar(25) NOT NULL COMMENT 'This is the location where the final drug to be delivered, and it is one of the sites owned by the clinical site/HCP',
  `workId` varchar(25) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_unique` (`orderId`),
  KEY `order_treatment_FK` (`treatmentId`),
  KEY `order_sitelocation_FK` (`sampleCollectionSiteId`),
  KEY `order_sitelocation_FK_1` (`drugDeliverySiteId`),
  KEY `order_worktask_FK` (`workId`),
  CONSTRAINT `order_sitelocation_FK` FOREIGN KEY (`sampleCollectionSiteId`) REFERENCES `sitelocation` (`siteId`),
  CONSTRAINT `order_sitelocation_FK_1` FOREIGN KEY (`drugDeliverySiteId`) REFERENCES `sitelocation` (`siteId`),
  CONSTRAINT `order_treatment_FK` FOREIGN KEY (`treatmentId`) REFERENCES `treatment` (`treatmentId`),
  CONSTRAINT `order_worktask_FK` FOREIGN KEY (`workId`) REFERENCES `worktask` (`workId`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb3;


-- therapyaccess definition

CREATE TABLE `therapyaccess` (
  `userId` varchar(25) NOT NULL,
  `organizationId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `status` enum('pending','approved','rejected','revoked') CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL DEFAULT 'pending',
  `therapyAdmin` tinyint(1) NOT NULL DEFAULT '0',
  `note` varchar(100) DEFAULT NULL,
  `requestAt` datetime NOT NULL,
  `workId` varchar(25) DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  KEY `therapyaccess_organization_FK` (`organizationId`),
  KEY `therapyaccess_worktask_FK` (`workId`),
  KEY `therapyaccess_user_FK` (`userId`),
  CONSTRAINT `therapyaccess_organization_FK` FOREIGN KEY (`organizationId`) REFERENCES `organization` (`organizationId`) ON DELETE CASCADE,
  CONSTRAINT `therapyaccess_user_FK` FOREIGN KEY (`userId`) REFERENCES `user` (`userId`),
  CONSTRAINT `therapyaccess_worktask_FK` FOREIGN KEY (`workId`) REFERENCES `worktask` (`workId`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- user_work definition

CREATE TABLE `user_work` (
  `userId` varchar(25) NOT NULL,
  `workId` varchar(25) NOT NULL,
  `associationType` enum('assignee','watcher','delegater') NOT NULL DEFAULT 'assignee',
  PRIMARY KEY (`userId`,`workId`),
  KEY `User_Work_WorkTask_FK` (`workId`),
  CONSTRAINT `User_Work_User_FK` FOREIGN KEY (`userId`) REFERENCES `user` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `User_Work_WorkTask_FK` FOREIGN KEY (`workId`) REFERENCES `worktask` (`workId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- workcomment definition

CREATE TABLE `workcomment` (
  `commentId` bigint NOT NULL AUTO_INCREMENT,
  `workId` varchar(25) DEFAULT NULL,
  `comments` varchar(250) DEFAULT NULL,
  `createAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `createBy` varchar(25) NOT NULL DEFAULT 'System',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`commentId`),
  KEY `workcomment_user_FK` (`createBy`),
  KEY `workcomment_user_FK_1` (`lastUpdateBy`),
  KEY `workcomment_worktask_FK` (`workId`),
  CONSTRAINT `workcomment_user_FK` FOREIGN KEY (`createBy`) REFERENCES `user` (`userId`),
  CONSTRAINT `workcomment_user_FK_1` FOREIGN KEY (`lastUpdateBy`) REFERENCES `user` (`userId`),
  CONSTRAINT `workcomment_worktask_FK` FOREIGN KEY (`workId`) REFERENCES `worktask` (`workId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb3;


-- attributeExtension definition

CREATE TABLE `attributeExtension` (
  `attributeValueId` bigint NOT NULL AUTO_INCREMENT,
  `attributeDefId` bigint NOT NULL,
  `value` varchar(100) DEFAULT NULL,
  `entityType` enum('Treatment','Product','Sample','Order','Shipment') CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL DEFAULT 'Treatment',
  `entityId` varchar(25) NOT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`attributeValueId`),
  KEY `attributeExtension_entityattributeextensiondefinition_FK` (`attributeDefId`),
  CONSTRAINT `attributeExtension_entityattributeextensiondefinition_FK` FOREIGN KEY (`attributeDefId`) REFERENCES `entityattributeextensiondefinition` (`attributeDefId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;


-- courier definition

CREATE TABLE `courier` (
  `id` int NOT NULL AUTO_INCREMENT,
  `courierId` varchar(25) NOT NULL,
  `therapyId` varchar(25) NOT NULL,
  `courierName` varchar(50) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  `defaultForCountry` varchar(25) NOT NULL DEFAULT 'US,CA' COMMENT 'This is a list of country codes in Alpha-2',
  `defaultForType` enum('Sample','Product','All') NOT NULL DEFAULT 'All',
  `integrationId` int unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `courier_unique` (`courierId`,`therapyId`),
  KEY `Courier_Therapy_FK` (`therapyId`),
  KEY `courier_integration_FK` (`integrationId`),
  CONSTRAINT `courier_integration_FK` FOREIGN KEY (`integrationId`) REFERENCES `integration` (`id`),
  CONSTRAINT `Courier_Therapy_FK` FOREIGN KEY (`therapyId`) REFERENCES `therapy` (`therapyId`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb3;


-- drugproduct definition

CREATE TABLE `drugproduct` (
  `productOrderId` bigint NOT NULL AUTO_INCREMENT,
  `orderId` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `organizationId` varchar(55) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `manufacturer` varchar(50) DEFAULT NULL,
  `batchId` varchar(50) DEFAULT NULL,
  `manufactureStartDate` date DEFAULT NULL,
  `productReadyDate` date DEFAULT NULL,
  `productExpiryDate` date DEFAULT NULL,
  `productName` varchar(100) NOT NULL,
  `manufactureEndDate` date DEFAULT NULL,
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`productOrderId`),
  KEY `drugproduct_order_FK` (`orderId`),
  KEY `drugproduct_organization_FK` (`organizationId`),
  KEY `drugproduct_organization_FK_1` (`manufacturer`),
  CONSTRAINT `drugproduct_order_FK` FOREIGN KEY (`orderId`) REFERENCES `order` (`orderId`),
  CONSTRAINT `drugproduct_organization_FK` FOREIGN KEY (`organizationId`) REFERENCES `organization` (`organizationId`),
  CONSTRAINT `drugproduct_organization_FK_1` FOREIGN KEY (`manufacturer`) REFERENCES `organization` (`organizationId`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb3;


-- sample definition

CREATE TABLE `sample` (
  `sampleId` bigint NOT NULL AUTO_INCREMENT,
  `orderId` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `productOrderId` bigint DEFAULT NULL,
  `collectionSiteId` varchar(25) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `sampleType` enum('Blood','Tissue','Other') CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT 'Other',
  `sampleUsage` enum('Raw','Monitor') NOT NULL DEFAULT 'Raw',
  `scheduleCollectionDate` date DEFAULT NULL,
  `actualCollectionDate` date DEFAULT NULL COMMENT 'this is the first date, in case of multiple collection',
  `collectionDetails` json DEFAULT NULL COMMENT 'This is the detail information for sample collections, storing in the JSON form\n[ { "din":"DIN 1", "dinVolume":"500ml", "cellCountViability":"", "cryobagId":"cid1", "collectionDateTime":"2024-08-01T09:07:00Z"},  { "din":"DIN 2", "dinVolume":"500ml", "cellCountViability":"", "cryobagId":"cid2", "collectionDateTime":"2024-08-01T09:07:00Z"}]',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`sampleId`),
  KEY `sample_order_FK` (`orderId`),
  KEY `sample_sitelocation_FK` (`collectionSiteId`),
  KEY `sample_drugproduct_FK` (`productOrderId`),
  CONSTRAINT `sample_drugproduct_FK` FOREIGN KEY (`productOrderId`) REFERENCES `drugproduct` (`productOrderId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `sample_order_FK` FOREIGN KEY (`orderId`) REFERENCES `order` (`orderId`),
  CONSTRAINT `sample_sitelocation_FK` FOREIGN KEY (`collectionSiteId`) REFERENCES `sitelocation` (`siteId`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb3;


-- shipment definition

CREATE TABLE `shipment` (
  `shipmentId` int unsigned NOT NULL AUTO_INCREMENT,
  `shipmentContent` enum('Product','Sample') NOT NULL DEFAULT 'Sample',
  `sampleId` varchar(25) DEFAULT NULL,
  `productOrderId` bigint DEFAULT NULL,
  `courierId` int NOT NULL,
  `waybill` varchar(50) NOT NULL,
  `waybillUrl` varchar(255) DEFAULT NULL,
  `trackingUrl` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci DEFAULT NULL,
  `status` varchar(50) NOT NULL,
  `originSiteId` varchar(25) NOT NULL,
  `destinationSiteId` varchar(25) NOT NULL,
  `additionalNotes` varchar(100) DEFAULT NULL,
  `schedulePickupDate` date DEFAULT NULL,
  `scheduleDeliveryDate` date DEFAULT NULL,
  `actualPickupDateTime` datetime DEFAULT NULL,
  `actualDeliveryDateTime` datetime DEFAULT NULL,
  `shipperContactName` varchar(100) DEFAULT NULL,
  `shipperContactPhone` varchar(40) DEFAULT NULL,
  `shipperContactEmail` varchar(100) DEFAULT NULL,
  `consigneeContactName` varchar(100) DEFAULT NULL,
  `consigneeContactPhone` varchar(40) DEFAULT NULL,
  `consigneeContactEmail` varchar(100) DEFAULT NULL,
  `packageInfo` json NOT NULL COMMENT 'keeping it as an array of [{weight:1, quantity: 0.5, weightUnit: "kg", quantityUnit:"ml"}, {weight:1, quantity: 0.5, weightUnit: "kg", quantityUnit:"ml"}]',
  `lastUpdateAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `lastUpdateBy` varchar(25) NOT NULL DEFAULT 'System',
  PRIMARY KEY (`shipmentId`),
  KEY `shipment_sample_FK` (`sampleId`),
  KEY `shipment_courier_FK` (`courierId`),
  KEY `shipment_drugproduct_FK` (`productOrderId`),
  KEY `shipment_sitelocation_FK` (`originSiteId`),
  KEY `shipment_sitelocation_FK_1` (`destinationSiteId`),
  CONSTRAINT `shipment_courier_FK` FOREIGN KEY (`courierId`) REFERENCES `courier` (`id`),
  CONSTRAINT `shipment_drugproduct_FK` FOREIGN KEY (`productOrderId`) REFERENCES `drugproduct` (`productOrderId`),
  CONSTRAINT `shipment_sitelocation_FK` FOREIGN KEY (`originSiteId`) REFERENCES `sitelocation` (`siteId`) ON UPDATE CASCADE,
  CONSTRAINT `shipment_sitelocation_FK_1` FOREIGN KEY (`destinationSiteId`) REFERENCES `sitelocation` (`siteId`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb3;