const { use } = require('react');
const notificationsService = require('../services/notifications');
const jwt = require('jsonwebtoken');
const logger = require("../util/logger");


const getByUser = async (req, res, next) => {
    try {
        const userId = jwt.verify(req.headers.authorization.split(' ')[1], process.env.JWT_SECRET_KEY).user.userId;
        const user = await notificationsService.getByUser(userId);
        logger.info(
            `Notification has been fetched successfully..!)}.`
          );
        res.status(200).json({ user });
    }
    catch (error) {
        logger.error(
            `Error while fetching Notification access requests details: ${error.message}`
          );
        res.status(500).json({ error: error.message });
    }
}

const markAsRead = async (req,res,next)=>{
    try{
        const notificationData = {
            userId:req.body.userId,
            workId:req.body.workId,
            markAllAsRead:req.body.markAllAsRead
        }
        
        const response = await notificationsService.markAsRead(notificationData);
        if(response.markAsRead){
            logger.info(
                `Success)}.`
              );
            return res.status(200).json({message:"success"});
        }
    }catch{
        logger.error(
            `${error.message}`
          );
        res.status(500).json({ error: error.message });
    }
}


module.exports = { getByUser, markAsRead };