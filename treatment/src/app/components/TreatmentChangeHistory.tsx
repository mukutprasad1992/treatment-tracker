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
import { useRouter } from "next/navigation";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
const languages = [
  {
    name: "English",
    value: "en",
  },
  {
    name: "German",
    value: "de",
  },
  {
    name: "French",
    value: "fr",
  },
];

export default function TreatmentChangeHistory(props: any) {
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useState<any>(languages[0]);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fieldName, setFieldName] = useState("");
  const [actorName, setActorName] = useState<any>("");
  const [selectedFromDate, setSelectedFromDate] = useState<Dayjs | null>();
  const [selectedToDate, setSelectedToDate] = useState<Dayjs | null>();
  const [dateError, setDateError] = useState("");
  const [actorList, setActorList] = useState([]);
  const [allLabels, setAllLabels] = useState<any>([]);
  const [labels, setLabels] = useState<any>({});
  const [errorMessage, setErrorMessage] = useState("");
  const columns: GridColDef<any>[] = [
    {
      field: "field",
      flex: 0.4,
      headerName: t("Treatment.field"),
      renderCell: (params: any) => {
        const fieldValue = renderField(params.value);
        return fieldValue;
      },
    },
    {
      field: "original",
      flex: 1,
      headerName: t("Treatment.originalValue"),
      renderCell: (params: any) => {
        const formattedContent = formatContent(JSON.stringify(params.value));
        return <code>{formattedContent}</code>;
      },
    },
    {
      field: "updated",
      flex: 1,
      headerName: t("Treatment.updatedValue"),
      renderCell: (params: any) => {
        const formattedContent = formatContent(JSON.stringify(params.value));
        return <code>{formattedContent}</code>;
      },
    },
    {
      field: "changeAt",
      flex: 0.5,
      headerName: t("Treatment.changeAt"),
    },
    {
      field: "changeBy",
      flex: 0.2,
      headerName: t("Treatment.changeBy"),
    },
  ];
  const renderField = (field: any) => {
    let staticDefaultLabel: any = {
      treatmentId: t("Treatment.treatmentId"),
      therapyId: t("therapy.therapyId"),
      HCPOrganizationId: t("Treatment.HCPOrganizationId"),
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
      orderStatus: t("Treatment.orderStatus"),
      productBatchId: t("order.productBatchId"),
      estimatedDrugDeliveryDate: t("order.estimatedDrugDeliveryDate"),
      orderDate: t("order.orderDate"),
      scheduleCollectionDate: t("order.scheduleCollectionDate"),
      targetInfusionDate: t("order.targetInfusionDate"),
      orderId: t("order.orderId"),
      therapyName: t("order.order"),
      coiNumber: t("coi-coc.coiNumber"),
      courierId: t("courierList.courierId"),
      SchedulePickupDate: t("Treatment.SchedulePickupDate"),
      ScheduleDeliveryDate: t("Treatment.ScheduleDeliveryDate"),
      Content: t("Treatment.Content"),
      shippinginstructions: t("Treatment.shippinginstructions"),
      Waybill: t("Treatment.Waybill"),
      TrackingURL: t("Treatment.trackingURL"),
      packageInfo: t("Treatment.packageInfo"),
      pickSiteId: t("Treatment.pickSiteId"),
      deliverySiteId: t("Treatment.deliverySiteId"),
      bizEntityText: t("Treatment.bizEntityText"),
      shipmentId: t("shipment.shipmentId"),
      shipperContactName: t("order.shipperContactName"),
      shipperContactPhone: t("order.shipperContactPhone"),
      shipperContactEmail: t("order.shipperContactEmail"),
      consigneeContactName: t("order.deliveryContactName"),
      consigneeContactPhone: t("order.deliveryContactPhone"),
      consigneeContactEmail: t("order.deliveryContactEmail"),
      attributeExtension: t(
        "therapy.additionalFieldsLabels.attributeExtension"
      ),
      waybillUrl: t("Treatment.waybillUrl"),
      samplePickupSiteId: t("Treatment.samplePickupSiteId"),
      collectionDetails: t("Treatment.collectionDetails"),
      manufactureStartDate: t("order.manufactureStartDate"),
      manufactureEndDate: t("order.manufactureEndDate"),
      productReadyDate: t("order.productReadyDate"),
      productExpiryDate: t("order.productExpiryDate"),
      shipmentContent: t("shipment.shipmentContent"),
      additionalNotes: t("shipment.additionalNotes"),
      productOrderId: t("Treatment.productOrderId"),
      PickSiteId: t("Treatment.PickSiteId"),
      productShipmentId: t("Treatment.productShipmentId"),
      productPickupSiteId: t("Treatment.productPickupSiteId"),
      productPickupSiteName: t("Treatment.productPickupSiteName"),
      productPickupAddress1: t("Treatment.productPickupAddress1"),
      productPickupAddress2: t("Treatment.productPickupAddress2"),
      productPickupCity: t("Treatment.productPickupCity"),
      productPickupCountry: t("Treatment.productPickupCountry"),
      productPickupZip: t("Treatment.productPickupZip"),
      productDeliverySiteId: t("Treatment.productDeliverySiteId"),
      productDeliverySiteName: t("Treatment.productDeliverySiteName"),
      productDeliveryAddress1: t("Treatment.productDeliveryAddress1"),
      productDeliveryAddress2: t("Treatment.productDeliveryAddress2"),
      productDeliveryCity: t("Treatment.productDeliveryCity"),
      productDeliveryCountry: t("Treatment.productDeliveryCountry"),
      productDeliveryZip: t("Treatment.productDeliveryZip"),
      samplePickupSiteName: t("Treatment.samplePickupSiteName"),
      samplePickupAddress1: t("Treatment.samplePickupAddress1"),
      samplePickupAddress2: t("Treatment.samplePickupAddress2"),
      samplePickupCity: t("Treatment.samplePickupCity"),
      samplePickupCountry: t("Treatment.samplePickupCountry"),
      samplePickupZip: t("Treatment.samplePickupZip"),
      sampleDeliverySiteId: t("Treatment.sampleDeliverySiteId"),
      sampleDeliverySiteName: t("Treatment.sampleDeliverySiteName"),
      sampleDeliveryAddress1: t("Treatment.sampleDeliveryAddress1"),
      sampleDeliveryAddress2: t("Treatment.sampleDeliveryAddress2"),
      sampleDeliveryCity: t("Treatment.sampleDeliveryCity"),
      sampleDeliveryCountry: t("Treatment.sampleDeliveryCountry"),
      sampleDeliveryZip: t("Treatment.sampleDeliveryZip"),
      actualPickupDateTime: t("Treatment.actualPickupDateTime"),
      actualDeliveryDateTime: t("Treatment.actualDeliveryDateTime"),
      schedulePickupDate: t("Treatment.schedulePickupDate"),
      scheduleDeliveryDate: t("shipment.scheduleDeliveryDate"),
      sampleId: t("coi-coc.sampleId"),
      collectionSiteName: t("Treatment.collectionSiteName"),
      workId: t("comments.workId"),
      comments: t("comments.comments"),
      workTaskStatus: t("Treatment.workTaskStatus"),
      workAction: t("Treatment.workAction"),
      createBy: t("comments.createBy"),
      estimateInfusionDate: t("Treatment.estimateInfusionDate"),
      actualInfusionDate: t("Treatment.actualInfusionDate"),
    };

    return staticDefaultLabel[field];

    // const labelObj = allLabels.find((lbl: any) => lbl.key === field);
    // const label = labelObj?.newLabel
    //   ? labelObj?.newLabel
    //   : labelObj?.defaultLabel;
    // return label;
  };

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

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

  // label Api call
  useEffect(() => {
    const getLabelByTherapyId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);

          const url = `${baseUrl}label/therapy/${props.therapyId}?language=${i18n.language}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            setLoading(false);
            const data = await response.json();
            setAllLabels(data?.labels);
            const defaultLabels: any = t("Treatment", { returnObjects: true });
            const updatedLabels: any = {};

            data?.labels?.forEach((label: any) => {
              if (!label.defaultLabel) {
                label.defaultLabel = t("therapySpecific." + label.key, {
                  lng: language.value,
                });
              }
              if (label.language === i18n.language) {
                updatedLabels[label.key] = label.newLabel || label.defaultLabel;
              } else {
                updatedLabels["order"] = defaultLabels["order"];
              }
            });
            setLabels(updatedLabels);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            setLoading(false);
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setLoading(false);
        console.error("An error occurred:", error);
      }
    };
    if (props.therapyId) {
      getLabelByTherapyId();
    }
    // After Language Change
  }, [router, i18n.language, props.therapyId, t, language]);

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
    if (props.historyDetails.length) {
      for (let audit = 0; audit < props.historyDetails.length; audit++) {
        let parseDetailJSON = JSON.parse(props.historyDetails[audit].detail);
        if (parseDetailJSON.New) {
          Object.entries(parseDetailJSON?.New).forEach(([key, value]) => {
            getOriginalValueOfDetails.push({
              field: key,
              original: value,
              updated: "N/A",
              changeAt: props.historyDetails[audit].changeAt,
              changeBy: props.historyDetails[audit].changeBy,
            });
          });
        } else {
          Object.entries(parseDetailJSON?.original).forEach(([key, value]) => {
            getNewOrUpdatedValueOfDetails.push({
              field: key,
              original: value,
              updated: parseDetailJSON?.updated[key],
              changeAt: props.historyDetails[audit].changeAt,
              changeBy: props.historyDetails[audit].changeBy,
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
    getHistoryListOnPropsChange();

    let allHistoryDetails = props.historyDetails;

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

      // const getDates = allHistoryDetails.map((change: any) => change.changeAt);

      // // Find the minimum and maximum dates
      // if (getDates) {
      //   const minDate = new Date(getDates[0]).toISOString().split("T")[0];

      //   const maxDate = new Date(getDates[getDates.length - 1]);
      //   maxDate.setDate(maxDate.getDate() + 1);

      //   // Convert to ISO string and get just the date part
      //   const formattedMaxDate = maxDate.toISOString().split("T")[0];
      //   // const formattedDate = dateFormat(minDate);
      //   const newMinDate = dayjs(minDate);
      //   const newMaxDate = dayjs(formattedMaxDate);
      //   setSelectedFromDate(newMinDate);
      //   setSelectedToDate(newMaxDate);
      // }
    }
  }, [props.historyDetails]);

  const filterOnFieldName = async (value: any) => {
    await getHistoryListOnPropsChange();
    setChangeHistoryMergedList((prevList: any) => {
      const filteredRecords = filterRecordsByField(prevList, value);
      return filteredRecords;
    });
    setFieldName(value);
  };

  const filterRecordsByField = (records: any, filterWord: any) => {
    const filteredData = records.filter((item: any) =>
      item.field.includes(filterWord)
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
    <div>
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
