INSERT INTO treatment (id,treatmentId,therapyId,organizationId,siteId,patientId,subjectId,journeyStatus,journeyStep,status,consentDate,prescreenDate,enrollmentDate,comments,lastUpdateAt,lastUpdateBy) VALUES
	 (1,'allo-123','TherapyB','org_hcp2',NULL,'all-patient-b','auto-patient-a','success',0,'{"step": "PatientOnboardApproval", "status": 30}',NULL,NULL,NULL,NULL,'2024-09-16 04:54:48','System'),
	 (2,'auto-123','TherapyA','org_hcp1',NULL,'auto-patient-a','auto-patient-a','success',0,'{"step": "SampleShipmentBooking", "status": 30}',NULL,NULL,NULL,NULL,'2024-09-16 04:15:13','System'),
	 (3,'auto-321','TherapyA','org_hcp1',NULL,'auto-patient-b','auto-patient-bd','success',0,'{"step": "PatientOnboardApproval", "status": 30}',NULL,NULL,NULL,NULL,'2024-09-16 20:37:31','System'),
	 (4,'auto-test-1','TherapyA','org_hcp1',NULL,NULL,'test','success',0,'{"step": "SampleShipmentBooking", "status": 30}',NULL,NULL,NULL,NULL,'2024-09-16 20:55:13','System');
