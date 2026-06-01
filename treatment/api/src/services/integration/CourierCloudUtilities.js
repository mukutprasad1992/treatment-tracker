
class CourierCloudUtilies {


    /*
        sampleShipmentData = 
        {
            "courier_id": "string",
            "account_number": "string",
            "order": {
                "orderId": "string",
                "username": "XXXXXX",
                "userPhone": "string",
                "manufacturerOrg": {
                    "name": "string",
                    "contact_name": "string",
                    "contact_phone": "string",
                    "contact_email": "string"
                }
            },
            "treatment": {
                "ownerOrg": {
                    "name": "string",
                    "contact_name": "string",
                    "contact_phone": "string",
                    "contact_email": "string"
                },
                "subjectId": "string"
            },
            "collectionSite": {
                "location": {
                    "address_one": "string",
                    "address_two": "string",
                    "city": "string",
                    "postalCode": "string",
                    "state": "string",
                    "country": "string"
                }
            },
            "deliverySite": {
                "location": {
                    "address_one": "string",
                    "address_two": "string",
                    "city": "string",
                    "postalCode": "string",
                    "state": "string",
                    "country": "string"
                }
            },
            "schedulePickupDate": "string",
            "pickupInstructions": "string",
            "scheduleDeliveryDate": "string",
            "deliveryInstructions": "string",
            "weight": 0,
            "coi_number": "string"
        }
    */
    createSampleShipmentRequest(sampleShipmentData, project_name, billing_center) {
        const shipmentData = sampleShipmentData;

        const request = {
            "courier_id": shipmentData.courier_id,
            "account_number": shipmentData.account_number,
        
            "internal_shipment_id": shipmentData.order.orderId,
        
            "order_contact_name": shipmentData.order.username,
            "order_contact_phone": shipmentData.order.userPhone,
        
            "shipper_name": shipmentData.treatment.ownerOrg.name,
            "shipper_address_one": shipmentData.collectionSite.location.address_one,
            "shipper_address_two": shipmentData.collectionSite.location.address_two,
            "shipper_city": shipmentData.collectionSite.location.city,
            "shipper_postal_code": shipmentData.collectionSite.location.postalCode,
            "shipper_country": shipmentData.collectionSite.location.country,
            "shipper_state": shipmentData.collectionSite.location.state,
            "shipper_contact_name": shipmentData.treatment.ownerOrg.contact_name,
            "shipper_contact_phone": shipmentData.treatment.ownerOrg.contact_phone,
            "shipper_contact_email": shipmentData.treatment.ownerOrg.contact_email,
        
            "consignee_name": shipmentData.order.manufacturerOrg.name,
            "consignee_address_one": shipmentData.deliverySite.location.address_one,
            "consignee_address_two": shipmentData.deliverySite.location.address_one,
            "consignee_city": shipmentData.deliverySite.location.city,
            "consignee_postal_code": shipmentData.deliverySite.location.postalCode,
            "consignee_country": shipmentData.deliverySite.location.state,
            "consignee_state": shipmentData.deliverySite.location.country,
            "consignee_contact_name": shipmentData.order.manufacturerOrg.contact_name,
            "consignee_contact_phone": shipmentData.order.manufacturerOrg.contact_phone,
            "consignee_contact_email": shipmentData.order.manufacturerOrg.contact_email,
        
            "pickup_datetime_iso": shipmentData.schedulePickupDate,
            "pickup_instructions": shipmentData.pickupInstructions,
        
            "delivery_datetime_iso": shipmentData.scheduleDeliveryDate,
            "delivery_instructions": shipmentData.deliveryInstructions,
        
            "coi_number": shipmentData.order.coi_number,
            "ixrs_subject": shipmentData.treatment.subjectId,
            
        
            "project_name": project_name,
            "billing_center": billing_center,
        
            "packages": [
                {
                    "package_weight": shipmentData.weight,
                    "package_quantity": 1,
                    "package_item": shipmentData.sampleType
                }
            ]
        }

        return request;
    }
}
export default CourierCloudUtilies;