"use client";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
  Typography,
  Alert,
  Link,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import React, { useEffect, useState } from "react";
import OrderInfoBox from "./OrderInfoBox";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import TreatmentChangeHistory from "../TreatmentChangeHistory";
import { dateTimezoneFormat } from "@/app/utils/utils";
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
import { useRouter } from "next/navigation";
import AttributeForm from "../AttributeForm";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const SampleShipmentBooking = ({
  treatmentId,
  journeySteps,
  orderId,
  coiNumber,
  labels,
  errorMessageOnSampleBook,
  manufcaturerSitesList,
  courierList,
  courierId,
  sampleId,
  handleInputChange,
  bookshipmenterrors,
  setbookshipmenterrors,
  selectedSampleLocationSite,
  handleSampleDeliveryLocationChange,
  SchedulePickupDate,
  setSchedulePickupDate,
  ScheduleDeliveryDate,
  setScheduleDeliveryDate,
  packageWeight,
  setPackageWeight,
  packageQuantity,
  setPackageQuantity,
  shippinginstructions,
  setshippinginstructions,
  Content,
  SampleType,
  handleOpenDialogForWaybill,
  Waybill,
  TrackingURL,
  pickUpSiteName,
  pickUpStreet1,
  pickUpStreet2,
  pickUpCity,
  pickUpState,
  pickUpZip,
  pickUpCountry,
  samplePickupContactName,
  setSamplePickupContactName,
  samplePickupContactPhone,
  setSamplePickupContactPhone,
  validatePhoneNumber,
  samplePickupContactEmail,
  setSamplePickupContactEmail,
  validateEmail,
  selectedSampleLocationDetail,
  sampleDeliveryContactName,
  setSampleDeliveryContactName,
  sampleDeliveryContactPhone,
  setSampleDeliveryContactPhone,
  sampleDeliveryContactEmail,
  setSampleDeliveryContactEmail,
  handleBookSampleShipment,
  isSampleBookEnable,
  handleSubmit,
  WaybillURL,
  shipmentId,
  lastUpdatedAt,
  therapyId,
  setFormDataArray,
  sampleShipmentId,
  entitySampleShipment,
  allLabels,attributeFormRef
}: any) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [entityAttributeList, setEntityAttributeList] = useState([]);
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const getEntityAttributeList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}therapy/attributeExtension/${therapyId}/Shipment/${sampleShipmentId}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            console.log(data);

            if (data?.attributeExtension?.length) {
              setEntityAttributeList(data?.attributeExtension);
            }
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            // setErrorMessage(errorData.message || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        // setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (therapyId) {
      getEntityAttributeList();
    }
  }, [router, therapyId]);

  //Dialog for order history for sample shipment booking
  const handleOpenDialogForSampleShipmentBookingHistory = () => {
    if (typeof window !== "undefined") {
      // localStorage.setItem(
      //   "auditChangeAtList",
      //   JSON.stringify(auditChangeAtList)
      // );

      // Open a new window without showing about:blank
      const newWindow = window.open(
        "", // No URL specified
        "", // No window name specified
        "width=600,height=400,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes"
      );

      if (!newWindow) {
        console.error("New window blocked. Please allow popups.");
      } else {
        // Write the content directly into the new window
        newWindow.document.write(`
          <html>
            <head><title>Change History</title></head>
            <body style="margin:0;padding:0;">
              <iframe src="${window.location.origin}/changeHistory" 
                      style="width:100%;height:100%;border:none;"></iframe>
            </body>
          </html>
        `);
        newWindow.document.close(); // Close the document to render the content
      }
    }
    // setHistoryDetails(getHistoryDetails);
    // setOpenDialogForSampleShipmentBookingHistory(true);
  };

  const handleFormDataChange = (updatedField: any) => {
    setFormDataArray((prevData: any) => {
      const existingFieldIndex = prevData.findIndex(
        (field: any) => field.attributeDefId === updatedField.attributeDefId
      );

      if (existingFieldIndex !== -1) {
        // Update if the field exists
        const updatedData = [...prevData];
        updatedData[existingFieldIndex] = updatedField;
        return updatedData;
      } else {
        // Add new field
        return [...prevData, updatedField];
      }
    });
  };

  // const fetchHistoryChangeList = async () => {
  //   try {
  //     const token = localStorage.getItem("token");
  //     const responseTreatment = await fetch(
  //       `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Order&entitySubId=${orderList?.orderId}&changeOn=DrugProductOrderReview`,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //         method: "GET",
  //       }
  //     );
  //     if (responseTreatment.ok) {
  //       const getAuditChangeAtList = await responseTreatment.json();
  //       setAuditChangeAtList(getAuditChangeAtList?.auditRecord);
  //     } else if (responseTreatment.status === 401) {
  //       router.push("/login");
  //     } else {
  //       const errorData = await responseTreatment.json();
  //       setErrorMessage(errorData.message || "An error occurred");
  //       console.error("An error occurred:", errorData);
  //     }
  //   } catch (error) {
  //     setErrorMessage("Failed to fetch");
  //   }
  // };


  const fetchHistoryChangeList = async () => {
    try {
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Shipment&entitySubId=${shipmentId}&changeOn=SampleShipmentBooking`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );

      if (responseTreatment.ok) {
        const getAuditChangeAtList = await responseTreatment.json();
        const auditRecord = getAuditChangeAtList.auditRecord;
        if (Array.isArray(auditRecord) && labels) {
          const transformedAuditRecord = auditRecord.map((record: any) => {
            const transformedRecord = { ...record };
            const detail = JSON.parse(record.detail);

            const sections = ["New", "original", "updated"];
            sections.forEach(section => {
              if (detail[section]) {
                const updatedSection: any = {};

                for (const key in detail[section]) {
                  const label = labels[key] || key;
                  updatedSection[label] = detail[section][key];
                }

                detail[section] = updatedSection;
              }
            });

            transformedRecord.detail = JSON.stringify(detail);
            return transformedRecord;
          });

          localStorage.setItem("auditChangeAtList", JSON.stringify(transformedAuditRecord));
          setAuditChangeAtList(transformedAuditRecord);
        }

      } else if (responseTreatment.status === 401) {
        router.push("/login");
      } else {
        const errorData = await responseTreatment.json();
        setErrorMessage(errorData.message || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch");
      console.error("Fetch error:", error); // Log the error for debugging
    }
  };


  useEffect(() => {
    if (shipmentId && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [shipmentId, treatmentId, journeySteps]);

  return (
    <div>
      <Box
        sx={{
          mt: 2,
          border: "1px solid",
          borderColor: "grey.400",
          borderRadius: 2,
          p: 5,
          position: "relative",
        }}
      >
        {manufcaturerSitesList.length == 0 && (
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 1000,
            }}
          >
            <CircularProgress />
          </div>
        )}
        <Grid container spacing={4}>
          <Grid item xs={12} sm={6}>
            <Box sx={{ p: 0 }}>
              <OrderInfoBox
                orderId={orderId}
                coiNumber={coiNumber}
                labels={labels}
                t={t}
              />
              {/* <div
                        style={{
                          display: "flex",
                          justifyContent: "space-evenly",
                          padding: "16px 1px",
                          backgroundColor: "#EFEFEF",
                          borderRadius: "11px",
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: "17px" }}>
                            {t("Treatment.OrderInfo")}
                          </strong>
                        </div>
                        <div>
                          <strong style={{ fontSize: "14px" }}>
                            {labels.drugOrderId || `${t("order.drugOrderId")}`}
                          </strong>: {orderId}
                        </div>
                        <div>
                          <strong style={{ fontSize: "14px" }}>
                            {labels.coiNumber || `${t("order.coiNumber")}`}
                          </strong>: {coiNumber}
                        </div>
                      </div> */}

              <Grid container spacing={2} style={{ marginTop: "0px" }}>
                <Grid item xs={6} style={{ paddingTop: "24px" }}>
                  <Autocomplete
                    id="courierId"
                    options={courierList}
                    getOptionLabel={(option) => option.courierId || ""}
                    fullWidth
                    autoHighlight
                    value={courierId}
                    onChange={handleInputChange}
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={`${labels.courier || t("order.courier")}*`}
                        error={Boolean(bookshipmenterrors.courierId)}
                        helperText={bookshipmenterrors.courierId}
                      />
                    )}
                    onBlur={() => {
                      if (!courierId) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          courierId: "courierId is required",
                        }));
                      } else {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          courierId: "",
                        }));
                      }
                    }}
                  />
                </Grid>

                <Grid item xs={6} style={{ paddingTop: "24px" }}>
                  <Autocomplete
                    id="sampleDeliveryLocation"
                    options={manufcaturerSitesList}
                    getOptionLabel={(option: any) => option.siteName}
                    fullWidth
                    value={
                      selectedSampleLocationSite?.sampleDeliveryLocation ||
                      selectedSampleLocationSite
                    }
                    onChange={handleSampleDeliveryLocationChange}
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={`${
                          labels.shipping || t("order.sampleDeliveryLocation")
                        }*`}
                        error={Boolean(
                          bookshipmenterrors.sampleDeliveryLocation
                        )}
                        helperText={bookshipmenterrors.sampleDeliveryLocation}
                      />
                    )}
                    onBlur={() => {
                      if (!selectedSampleLocationSite) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          sampleDeliveryLocation:
                            "Sample Delivery Location is required",
                        }));
                      } else {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          sampleDeliveryLocation: "",
                        }));
                      }
                    }}
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2} style={{ marginTop: "0px" }}>
                <Grid item xs={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DemoContainer components={["DatePicker"]}>
                      <DatePicker
                        label={`${
                          labels.schedulePickUpDate ||
                          t("order.schedulePickUpDate")
                        }*`}
                        value={dayjs(SchedulePickupDate)}
                        format={getDateFormat}
                        onChange={(newValue: any) =>
                          setSchedulePickupDate(newValue)
                        }
                        sx={{ width: "100%" }}
                        readOnly={
                          journeySteps.find(
                            (ele: any) => ele.step === "SampleShipmentBooking"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) => ele.step === "SampleShipmentBooking"
                          )?.status === 40
                        }
                        slotProps={{
                          textField: {
                            error: Boolean(
                              bookshipmenterrors.SchedulePickupDate
                            ),
                            helperText: bookshipmenterrors.SchedulePickupDate,
                            className:
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "SampleShipmentBooking"
                              )?.status == 30 ||
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "SampleShipmentBooking"
                              )?.status == 40
                                ? "readonly"
                                : "",
                          },
                        }}
                      />
                    </DemoContainer>
                  </LocalizationProvider>
                </Grid>

                <Grid item xs={6}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DemoContainer components={["DatePicker"]}>
                      <DatePicker
                        label={`${
                          labels.scheduleDeliveryDate ||
                          t("order.scheduleDeliveryDate")
                        }*`}
                        value={dayjs(ScheduleDeliveryDate)}
                        format={getDateFormat}
                        sx={{ width: "100%" }}
                        onChange={(newValue: any) =>
                          setScheduleDeliveryDate(newValue)
                        }
                        readOnly={
                          journeySteps.find(
                            (ele: any) => ele.step === "SampleShipmentBooking"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) => ele.step === "SampleShipmentBooking"
                          )?.status === 40
                        }
                        slotProps={{
                          textField: {
                            error: Boolean(
                              bookshipmenterrors.ScheduleDeliveryDate
                            ),
                            helperText: bookshipmenterrors.ScheduleDeliveryDate,
                            className:
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "SampleShipmentBooking"
                              )?.status == 30 ||
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "SampleShipmentBooking"
                              )?.status == 40
                                ? "readonly"
                                : "",
                          },
                        }}
                      />
                    </DemoContainer>
                  </LocalizationProvider>
                </Grid>
              </Grid>

              <Grid container spacing={2} style={{ marginTop: "0px" }}>
                <Grid item xs={6}>
                  <TextField
                    margin="dense"
                    id="packageWeight"
                    size="small"
                    label={
                      labels?.["packageWeight"] || `${t("order.packageWeight")}`
                    }
                    fullWidth
                    type="number"
                    required
                    value={packageWeight}
                    error={Boolean(bookshipmenterrors.packageWeight)}
                    helperText={bookshipmenterrors.packageWeight}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setPackageWeight(newName);
                      if (bookshipmenterrors.packageWeight) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            packageWeight: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (!packageWeight) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          packageWeight: "Package Weight is required",
                        }));
                      } else {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          packageWeight: "",
                        }));
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    margin="dense"
                    id="packageQuantity"
                    size="small"
                    label={
                      labels?.["packageQuantity"] ||
                      `${t("order.packageQuantity")}`
                    }
                    fullWidth
                    value={packageQuantity}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    required
                    type="number"
                    error={Boolean(bookshipmenterrors.packageQuantity)}
                    helperText={bookshipmenterrors.packageQuantity}
                    onChange={(e) => {
                      const newName = e.target.value;
                      setPackageQuantity(newName);
                      if (bookshipmenterrors.packageQuantity) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            packageQuantity: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (!packageQuantity) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          packageQuantity: "Package Quantity is required",
                        }));
                      } else {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          packageQuantity: "",
                        }));
                      }
                    }}
                  />
                </Grid>

                {allLabels.length > 0 &&
                  entitySampleShipment?.map((field: any, index: number) => (
                    <Grid item xs={6} key={index}>
                      <AttributeForm
                        fields={[field]}
                        onFormDataChange={handleFormDataChange}
                        entityId={shipmentId}
                        ref={attributeFormRef}
                        labels={labels}
                        allLabels={allLabels}
                        entityAttributeList={entitySampleShipment}
                        fieldWillBeReadOnly={
                          journeySteps.find(
                            (ele: any) => ele.step === "SampleShipmentBooking"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) => ele.step === "SampleShipmentBooking"
                          )?.status == 40
                        }
                      />
                    </Grid>
                  ))}
              </Grid>

              <Grid item xs={12} sx={{ marginTop: "8px" }}>
                <Autocomplete
                  freeSolo
                  options={[]}
                  value={shippinginstructions}
                  onInputChange={(e, newValue) => {
                    setshippinginstructions(newValue);
                    if (bookshipmenterrors.shippinginstructions) {
                      if (newValue.trim()) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          shippinginstructions: "",
                        }));
                      }
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      margin="dense"
                      id="shippinginstructions"
                      size="small"
                      label={`${
                        labels.shippingInstructions ||
                        t("order.shippingInstructions")
                      }*`}
                      fullWidth
                      error={Boolean(bookshipmenterrors.shippinginstructions)}
                      helperText={bookshipmenterrors.shippinginstructions}
                      onBlur={() => {
                        if (!shippinginstructions.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            shippinginstructions:
                              "Shipping instructions is required",
                          }));
                        }
                      }}
                      multiline
                      minRows={3}
                    />
                  )}
                />
              </Grid>

              <div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["content(infoOnly)"] ||
                      `${t("order.content(infoOnly)")}`}
                  </strong>
                  : {Content}
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["sampleType"] || `${t("order.sampleType")}`}
                  </strong>
                  : {SampleType}
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["waybill(infoOnly)"] ||
                      `${t("order.waybill(infoOnly)")}`}
                  </strong>
                  :{" "}
                  <a
                    onClick={handleOpenDialogForWaybill}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      textDecoration: "underline",
                      cursor: "pointer",
                      color: "blue",
                    }}
                  >
                    {Waybill}
                  </a>
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["trackingUrl(infoOnly)"] ||
                      `${t("order.trackingUrl(infoOnly)")}`}
                  </strong>
                  :{" "}
                  <a
                    href={TrackingURL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {TrackingURL}
                  </a>
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["waybillUrl(infoOnly)"] ||
                      `${t("order.waybillUrl(infoOnly)")}`}
                  </strong>
                  :{" "}
                  <a
                    href={WaybillURL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {WaybillURL}
                  </a>
                </div>
              </div>
            </Box>
          </Grid>

          {/* Second section (25% width) */}
          <Grid item xs={12} sm={3}>
            <Box>
              <div
                style={{
                  backgroundColor: "#EFEFEF",
                  borderRadius: "11px",
                }}
              >
                <div style={{ padding: "13px" }}>
                  <strong style={{ fontSize: "17px" }}>
                    {labels.samplePickUpLocation ||
                      `${t("order.samplePickUpLocation")}`}
                  </strong>
                </div>

                <div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.SiteName")}</strong>: {pickUpSiteName}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Address1")}</strong>: {pickUpStreet1}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Address2")}</strong>: {pickUpStreet2}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.City")}</strong>:{pickUpCity}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.State")}</strong>:{pickUpState}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.ZipCode")}</strong>: {pickUpZip}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Country")}</strong>: {pickUpCountry}
                  </div>
                </div>

                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="samplePickupContactName"
                    size="small"
                    label={
                      labels?.["shipperContactName"] ||
                      `${t("order.shipperContactName")}`
                    }
                    fullWidth
                    required
                    value={samplePickupContactName}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.PickupName)}
                    helperText={bookshipmenterrors.PickupName}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setSamplePickupContactName(newName);
                      if (bookshipmenterrors.PickupName) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            PickupName: "",
                          }));
                        }
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="samplePickupContactPhone"
                    size="small"
                    label={
                      labels?.["shipperContactPhone"] ||
                      `${t("order.shipperContactPhone")}`
                    }
                    fullWidth
                    required
                    value={samplePickupContactPhone}
                    sx={{ background: "white" }}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    error={Boolean(bookshipmenterrors.PickupPhone)}
                    helperText={bookshipmenterrors.PickupPhone}
                    onChange={(e) => {
                      const newPhone = e.target.value;
                      setSamplePickupContactPhone(newPhone);
                      if (bookshipmenterrors.PickupPhone) {
                        if (newPhone.trim() && validatePhoneNumber(newPhone)) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            PickupPhone: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (
                        samplePickupContactPhone &&
                        !validatePhoneNumber(samplePickupContactPhone) &&
                        samplePickupContactPhone.trim()
                      ) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          PickupPhone:
                            "Invalid phone number format (e.g., +1 415 555 1234)",
                        }));
                      } else {
                        if (
                          !samplePickupContactPhone ||
                          !samplePickupContactPhone.trim()
                        ) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            PickupPhone: "Phone number is required",
                          }));
                        }
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="samplePickupContactEmail"
                    size="small"
                    label={
                      labels?.["shipperContactEmail"] ||
                      `${t("order.shipperContactEmail")}`
                    }
                    fullWidth
                    required
                    value={samplePickupContactEmail}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.PickupEmail)}
                    helperText={bookshipmenterrors.PickupEmail}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setSamplePickupContactEmail(newName);
                      if (bookshipmenterrors.PickupEmail) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            PickupEmail: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (
                        samplePickupContactEmail &&
                        !validateEmail(samplePickupContactEmail) &&
                        samplePickupContactEmail.trim()
                      ) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          PickupEmail: "Invalid email format",
                        }));
                      } else {
                        if (
                          !samplePickupContactEmail ||
                          !samplePickupContactEmail.trim()
                        ) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            PickupEmail: "Email is required",
                          }));
                        } else {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            PickupEmail: "",
                          }));
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </Box>
          </Grid>

          {/* Third section (25% width) */}
          <Grid item xs={12} sm={3}>
            <Box>
              <div
                style={{
                  backgroundColor: "#EFEFEF",
                  borderRadius: "11px",
                }}
              >
                <div style={{ padding: "13px" }}>
                  <strong style={{ fontSize: "17px" }}>
                    {" "}
                    {labels.sampleDeliveryLocation ||
                      `${t("order.sampleDeliveryLocation")}`}
                  </strong>
                </div>

                <div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.SiteName")}</strong>:{" "}
                    {selectedSampleLocationDetail?.siteName
                      ? selectedSampleLocationDetail.siteName
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Address1")}</strong>:{" "}
                    {selectedSampleLocationDetail?.street1
                      ? selectedSampleLocationDetail.street1
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Address2")}</strong>:{" "}
                    {selectedSampleLocationDetail?.street2
                      ? selectedSampleLocationDetail.street2
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.City")}</strong>:
                    {selectedSampleLocationDetail?.city
                      ? selectedSampleLocationDetail.city
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.State")}</strong>:
                    {selectedSampleLocationDetail?.state
                      ? selectedSampleLocationDetail.state
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.ZipCode")}</strong>:{" "}
                    {selectedSampleLocationDetail?.zip
                      ? selectedSampleLocationDetail.zip
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Country")}</strong>:{" "}
                    {selectedSampleLocationDetail?.country
                      ? selectedSampleLocationDetail.country
                      : "-"}
                  </div>
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="sampleDeliveryContactName"
                    size="small"
                    label={
                      labels?.["deliveryContactName"] ||
                      `${t("order.deliveryContactName")}`
                    }
                    fullWidth
                    required
                    value={sampleDeliveryContactName}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.DeliveryName)}
                    helperText={bookshipmenterrors.DeliveryName}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setSampleDeliveryContactName(newName);
                      if (bookshipmenterrors.DeliveryName) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            DeliveryName: "",
                          }));
                        }
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="sampleDeliveryContactPhone"
                    size="small"
                    label={
                      labels?.["deliveryContactPhone"] ||
                      `${t("order.deliveryContactPhone")}`
                    }
                    fullWidth
                    required
                    value={sampleDeliveryContactPhone}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.DeliveryPhone)}
                    helperText={bookshipmenterrors.DeliveryPhone}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newEmail = e.target.value;
                      setSampleDeliveryContactPhone(newEmail);
                      if (bookshipmenterrors.DeliveryPhone) {
                        if (newEmail.trim() && validatePhoneNumber(newEmail)) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            DeliveryPhone: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (
                        sampleDeliveryContactPhone &&
                        !validatePhoneNumber(sampleDeliveryContactPhone) &&
                        sampleDeliveryContactPhone.trim()
                      ) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          DeliveryPhone:
                            "Invalid phone number format (e.g., +1 415 555 1234)",
                        }));
                      } else {
                        if (
                          !sampleDeliveryContactPhone ||
                          !sampleDeliveryContactPhone.trim()
                        ) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            DeliveryPhone: "Phone number is required",
                          }));
                        } else {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            DeliveryPhone: "",
                          }));
                        }
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="sampleDeliveryContactEmail"
                    size="small"
                    label={
                      labels?.["deliveryContactEmail"] ||
                      `${t("order.deliveryContactEmail")}`
                    }
                    fullWidth
                    required
                    value={sampleDeliveryContactEmail}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.DeliveryEmail)}
                    helperText={bookshipmenterrors.DeliveryEmail}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setSampleDeliveryContactEmail(newName);
                      if (bookshipmenterrors.DeliveryEmail) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            DeliveryEmail: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (
                        sampleDeliveryContactEmail &&
                        !validateEmail(sampleDeliveryContactEmail) &&
                        sampleDeliveryContactEmail.trim()
                      ) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          DeliveryEmail: "Invalid email format",
                        }));
                      } else {
                        if (
                          !sampleDeliveryContactEmail ||
                          !sampleDeliveryContactEmail.trim()
                        ) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            DeliveryEmail: "Email is required",
                          }));
                        } else {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            DeliveryEmail: "",
                          }));
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </Box>
          </Grid>
        </Grid>

        <Grid item xs={12}>
          <div style={{ marginTop: "16px", textAlign: "right" }}>
            <Button
              // variant="outlined"
              // size="large"
              className="cancelButton"
              style={{ marginRight: "8px" }}
            >
              {t("common.cancel")}
            </Button>

            {(journeySteps.find(
              (ele: any) => ele.step === "SampleShipmentBooking"
            )?.status == 10 ||
              journeySteps.find(
                (ele: any) => ele.step === "SampleShipmentBooking"
              )?.status == 20) && (
              <>
                <Button
                  // variant="contained"
                  // color="primary"
                  className="saveButton"
                  style={{ marginRight: "8px" }}
                  onClick={handleSubmit}
                >
                  {t("common.save")}
                </Button>
              </>
            )}
            {isSampleBookEnable ? (
              <Button
                variant="contained"
                sx={{
                  backgroundColor: "#003F6F",
                  "&:hover": { backgroundColor: "#002C4A" },
                }}
                onClick={handleBookSampleShipment}
              >
                {t("buttons.book")}
              </Button>
            ) : (
              ""
            )}
          </div>
        </Grid>
        {errorMessageOnSampleBook ? (
          <Grid item xs={12}>
            <Typography
              variant="h6"
              color="error"
              sx={{
                mb: 2,
                p: 4,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <Alert variant="outlined" severity="error">
                {errorMessageOnSampleBook}
              </Alert>
            </Typography>
          </Grid>
        ) : null}

        {(journeySteps.find((ele: any) => ele.step === "SampleShipmentBooking")
          ?.status == 30 ||
          journeySteps.find((ele: any) => ele.step === "SampleShipmentBooking")
            ?.status == 40) && (
          <Grid item xs={12} container justifyContent="flex-end" sx={{ mt: 2 }}>
            <Link
              onClick={handleOpenDialogForSampleShipmentBookingHistory}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                color: "#757575",
                textDecoration: "underline",
                cursor: "pointer",
                "&:hover": { opacity: 0.5 },
              }}
            >
              {t("common.lastUpdateAt")} {dateTimezoneFormat(lastUpdatedAt)}
            </Link>
          </Grid>
        )}
      </Box>
    </div>
  );
};

export default SampleShipmentBooking;
