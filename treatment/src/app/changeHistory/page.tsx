"use client";
import {
  Grid,
  Box,
  Divider,
  TextField,
  Autocomplete,
  Popper,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { dateFormat } from "../utils/utils";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";

const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

export default function ChangeHistory() {
  const { t, i18n } = useTranslation();
  const [fieldName, setFieldName] = useState("");
  const [actorName, setActorName] = useState<any>("");
  const [selectedFromDate, setSelectedFromDate] = useState<Dayjs | null>();
  const [selectedToDate, setSelectedToDate] = useState<Dayjs | null>();
  const [dateError, setDateError] = useState("");
  const [actorList, setActorList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [getHistoryDetail, setHistoryDetails] = useState<any>([]);
 
  const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

  useEffect(() => {
    // Get the data from localStorage
    const storedData = localStorage.getItem("auditChangeAtList");

    if (storedData) {
      setHistoryDetails(JSON.parse(storedData)); // Parse and set the data
    } else {
      console.warn("No data found in localStorage.");
    }
  }, []);

  const columns: GridColDef<any>[] = [
    {
      field: "translatedField",
      flex: 0.08,
      headerName: t("Treatment.field"),
      renderCell: (params: any) => {
        const fieldValue = renderField(params.value);
        return fieldValue;
      },
    },
    {
      field: "original",
      flex: 0.18,
      headerName: t("Treatment.originalValue"),
      renderCell: (params: any) => {
        const formattedContent = formatContent(JSON.stringify(params.value));
        return <code>{formattedContent}</code>;
      },
    },
    {
      field: "updated",
      flex: 0.18,
      headerName: t("Treatment.updatedValue"),
      renderCell: (params: any) => {
        const formattedContent = formatContent(JSON.stringify(params.value));
        return <code>{formattedContent}</code>;
      },
    },
    {
      field: "changeAt",
      flex: 0.08,
      headerName: t("Treatment.changeAt"),
    },
    {
      field: "changeBy",
      flex: 0.08,
      headerName: t("Treatment.changeBy"),
    },
  ];

  const renderField = (field: any) => {
    let staticDefaultLabel: any = {
      therapyId: t("therapy.therapyId"),
      createBy: t("comments.createBy"),
      workId: t("comments.workId"),
      comments: t("comments.comments"),
      scheduleDeliveryDate: t("shipment.scheduleDeliveryDate"),
      sampleId: t("coi-coc.sampleId"),
      subjectId: t("order.subjectId"),
      patientId: t("order.patientId"),
      status: t("shipment.status"),
      firstname: t("Patient.firstname"),
      lastname: t("Patient.lastname"),
      birthday: t("Patient.birthday"),
      medicalId: t("Patient.medicalId"),
      lastUpdateAt: t("common.lastUpdateAt"),
      organizationId: t("common.organizationId"),
      collectionLocation: t("order.collectionLocation"),
      deliveryLocation: t("order.deliveryLocation"),
      productName: t("therapy.productName"),
      manufacturer: t("therapy.manufacturer"),
      productBatchId: t("order.productBatchId"),
      sampleType: t("order.sampleType"),
      estimatedDrugDeliveryDate: t("order.estimatedDrugDeliveryDate"),
      orderDate: t("order.orderDate"),
      scheduleCollectionDate: t("order.scheduleCollectionDate"),
      targetInfusionDate: t("order.targetInfusionDate"),
      orderId: t("order.orderId"),
      therapyName: t("order.therapyName"),
      coiNumber: t("coi-coc.coiNumber"),
      courierId: t("courierList.courierId"),
      shipmentId: t("shipment.shipmentId"),
      orderStatus: t("Treatment.OrderStatus"),
      treatmentId: t("Treatment.treatmentId"),
      shipperContactName: t("order.shipperContactName"),
      shipperContactPhone: t("order.shipperContactPhone"),
      shipperContactEmail: t("order.shipperContactEmail"),
      manufactureStartDate: t("order.manufactureStartDate"),
      consigneeContactName: t("order.deliveryContactName"),
      consigneeContactPhone: t("order.deliveryContactPhone"),
      consigneeContactEmail: t("order.deliveryContactEmail"),
      attributeExtension: t(
        "therapy.additionalFieldsLabels.attributeExtension"
      ),
      manufactureEndDate: t("order.manufactureEndDate"),
      productReadyDate: t("order.productReadyDate"),
      productExpiryDate: t("order.productExpiryDate"),
      shipmentContent: t("shipment.shipmentContent"),
      additionalNotes: t("shipment.additionalNotes"),
      SchedulePickupDate: t("Treatment.SchedulePickupDate"),
      ScheduleDeliveryDate: t("Treatment.ScheduleDeliveryDate"),
      Content: t("Treatment.Content"),
      shippinginstructions: t("Treatment.shippinginstructions"),
      TrackingURL: t("Treatment.TrackingURL"),
      trackingURL: t("Treatment.TrackingURL"),
      Waybill: t("changeHistory.waybillUrl"),
      packageInfo: t("changeHistory.packageInfo"),
      pickSiteId: t("changeHistory.pickSiteId"),
      deliverySiteId: t("changeHistory.deliverySiteId"),
      bizEntityText: t("changeHistory.bizEntityText"),
      samplePickupSiteId: t("changeHistory.samplePickupSiteId"),
      collectionDetails: t("changeHistory.collectionDetails"),
      productOrderId: t("changeHistory.productOrderId"),
      PickSiteId: t("changeHistory.PickSiteId"),
      productShipmentId: t("changeHistory.productShipmentId"),
      productPickupSiteId: t("changeHistory.productPickupSiteId"),
      productPickupSiteName: t("changeHistory.productPickupSiteName"),
      productPickupAddress1: t("changeHistory.productPickupAddress1"),
      productPickupAddress2: t("changeHistory.productPickupAddress2"),
      productPickupCity: t("changeHistory.productPickupCity"),
      productPickupCountry: t("changeHistory.productPickupCountry"),
      productPickupZip: t("changeHistory.productPickupZip"),
      productDeliverySiteId: t("changeHistory.productDeliverySiteId"),
      productDeliverySiteName: t("changeHistory.productDeliverySiteName"),
      productDeliveryAddress1: t("changeHistory.productDeliveryAddress1"),
      productDeliveryAddress2: t("changeHistory.productDeliveryAddress2"),
      productDeliveryCity: t("changeHistory.productDeliveryCity"),
      productDeliveryCountry: t("changeHistory.productDeliveryCountry"),
      productDeliveryZip: t("changeHistory.productDeliveryZip"),
      samplePickupSiteName: t("changeHistory.samplePickupSiteName"),
      samplePickupAddress1: t("changeHistory.samplePickupAddress1"),
      samplePickupAddress2: t("changeHistory.samplePickupAddress2"),
      samplePickupCity: t("changeHistory.samplePickupCity"),
      samplePickupCountry: t("changeHistory.samplePickupCountry"),
      samplePickupZip: t("changeHistory.samplePickupZip"),
      sampleDeliverySiteId: t("changeHistory.sampleDeliverySiteId"),
      sampleDeliverySiteName: t("changeHistory.sampleDeliverySiteName"),
      sampleDeliveryAddress1: t("changeHistory.sampleDeliveryAddress1"),
      sampleDeliveryAddress2: t("changeHistory.sampleDeliveryAddress2"),
      sampleDeliveryCity: t("changeHistory.sampleDeliveryCity"),
      sampleDeliveryCountry: t("changeHistory.sampleDeliveryCountry"),
      sampleDeliveryZip: t("changeHistory.sampleDeliveryZip"),
      actualPickupDateTime: t("changeHistory.actualPickupDateTime"),
      actualDeliveryDateTime: t("changeHistory.actualDeliveryDateTime"),
      schedulePickupDate: t("changeHistory.schedulePickupDate"),
      collectionSiteName: t("changeHistory.collectionSiteName"),
      workTaskStatus: t("changeHistory.workTaskStatus"),
      workAction: t("changeHistory.workAction"),
      HCPOrganizationId: t("order.HCPOrg"),
      estimateInfusionDate: t("changeHistory.estimateInfusionDate"),
      actualInfusionDate:  t("changeHistory.actualInfusionDate"),
    };

    return staticDefaultLabel[field];
  };

  const updateChangeHistory = () => {
    const auditChangeAtList: any = localStorage.getItem("auditChangeAtList");
    // Update your component state or UI with the new data
    const getParseChangeHistoryList = JSON.parse(auditChangeAtList);
    setHistoryDetails(getParseChangeHistoryList);
    console.log("Get Data", auditChangeAtList); // Or set it to state
  };

  useEffect(() => {
    // Run this code only in the browser
    if (typeof window !== "undefined") {
      // Call the function initially to set the current state
      updateChangeHistory();

      // Set up the storage event listener
      const handleStorageChange = (event: any) => {
        if (event.key === "auditChangeAtList") {
          updateChangeHistory();
        }
      };

      window.addEventListener("storage", handleStorageChange);

      // Clean up the event listener on component unmount
      return () => {
        window.removeEventListener("storage", handleStorageChange);
      };
    }
  }, []);

  const [changeHistoryMergedList, setChangeHistoryMergedList] = useState<any>(
    []
  );

  const formatContent = (content: any) => {
    try {
      return (typeof content === "string" && content.trim().startsWith("[")) ||
        content.trim().startsWith("{")
        ? JSON.stringify(JSON.parse(content), null, 2)
        : content;
    } catch (e) {
      return content;
    }
  };

  useEffect(() => {
    const fetchDataAndFilterDateRange = async () => {
      await getHistoryListOnPropsChange(); // Ensure this function is awaited correctly
      // Assuming selectedToDate and selectedFromDate are Day.js objects
      const toDate = dateFormat(selectedToDate);
      const fromDate = dateFormat(selectedFromDate);

      // Compare dates using Day.js methods
      if (dayjs(toDate).isBefore(dayjs(fromDate))) {
        setDateError("From date should not be greater than To date");
      } else {
        setChangeHistoryMergedList((prevList: any) => {
          const filteredRecords = filterRecordsOnDateDuration(
            prevList,
            dayjs(fromDate).format(getDateFormat), // Format if necessary for the function
            dayjs(toDate).format(getDateFormat) // Format if necessary for the function
          );
          return filteredRecords;
        });
        setDateError("");
      }
    };

    if (selectedFromDate && selectedToDate) {
      fetchDataAndFilterDateRange(); // Call the async function
    }
  }, [selectedFromDate, selectedToDate]);

  const filterRecordsOnDateDuration = (
    records: any,
    fromDate: any,
    toDate: any
  ) => {
    const filteredData = records.filter((item: any) => {
      const itemDate = dateFormat(new Date(item.changeAt)); // Replace `changeAt` with the actual field containing the date
      return itemDate >= fromDate && itemDate <= toDate;
    });
    return filteredData;
  };

  const getHistoryListOnPropsChange: any = async () => {
    let getOriginalValueOfDetails: any = [];
    let getNewOrUpdatedValueOfDetails: any = [];
    if (getHistoryDetail && getHistoryDetail.length) {
      for (let audit = 0; audit < getHistoryDetail.length; audit++) {
        let parseDetailJSON = JSON.parse(getHistoryDetail[audit].detail);
        console.log(parseDetailJSON.New);
        
        if (parseDetailJSON.New) {
          Object.entries(parseDetailJSON?.New).forEach(([key, value]) => {
            getOriginalValueOfDetails.push({
              field: key,
              translatedField: renderField(key) ?? key,
              original: value,
              updated: "N/A",
              changeAt: getHistoryDetail[audit].changeAt,
              changeBy: getHistoryDetail[audit].changeBy,
            });
          });
        } else {
          Object.entries(parseDetailJSON?.original).forEach(([key, value]) => {
            getNewOrUpdatedValueOfDetails.push({
              field: key,
              translatedField: renderField(key) ?? key,
              original: value,
              updated: parseDetailJSON?.updated[key],
              changeAt: getHistoryDetail[audit].changeAt,
              changeBy: getHistoryDetail[audit].changeBy,
            });
          });
        }
      }
      setChangeHistoryMergedList([
        ...getOriginalValueOfDetails,
        ...getNewOrUpdatedValueOfDetails,
      ]);
    }
  };

  useEffect(() => {
   console.log(changeHistoryMergedList);
  }, [changeHistoryMergedList]);

  useEffect(() => {
    getHistoryListOnPropsChange();

    let allHistoryDetails = getHistoryDetail;

    if (allHistoryDetails && allHistoryDetails.length) {
      const getAllActors: any = allHistoryDetails.map(
        (history: any) => history.changeBy
      );
      const uniqueActorArray = getAllActors.filter(
        (value: any, index: any, self: any) => {
          return self.indexOf(value) === index;
        }
      );
      setActorList(uniqueActorArray);
    }
  }, [getHistoryDetail]);

  const filterOnFieldName = async (value: any) => {
    await getHistoryListOnPropsChange();
    setChangeHistoryMergedList((prevList: any) => {
      const filteredRecords = filterRecordsByField(prevList, value);
      return filteredRecords;
    });
    setFieldName(value);
  };

  const filterRecordsByField = (records: any, filterWord: any) => {
 
    let  filteredData = records.filter((item:any) =>
    item.translatedField?.toLowerCase().includes(filterWord.toLowerCase())
    );
   
    return filteredData;
    };

  const filterRecordsByActorName = (records: any, filterWord: any) => {
    const filteredData = records.filter((item: any) =>
      item.changeBy.includes(filterWord)
    );
    return filteredData;
  };

  const filterOnActorName = async (event: any, value: any) => {
    await getHistoryListOnPropsChange();
    setChangeHistoryMergedList((prevList: any) => {
      const filteredRecords = filterRecordsByActorName(prevList, value);
      return filteredRecords;
    });
    setActorName(value);
  };

  return (
    <div
      style={{
        marginTop: "-7.5%",
        padding: "5%",
        height: "100%",
        width: "100%",
        backgroundColor: "white",
      }}
    >
      <Grid container spacing={1}>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="fieldName"
            size="small"
            label={t("Treatment.field")}
            value={fieldName}
            onChange={(e) => filterOnFieldName(e.target.value)}
            fullWidth
            InputLabelProps={{
              shrink: true,
            }}
          />
        </Grid>

        <Grid item xs={3} sx={{ mt: 1 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label={t("Treatment.from")}
              value={selectedFromDate}
              onChange={(newDate) => setSelectedFromDate(newDate)}
              format={getDateFormat}
              sx={{ width: "100%" }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!dateError, // Use the validation error state
                  helperText: dateError,
                },
                popper: {
                  modifiers: [
                    {
                      name: "zIndex",
                      enabled: true,
                      phase: "afterWrite",
                      fn: ({ state }: any) => {
                        if (state.styles.popper) {
                          state.styles.popper.zIndex = 9999; // Set z-index
                        }
                      },
                    },
                  ],
                },
              }}
            />
          </LocalizationProvider>
        </Grid>
        <Grid item xs={3} sx={{ mt: 1 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label={t("Treatment.to")}
              value={selectedToDate}
              onChange={(event) => setSelectedToDate(event)}
              format={getDateFormat}
              sx={{ width: "100%" }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!dateError, // Use the validation error state
                  helperText: dateError,
                },
                popper: {
                  modifiers: [
                    {
                      name: "zIndex",
                      enabled: true,
                      phase: "afterWrite",
                      fn: ({ state }: any) => {
                        if (state.styles.popper) {
                          state.styles.popper.zIndex = 9999; // Set z-index
                        }
                      },
                    },
                  ],
                },
              }}
            />
          </LocalizationProvider>
        </Grid>
        <Grid item xs={3}>
          <Autocomplete
            id="actor-autocomplete"
            options={actorList} // Ensure this is an array
            fullWidth
            getOptionLabel={(option) => option} // Adjust based on your data structure
            PopperComponent={(props: any) => (
              <Popper
                {...props}
                style={{ zIndex: 9999, width: props?.anchorEl?.clientWidth }}
              />
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("Treatment.actor")}
                margin="dense"
                size="small"
                InputLabelProps={{ shrink: true }}
              />
            )}
            onChange={filterOnActorName}
          />
        </Grid>
        <Grid item xs={12} sx={{ mt: 1, mb: 1 }}>
          <Divider />
        </Grid>
      </Grid>
      <Grid>
        <Box
          sx={{
            width: "100%",
          }}
        >
          {/* <DataGrid
            autoHeight
            rows={changeHistoryMergedList.map((row: any, index: any) => ({
              ...row,
              id: row.id || index, // Ensure each row has an 'id' field
            }))}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: paginationModel.pageSize,
                },
              },
            }}
            pageSizeOptions={[paginationModel.pageSize]}
          /> */}
          <DataGrid
            autoHeight
            rows={changeHistoryMergedList.map((row: any, index: any) => ({
              ...row,
              id: row.id || index, // Ensure each row has an 'id' field
            }))}
            columns={columns}
            pageSizeOptions={[100]}
            hideFooterPagination
          />
        </Box>
      </Grid>
    </div>
  );
}
