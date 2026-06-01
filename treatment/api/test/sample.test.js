const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../server');
const secretKey = process.env.JWT_SECRET_KEY || 'default_secret';

jest.setTimeout(60000);

const SUPER_ADMIN_USER = {
    userId: 'super_admin',
    email: 'admin@tt.com',
    organizationId: 'system_org',
    securityLevel: 'Treatment',
    superuser: 1,
};


const generateToken = (user) => {
    return jwt.sign({ user }, secretKey, { expiresIn: '24h' });
};

const authHeader = (user) => {
    return {
        Authorization: `Bearer ${generateToken(user)}`
    };
};



describe('Modules', () => {

    describe('Organizations', () => {

        test('should fetch all Orgs', async () => {
            const res = await request(app)
                .get('/api/v1/org/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('orglist');
            expect(Array.isArray(res.body.orglist)).toBe(true);
        });

        test('should fetch Org By ID', async () => {
            const res = await request(app)
                .get('/api/v1/org/org0')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('organization');
            expect(Array.isArray(res.body.organization)).toBe(true);
        });

        test('should fail to add an organization with an invalid filed', async () => {

            const newOrgData = {
                organizationId: "ORGTEST5",
                name: "",
                alias: "Alias",
                organizationType: "Sponsor",
                securityLevel: "Therapy",
                city: "Valid City",
                state: "Valid State",
                country: "Valid Country",
                phone: "+1 (123) 456-7890",
                contactEmail: "invalid-email",
                contactName: "Valid Contact",
                website: "https://www.valid.org",
                description: "Valid description",
                parentOrganizationId: null
            };

            const res = await request(app)
                .post('/api/v1/org/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newOrgData);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('message', 'Validation errors');
        });

        test('should add a new organization', async () => {

            const newOrgData = {
                organizationId: "ORGTEST2",
                name: "Arsenio Browning",
                alias: "Rerum exercitation i",
                organizationType: "Sponsor",
                securityLevel: "Therapy",
                city: "Expedita culpa sed a",
                state: "Saepe commodi provid",
                country: "Nesciunt animi deb",
                phone: "+1 (585) 164-1767",
                contactEmail: "danewo@mailinator.com",
                contactName: "Hillary Gray",
                website: "https://www.baje.org",
                description: "In facilis doloremqu",
                parentOrganizationId: null
            };

            const res = await request(app)
                .post('/api/v1/org/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newOrgData);

            expect(res.statusCode).toEqual(200);
        });

        test('should fail to add a org with duplicate OrgId', async () => {

            const newOrgData = {
                organizationId: "ORGTEST2",
                name: "Arsenio Browning",
                alias: "Rerum exercitation i",
                organizationType: "Sponsor",
                securityLevel: "Therapy",
                city: "Expedita culpa sed a",
                state: "Saepe commodi provid",
                country: "Nesciunt animi deb",
                phone: "+1 (585) 164-1767",
                contactEmail: "danewo@mailinator.com",
                contactName: "Hillary Gray",
                website: "https://www.baje.org",
                description: "In facilis doloremqu",
                parentOrganizationId: null
            };

            const res = await request(app)
                .post('/api/v1/org/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newOrgData);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'This organization ID already exists');

        });

        test('should edit an organization by ID', async () => {

            const organizationId = '2001';

            const updatedData = {
                organizationId: "2001",
                name: "Arsenio Browning",
                alias: "Rerum exercitation i",
                type: "CRO",
                securityLevel: "Therapy",
                city: "Expedita culpa sed a",
                state: "Saepe commodi provid",
                country: "Nesciunt animi deb",
                phone: "+1 (585) 164-1767",
                contactEmail: "danewo@mailinator.com",
                contactName: "Hillary Gray",
                website: "https://www.baje.org",
                description: "In facilis doloremqu",
                parentOrganizationId: null
            };

            const res = await request(app)
                .put(`/api/v1/org/edit/${organizationId}`)
                .set(authHeader(SUPER_ADMIN_USER))
                .send(updatedData);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'The organization has been saved successfully..!');
        });

        test('should delete an organization by ID', async () => {
            const organizationId = 'ORGTEST2';

            const res = await request(app)
                .delete(`/api/v1/org/${organizationId}`)
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'The organization has been deleted successfully.');
        });

    });

    describe('Roles', () => {

        test('should fetch all Roles', async () => {
            const res = await request(app)
                .get('/api/v1/roles/getrolelist')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('roles');
            expect(Array.isArray(res.body.roles)).toBe(true);
        });

        test('should fetch Role By ID', async () => {
            const res = await request(app)
                .get('/api/v1/roles/role/su')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'Role retrieved successfully');
            expect(res.body).toHaveProperty('role');
            expect(typeof res.body.role).toBe('object');
        });

        test('should fail to add an roles with an invalid filed', async () => {

            const newRoleData = {
                roleId: "TestCase",
                description: "",
                permission: [
                    {
                        "resourceId": "dashboard",
                        "action": "full"
                    },
                    {
                        "resourceId": "roles",
                        "action": "full"
                    }
                ]
            };

            const res = await request(app)
                .post('/api/v1/roles/addrole')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newRoleData);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('message', 'Validation errors');
        });

        test('should add a new role', async () => {

            const newRoleData = {
                roleId: "TestCase",
                description: "This Is Role For Test Case",
                permission: [
                    {
                        "resourceId": "dashboard",
                        "action": "full"
                    },
                    {
                        "resourceId": "roles",
                        "action": "full"
                    }
                ]
            };

            const res = await request(app)
                .post('/api/v1/roles/addrole')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newRoleData);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'Role added successfully');
        });

        test('should fail to add a role with duplicate roleId', async () => {

            const newRoleData = {
                roleId: "TestCase",
                description: "Nihil",
                permission: [
                    {
                        "resourceId": "dashboard",
                        "action": "full"
                    },
                    {
                        "resourceId": "roles",
                        "action": "full"
                    }
                ]
            };

            const res = await request(app)
                .post('/api/v1/roles/addrole')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newRoleData);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'Role already exists');

        });

        test('should edit a role', async () => {

            const roleId = 'TestCase';

            const UpdatedData = {
                roleId: "TestCase",
                description: "This Is Role For Test Case 1",
                permissions: [
                    {
                        "resourceId": "dashboard",
                        "description": "Sidebar: Dashboard",
                        "type": "page",
                        "route": "/",
                        "action": "full"
                    },
                    {
                        "resourceId": "roles",
                        "description": "Sidebar: Roles",
                        "type": "page",
                        "route": "/roles",
                        "action": "full"
                    }
                ]
            };


            const res = await request(app)
                .put(`/api/v1/roles/edit/${roleId}`)
                .set(authHeader(SUPER_ADMIN_USER))
                .send(UpdatedData);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'Role updated successfully');
        });

        test('should delete a role successfully', async () => {

            const roleId = 'TestCase';

            const res = await request(app)
                .delete(`/api/v1/roles/${roleId}`)
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
        });

    });

    describe('User', () => {

        test('should fetch all Users', async () => {
            const res = await request(app)
                .get('/api/v1/user/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('alluserlist');
            expect(Array.isArray(res.body.alluserlist)).toBe(true);
        });

        test('should fetch User By ID', async () => {
            const res = await request(app)
                .get('/api/v1/user/super_admin')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('user');
            expect(typeof res.body.user).toBe('object');
        });

        test('should fail to add an user with an invalid filed', async () => {

            const newUser = {
                userId: "user00002",
                organizationId: "",
                firstName: "Another",
                lastName: "User",
                email: "anotheruser@mailinator.com",
                phone: "+1 (123) 456-7890",
                password: "An0th3rP@ssw0rd!",
                isActive: true,
                passwordNextChange: "2024-07-25",
                roles: ["su"],
                preferences: {
                    "language": "en",
                    "landingPage": "home"
                },
                countryCode: "US"
            };

            const res = await request(app)
                .post('/api/v1/user/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newUser);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('message', 'Validation errors');
        });

        // test('should add a user successfully', async () => {

        //     const newUser = {
        //         userId: "user00002",
        //         organizationId: "org0",
        //         firstName: "Another",
        //         lastName: "User",
        //         email: "anotheruser@mailinator.com",
        //         phone: "+1 (123) 456-7890",
        //         password: "An0th3rP@ssw0rd!",
        //         isActive: true,
        //         passwordNextChange: "2024-07-25",
        //         roles: ["su"],
        //         preferences: {
        //             "language": "en",
        //             "landingPage": "home"
        //         },
        //         countryCode: "US"
        //     };
        //     const res = await request(app)
        //         .post('/api/v1/user/add')
        //         .set(authHeader(SUPER_ADMIN_USER))
        //         .send(newUser);

        //     expect(res.statusCode).toEqual(200);
        //     expect(res.body).toHaveProperty('message', 'The user has been saved successfully..!');
        // });

        test('should fail to add a user with duplicate userId', async () => {

            const newUser = {
                userId: "user00002",
                organizationId: "org0",
                firstName: "Another",
                lastName: "User",
                email: "anotheruser@mailinator.com",
                phone: "+1 (123) 456-7890",
                password: "An0th3rP@ssw0rd!",
                isActive: true,
                passwordNextChange: "2024-07-25",
                roles: ["su"],
                preferences: {
                    "language": "en",
                    "landingPage": "home"
                },
                countryCode: "US"
            };

            const res = await request(app)
                .post('/api/v1/user/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newUser);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'This user ID already exists');

        });

        test('should edit a user', async () => {

            const userId = 'user00002';
            const updatedUserData = {
                userId: "user00001",
                organizationId: "org0",
                firstName: "Acton",
                lastName: "Gordon",
                email: "tubi@mailinator.com",
                phone: "+1 (253) 989-3955",
                password: "Pa$$w0rd!",
                isActive: true,
                passwordNextChange: "2024-07-24",
                roles: ["su", "cdmo_admin"],
                preferences: {
                    "language": "en",
                    "landingPage": "dashboard"
                },
                countryCode: "CA"
            };

            const res = await request(app)
                .put(`/api/v1/user/edit/${userId}`)
                .set(authHeader(SUPER_ADMIN_USER))
                .send(updatedUserData);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'The user has been saved successfully..!');
        });

        // test('should delete a user successfully', async () => {
        //     const userId = 'user00002';

        //     const res = await request(app)
        //         .delete(`/api/v1/user/${userId}`)
        //         .set(authHeader(SUPER_ADMIN_USER));

        //     expect(res.statusCode).toEqual(200);
        //     expect(res.body).toHaveProperty('message', 'The user has been deleted successfully.');
        // });

    });

    describe('therapy', () => {

        test('should fetch all therapy', async () => {
            const res = await request(app)
                .get('/api/v1/therapy/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('therapylist');
            expect(Array.isArray(res.body.therapylist)).toBe(true);
        });

        test('should fetch therapy By ID', async () => {
            const res = await request(app)
                .get('/api/v1/therapy/Th1')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('therapy');
            expect(Array.isArray(res.body.therapy)).toBe(true);
        });

        test('should add a new therapy', async () => {

            const newTherapyData = {
                therapyId: "Therapy033",
                name: "Derek Lowe",
                modalityType: "Gene",
                modalitySubType: "Autologous",
                sampleType: "",
                types: "Trial1",
                statusdetail: "Planning",
                startDate: "2024-07-29",
                endDate: "2024-07-30",
                treatmentJourneyStep: "",
                drugAvailabilityDelayDefault: "98",
                monitoringSampleType: "",
                monitoringAfterTreatment: "",
                organizationId: "2001"
            };

            const res = await request(app)
                .post('/api/v1/therapy/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newTherapyData);

            expect(res.statusCode).toEqual(200);
        });

        test('should fail to add a therapy with duplicate therapyId', async () => {

            const newTherapyData = {
                therapyId: "Therapy033",
                name: "Derek Lowe",
                modalityType: "Gene",
                modalitySubType: "Autologous",
                sampleType: "",
                types: "Trial1",
                statusdetail: "Planning",
                startDate: "2024-07-29",
                endDate: "2024-07-30",
                treatmentJourneyStep: "",
                drugAvailabilityDelayDefault: "98",
                monitoringSampleType: "",
                monitoringAfterTreatment: "",
                organizationId: "2001"
            };

            const res = await request(app)
                .post('/api/v1/therapy/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newTherapyData);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'This therapy ID already exists');

        });

        // test('should edit an therapy by ID', async () => {

        //     const therapyId = 'Therapy033';

        //     const updatedData = {
        //         therapyId: "Therapy033",
        //         name: "Therapy033",
        //         modalityType: "Gene",
        //         modalitySubType: "Autologous",
        //         sampleType: "",
        //         types: "Trial1",
        //         statusdetail: "Planning",
        //         startDate: "2024-07-29",
        //         endDate: "2024-07-30",
        //         treatmentJourneyStep: "",
        //         drugAvailabilityDelayDefault: "98",
        //         monitoringSampleType: "",
        //         monitoringAfterTreatment: "",
        //         organizationId: "2001"
        //     };

        //     const res = await request(app)
        //         .put(`/api/v1/therapy/edit/${therapyId}`)
        //         .set(authHeader(SUPER_ADMIN_USER))
        //         .send(updatedData);

        //     expect(res.statusCode).toEqual(200);
        //     expect(res.body).toHaveProperty('message', "The therapy has been saved successfully..!");
        // });

        test('should delete an therapy by ID', async () => {
            const therapyId = 'Therapy033';

            const res = await request(app)
                .delete(`/api/v1/therapy/${therapyId}`)
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'The therapy has been deleted successfully.');
        });

    });

    describe('treatment', () => {

        test('should fetch all treatments', async () => {
            const res = await request(app)
                .get('/api/v1/treatment/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('Treatmentlist');
            expect(Array.isArray(res.body.Treatmentlist)).toBe(true);
        });

        test('should fetch treatment By ID', async () => {
            const res = await request(app)
                .get('/api/v1/treatment/T01')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('treatment');
            expect(Array.isArray(res.body.treatment)).toBe(true);
        });

        test('should add a new treatment', async () => {

            const newtrearmentData = {
                treatmentId: "Treatment002",
                therapyId: "123",
                siteId: "1001",
                subjectId: "Test Subjest",
                patientId: "P01"
            };



            const res = await request(app)
                .post('/api/v1/treatment/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newtrearmentData);

            expect(res.statusCode).toEqual(200);
        });

        test('should fail to add a treatment with duplicate treatmentId', async () => {

            const newtrearmentData = {
                treatmentId: "Treatment002",
                therapyId: "123",
                siteId: "1001",
                subjectId: "Test Subjest",
                patientId: "P01"
            };

            const res = await request(app)
                .post('/api/v1/treatment/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newtrearmentData);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'This Treatment ID already exists');

        });


    });

    describe('order', () => {

        test('should fetch all order', async () => {
            const res = await request(app)
                .get('/api/v1/order/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('orderlist');
            expect(Array.isArray(res.body.orderlist)).toBe(true);
        });

        test('should fetch order By ID', async () => {
            const res = await request(app)
                .get('/api/v1/order/1001')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('order');
            expect(Array.isArray(res.body.order)).toBe(true);
        });

        test('should fetch Order Drug By TreatmentID', async () => {
            const res = await request(app)
                .get('/api/v1/order/treatment/104')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('order');
            expect(Array.isArray(res.body.order)).toBe(true);
        });

        test('should fetch Book sample shipment By OrderID', async () => {
            const res = await request(app)
                .get('/api/v1/order/getbookshipmentdetails/57')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('bookshipmentdetails');
            expect(Array.isArray(res.body.bookshipmentdetails)).toBe(true);
        });

        test('should edit an order by ID', async () => {

            const treatmentId = 'T12';

            const updatedData = {
                treatmentId: "T12",
                type: "Product",
                collectionLocation: "1002",
                deliveryLocation: "1004",
                manufacturer: "CDMO 1",
                orgId: "org_cdmo1",
                bloodCollectionDate: "2024-07-19",
                estimatedDrugProductDeliveryDate: "2024-07-31"
            };

            const res = await request(app)
                .put(`/api/v1/order/edit/${treatmentId}`)
                .set(authHeader(SUPER_ADMIN_USER))
                .send(updatedData);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('message', 'The order has been saved successfully..!');
        });

        test('should add Book shipment', async () => {

            const bookshipmentData = {
                courierId: 12,
                SchedulePickupDate: "2024-08-30",
                ScheduleDeliveryDate: "2024-09-26",
                Content: "Sample",
                SampleType: "Blood",
                shippinginstructions: "1",
                Waybill: "",
                TrackingURL: "",
                productOrderId: null,
                sampleId: 57,
                PickSiteId: "1001",
                treatmentId: "TRT01",
                shipmentId: 51
            };

            const res = await request(app)
                .post('/api/v1/order/addbooksampleshipment')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(bookshipmentData);

            expect(res.statusCode).toEqual(200);
        });

        test('should Update Collection Sample', async () => {

            const collectionData = {
                orderId: "orderNo.11",
                collectionDetails: [
                    {
                        din: "9999",
                        cryobagId: "55",
                        dinVolume: "33",
                        cryobagIDcon: "55",
                        dinConfirmation: "9999",
                        cellCountViability: "44",
                        collectionDateTime: "2024-09-20"
                    },
                    {
                        din: "233",
                        cryobagId: "5345",
                        dinVolume: "422",
                        cryobagIDcon: "5345",
                        dinConfirmation: "233",
                        cellCountViability: "545",
                        collectionDateTime: "2024-08-31"
                    },
                    {
                        din: "1",
                        cryobagId: "4",
                        dinVolume: "33",
                        cryobagIDcon: "4",
                        dinConfirmation: "1",
                        cellCountViability: "44",
                        collectionDateTime: "2024-10-31"
                    }

                ],
                treatmentId: "TRT01"
            };

            const res = await request(app)
                .put('/api/v1/order/collectsample/57')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(collectionData);

            expect(res.statusCode).toEqual(200);
        });

        test('should Update ship Sample', async () => {

            const collectionData = {
                treatmentId: "TRT01",
                actualPickupDateTime: {},
                actualDeliveryDateTime: {}
            };

            const res = await request(app)
                .put('/api/v1/order/sample/57')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(collectionData);

            expect(res.statusCode).toEqual(200);
        });


    });

    describe('sites', () => {

        test('should fetch all sites', async () => {
            const res = await request(app)
                .get('/api/v1/sites/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('sitelist');
            expect(Array.isArray(res.body.sitelist)).toBe(true);
        });

        test('should fetch sites By therapy ID', async () => {
            const res = await request(app)
                .get('/api/v1/sites/Th1')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('sites');
            expect(Array.isArray(res.body.sites)).toBe(true);
        });

    });

    describe('WorkList', () => {

        test('should fetch all WorkList', async () => {
            const res = await request(app)
                .get('/api/v1/worktasks')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('user');
            expect(Array.isArray(res.body.user)).toBe(true);
        });

        test('should fetch WorkList By workId ID', async () => {
            const res = await request(app)
                .get('/api/v1/worktasks/90d67724597811ef86ef0af59')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('user');
            expect(typeof res.body.user).toBe('object');
        });

        test('should add a comment', async () => {

            const newOrgData = {
                orderId: "orderNo.11",
                workId: "ec08c656596d11ef86ef0af59",
                comments: "",
                approved: false,
                createBy: "super_admin"
            };

            const res = await request(app)
                .post('/api/v1/comments/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(newOrgData);

            expect(res.statusCode).toEqual(200);
        });

    });

    describe('Patient', () => {

        test('should fetch all Patient List', async () => {
            const res = await request(app)
                .get('/api/v1/patient/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('patientlist');
            expect(Array.isArray(res.body.patientlist)).toBe(true);
        });

        test('should fetch Patient Details By Patient ID', async () => {
            const res = await request(app)
                .get('/api/v1/patient/1001')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('patient');
            expect(typeof res.body.patient).toBe('object');
        });

        test('should Add a New Patient', async () => {

            const PatientData = {
                patientId: "P001",
                firstname: "Amit",
                lastname: "Rathid",
                birthday: "2024-08-30",
                medicalId: "M1"
            };

            const res = await request(app)
                .post('/api/v1/patient/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(PatientData);

            expect(res.statusCode).toEqual(200);
        });

        test('should fail to add a Patient with duplicate patientID', async () => {

            const PatientData = {
                patientId: "P001",
                firstname: "Amit",
                lastname: "Rathid",
                birthday: "2024-08-30",
                medicalId: "M1"
            };

            const res = await request(app)
                .post('/api/v1/patient/add')
                .set(authHeader(SUPER_ADMIN_USER))
                .send(PatientData);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'This Patient ID already exists');
        });


    });

    describe('Audit-Trail', () => {

        test('should fetch all Audit List', async () => {
            const res = await request(app)
                .get('/api/v1/audit/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('auditlist');
            expect(Array.isArray(res.body.auditlist)).toBe(true);
        });

    });

    describe('Courier', () => {

        test('should fetch all courier List', async () => {
            const res = await request(app)
                .get('/api/v1/courier/list')
                .set(authHeader(SUPER_ADMIN_USER));

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('Courierlist');
            expect(Array.isArray(res.body.Courierlist)).toBe(true);
        });

    });

});
