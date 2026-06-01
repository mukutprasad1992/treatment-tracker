INSERT INTO resource (resourceId,description,`type`,route) VALUES
	 ('access_request_get','API: get therapy access requests','api','/access-requests'),
	 ('access_request_post','API: create therapy access request','api','/access-requests'),
	 ('audit_trails','Sidebar: Audit Trails','page','/auditTrail'),
	 ('change_history_get','API: get change history data','api',''),
	 ('coi_coc','Sidebar: CoI_CoC','page','/coi-coc'),
	 ('configurations','Sidebar: Therapy Configuration','page','/configurations'),
	 ('courier_list','API: get courier list','api',''),
	 ('dashboard','Sidebar: Dashboard','page','/'),
	 ('dashboard_get','API: get data for dashboard','api',''),
	 ('data','Sidebar: Bulk Data Import','page','/data');
INSERT INTO resource (resourceId,description,`type`,route) VALUES
	 ('drugProducts','Sidebar: Drug Products','page','/drugProducts'),
	 ('fields','Sidebar: Field Customization','page','/translation'),
	 ('organizations','Sidebar: Organizations','page','/organization'),
	 ('patient_onboard_approval','patient onboard approval','action',''),
	 ('product_orders','Sidebar: Product Order','page','/products'),
	 ('product_order_approval','product order approval','action',''),
	 ('reports','Sidebar: Reports','page','/reports'),
	 ('roles','Sidebar: Roles','page','/roles'),
	 ('role_get','API: get roles','api',''),
	 ('role_post','API: create and edit roles','api','');
INSERT INTO resource (resourceId,description,`type`,route) VALUES
	 ('samples','Sidebar: Samples','page','/samples'),
	 ('shipments','Sidebar: Shipments','page','/shipments'),
	 ('sites','Sidebar: Sites','page','/site'),
	 ('therapies','Sidebar: Therapy setup','page','/therapy'),
	 ('therapy_access_approval','therapy access approval','action',''),
	 ('therapy_access_request','therapy access request - for therapy management','page','/users/accessRequest'),
	 ('th_couriers','Tab: Couriers in Therapy Setup','action',''),
	 ('th_field_ext','Tab: Entity Field Extensions in Therapy Setup','action',''),
	 ('th_field_labels','Tab: Field Labels in Therapy Setup','action',''),
	 ('th_integrations','Tab: Integrations in Therapy Setup','action','');
INSERT INTO resource (resourceId,description,`type`,route) VALUES
	 ('th_manufacturer','Tab: Manufacturers in Therapy Setup','action',''),
	 ('th_sample_type','Tab: Sample Types in Therapy Setup','action',''),
	 ('th_sites','Tab: Sites/Locations in Therapy Setup','action',''),
	 ('th_status','Tab: Statuses in Therapy Setup','action',''),
	 ('treatments','Sidebar: Treatment','page','/treatment'),
	 ('tt_book_shipment_p','Step: book product shipment','action',''),
	 ('tt_book_shipment_s','Step: book sample shipment','action',''),
	 ('tt_collect_sample','Step: collect sample','action',''),
	 ('tt_infuse','Step: infuse','action',''),
	 ('tt_onboard','Step: onboard patient','action','');
INSERT INTO resource (resourceId,description,`type`,route) VALUES
	 ('tt_order_drug','Step: onboard patient','action',''),
	 ('tt_ship_product','Step: ship sample','action',''),
	 ('users','Sidebar: Users','page','/users'),
	 ('user_get','API: get users','api','/users'),
	 ('user_post','API: create users','api','/users'),
	 ('workflows','Sidebar: workflows','page','/workflow'),
	 ('worklist','Sidebar: My Tasks','page','/worklist');
