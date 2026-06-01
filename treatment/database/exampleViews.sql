DELIMITER //

-- v_accessible_therapy source

CREATE OR REPLACE
ALGORITHM = UNDEFINED VIEW `v_accessible_therapy` AS
select
    `ta`.`userId` AS `User Id`,
    `ta`.`organizationId` AS `Access Group`,
    `ta`.`status` AS `Access Request Status`,
    `w`.`taskStatus` AS `Request Work Status`,
    `w`.`dueDate` AS `Work Due Date`,
    `uw`.`userId` AS `Approver`,
    `uw`.`associationType` AS `associationType`,
    `t`.`ownerOrgId` AS `Therapy Owner`,
    `t`.`therapyId` AS `Therapy Id`,
    `t`.`name` AS `Therapy Name`,
    `t`.`phase` AS `phase`,
    `t`.`startDate` AS `startDate`,
    `t`.`endDate` AS `endDate`
from
    ((((`therapyaccess` `ta`
join `datavisibility` `d` on
    ((`ta`.`organizationId` = `d`.`organizationId`)))
join `therapy` `t` on
    ((`t`.`therapyId` = `d`.`therapyId`)))
left join `worktask` `w` on
    ((`ta`.`workId` = `w`.`workId`)))
left join `user_work` `uw` on
    ((`w`.`workId` = `uw`.`workId`)));

//
-- v_product_order source

CREATE OR REPLACE
ALGORITHM = UNDEFINED VIEW `v_product_order` AS
select
    `o`.`treatmentId` AS `treatmentId`,
    `o`.`orderId` AS `orderId`,
    `o`.`type` AS `type`,
    `o`.`orderDate` AS `orderDate`,
    `o`.`orderStatus` AS `orderStatus`,
    `o`.`targetCompletionDate` AS `targetCompletionDate`,
    `o`.`estimateProductArrivalDate` AS `estimateProductArrivalDate`,
    `o`.`actualProductArrivalDate` AS `actualProductArrivalDate`,
    `o`.`actualInfusionDate` AS `actualInfusionDate`,
    `o`.`lastUpdateAt` AS `orderLastUpdateAt`,
    `o`.`coiNumber` AS `coiNumber`,
    `d`.`productOrderId` AS `productOrderId`,
    `d`.`productName` AS `productName`,
    `d`.`organizationId` AS `organizationId`,
    `d`.`manufacturer` AS `manufacturer`,
    `d`.`batchId` AS `batchId`,
    `d`.`manufactureStartDate` AS `manufactureStartDate`,
    `d`.`productReadyDate` AS `productReadyDate`,
    `d`.`productExpiryDate` AS `productExpiryDate`,
    `d`.`lastUpdateAt` AS `productLastUpdateAt`,
    `s`.`sampleId` AS `sampleId`,
    `s`.`collectionSiteId` AS `collectionSiteId`,
    `s`.`sampleType` AS `sampleType`,
    `s`.`sampleUsage` AS `sampleUsage`,
    `s`.`scheduleCollectionDate` AS `scheduleCollectionDate`,
    `s`.`actualCollectionDate` AS `actualCollectionDate`,
    `s`.`lastUpdateAt` AS `sampleLastUpdateAt`
from
    ((`order` `o`
join `drugproduct` `d` on
    ((`o`.`orderId` = `d`.`orderId`)))
join `sample` `s` on
    ((`d`.`productOrderId` = `s`.`productOrderId`)));

//
-- v_user_full source

CREATE OR REPLACE
ALGORITHM = UNDEFINED VIEW `v_user_full` AS
select
    `u`.`userId` AS `userId`,
    `u`.`firstName` AS `firstName`,
    `u`.`lastName` AS `lastName`,
    `u`.`email` AS `email`,
    `u`.`phone` AS `phone`,
    `u`.`isActive` AS `isactive`,
    `u`.`password` AS `password`,
    `u`.`passwordNextChange` AS `passwordNextChange`,
    `u`.`countryCode` AS `countryCode`,
    `u`.`lastUpdateAt` AS `userLastUpdateAt`,
    `ur`.`roleId` AS `roleId`,
    `p`.`resourceId` AS `resourceId`,
    `p`.`action` AS `access`
from
    ((`user` `u`
join `user_role` `ur` on
    ((`u`.`userId` = `ur`.`userId`)))
join `permission` `p` on
    ((`ur`.`roleId` = `p`.`roleId`)));

//