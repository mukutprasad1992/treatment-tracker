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
import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import OrderInfoBox from "./OrderInfoBox";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { useTranslation } from "react-i18next";
import { dateTimezoneFormat } from "@/app/utils/utils";
import TreatmentChangeHistory from "../TreatmentChangeHistory";
import dayjs from "dayjs";
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
import { useRouter } from "next/navigation";
import AttributeForm from "../AttributeForm";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const DrugProductShipmentBooking = ({
  treatmentId,
  journeySteps,
  orderId,
  coiNumber,
  labels,
  manufcaturerSitesList,
  courierList,
  courierId,
  handleInputChange2,
  bookshipmenterrors,
  setbookshipmenterrors,
  selectedProductLocationSite,
  handleDrugPickupLocationChange,
  productSchedulePickupDate,
  setProductSchedulePickupDate,
  productScheduleDeliveryDate,
  setProductScheduleDeliveryDate,
  productPackageWeight,
  setProductPackageWeight,
  productPackageQuantity,
  setProductPackageQuantity,
  productShippinginstructions,
  setProductShippinginstructions,
  productContent,
  SampleType,
  productWaybill,
  productTrackingURL,
  selectedProductLocationDetail,
  productPickupContactName,
  setProductPickupContactName,
  productPickupContactPhone,
  setProductPickupContactPhone,
  validatePhoneNumber,
  productDeliveryContactPhone,
  productPickupContactEmail,
  setProductPickupContactEmail,
  validateEmail,
  pickUpSiteName,
  pickUpStreet1,
  pickUpStreet2,
  pickUpCity,
  pickUpState,
  pickUpZip,
  pickUpCountry,
  productDeliveryContactName,
  setProductDeliveryContactName,
  setProductDeliveryContactPhone,
  setProductDeliveryContactEmail,
  productDeliveryContactEmail,
  handleProductSubmit,
  isProductBookEnable,
  errorMessageOnProductBook,
  handleProductBookShipment,
  waybillUrl,
  lastUpdatedAt,
  setFormDataArray,
  therapyId,
  productShipmentID,
  entityProductShipment, bookshipmentProddetails, drugProductShipmentBookingSaved,
  allLabels,attributeFormRef
}: any) => {
  const enableBookButton = bookshipmentProddetails?.integrationId &&
    !bookshipmentProddetails?.waybill &&
    !bookshipmentProddetails?.trackingUrl;


  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [entityAttributeList, setEntityAttributeList] = useState([]);
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isButtonClicked, setIsButtonClicked] = useState(false);


  useEffect(() => {
    const getEntityAttributeList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}therapy/attributeExtension/${therapyId}/Shipment/${productShipmentID ? productShipmentID : ""
            }`;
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

  //Dialog for order history for drug product shipment booking
  const handleOpenDialogForDrugProductShipmentBookingHistory = () => {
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
    // setOpenDialogForDrugProductShipmentBookingHistory(true);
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
  function transformAuditRecordLabels(auditRecords: any, labels: any) {
    return auditRecords.map((record: any) => {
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
  }

  const fetchHistoryChangeList = async () => {
    try {
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Shipment&entitySubId=${productShipmentID}&changeOn=DrugProductShipmentBooking`,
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
        console.log(auditRecord);
        console.log(labels);
        
        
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
    }
  };

  useEffect(() => {
    if (productShipmentID && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [productShipmentID, treatmentId, journeySteps]);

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

              <Grid container spacing={2} style={{ marginTop: "0px" }}>
                <Grid item xs={6} style={{ paddingTop: "24px" }}>
                  <Autocomplete
                    id="courierId"
                    options={courierList}
                    getOptionLabel={(option) => option.courierId || ""}
                    fullWidth
                    autoHighlight
                    value={courierId}
                    onChange={handleInputChange2}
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
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 40
                    }
                  />
                </Grid>

                <Grid item xs={6} style={{ paddingTop: "24px" }}>
                  <Autocomplete
                    id="productPickupLocation"
                    options={manufcaturerSitesList}
                    getOptionLabel={(option: any) => option.siteName}
                    fullWidth
                    value={
                      selectedProductLocationSite?.productPickupLocation ||
                      selectedProductLocationSite
                    }
                    onChange={handleDrugPickupLocationChange}
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 40
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={`${t("order.productPickUpLocation")}*`}
                        error={Boolean(
                          bookshipmenterrors.productPickupLocation
                        )}
                        helperText={bookshipmenterrors.productPickupLocation}
                      />
                    )}
                    onBlur={() => {
                      if (!selectedProductLocationSite) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productPickupLocation:
                            "Product Pickup Location is required",
                        }));
                      } else {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productPickupLocation: "",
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
                        value={dayjs(productSchedulePickupDate)}
                        format={getDateFormat}
                        onChange={(newValue: any) =>
                          setProductSchedulePickupDate(newValue)
                        }
                        sx={{ width: "100%" }}
                        readOnly={
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductShipmentBooking"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductShipmentBooking"
                          )?.status === 40
                        }
                        slotProps={{
                          textField: {
                            error: Boolean(
                              bookshipmenterrors.productSchedulePickupDate
                            ),
                            helperText:
                              bookshipmenterrors.productSchedulePickupDate,
                            className:
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "DrugProductShipmentBooking"
                              )?.status == 30 ||
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "DrugProductShipmentBooking"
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
                        label={
                          `${labels.scheduleDeliveryDate ||
                          t("order.scheduleDeliveryDate")}*`
                        }
                        value={dayjs(productScheduleDeliveryDate)}
                        format={getDateFormat}
                        sx={{ width: "100%" }}
                        onChange={(newValue: any) =>
                          setProductScheduleDeliveryDate(newValue)
                        }
                        readOnly={
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductShipmentBooking"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductShipmentBooking"
                          )?.status === 40
                        }
                        slotProps={{
                          textField: {
                            error: Boolean(
                              bookshipmenterrors.productScheduleDeliveryDate
                            ),
                            helperText:
                              bookshipmenterrors.productScheduleDeliveryDate,
                            className:
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "DrugProductShipmentBooking"
                              )?.status == 30 ||
                              journeySteps.find(
                                (ele: any) =>
                                  ele.step === "DrugProductShipmentBooking"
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
                    required
                    value={productPackageWeight}
                    error={Boolean(bookshipmenterrors.productPackageWeight)}
                    helperText={bookshipmenterrors.productPackageWeight}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setProductPackageWeight(newName);
                      if (bookshipmenterrors.productPackageWeight) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productPackageWeight: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (!productPackageWeight.trim()) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productPackageWeight: "Package Weight is required",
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
                    required
                    value={productPackageQuantity}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    error={Boolean(bookshipmenterrors.productPackageQuantity)}
                    helperText={bookshipmenterrors.productPackageQuantity}
                    onChange={(e) => {
                      const newName = e.target.value;
                      setProductPackageQuantity(newName);
                      if (bookshipmenterrors.productPackageQuantity) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productPackageQuantity: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (!productPackageQuantity.trim()) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productPackageQuantity:
                            "Package quantity is required",
                        }));
                      }
                    }}
                  />
                </Grid>
                {allLabels.length > 0 &&
                  entityProductShipment?.map((field: any, index: number) => (
                    <Grid item xs={6} key={index}>
                      <AttributeForm
                        fields={[field]}
                        onFormDataChange={handleFormDataChange}
                        entityAttributeList={entityProductShipment}
                        labels={labels}
                        ref={attributeFormRef}
                        allLabels={allLabels}
                        fieldWillBeReadOnly={
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductShipmentBooking"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductShipmentBooking"
                          )?.status === 40
                        }
                      />
                    </Grid>
                  ))}
              </Grid>

              <Grid item xs={12} sx={{ marginTop: "8px" }}>
                <Autocomplete
                  freeSolo
                  options={[]}
                  value={productShippinginstructions}
                  onInputChange={(e, newValue) => {
                    setProductShippinginstructions(newValue);
                    if (bookshipmenterrors.productShippinginstructions) {
                      if (newValue.trim()) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productShippinginstructions: "",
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
                      error={Boolean(
                        bookshipmenterrors.productShippinginstructions
                      )}
                      helperText={
                        bookshipmenterrors.productShippinginstructions
                      }
                      onBlur={() => {
                        if (!productShippinginstructions.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productShippinginstructions:
                              "Shipping instructions is required",
                          }));
                        }
                      }}
                      multiline
                      minRows={3} // Minimum rows for the textarea effect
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
                  : {productContent}
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["sampleType"] || `${t("order.productType")}`}
                  </strong>
                  : {SampleType}
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["waybill(infoOnly)"] ||
                      `${t("order.waybill(infoOnly)")}`}
                  </strong>
                  : {productWaybill}
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["trackingUrl(infoOnly)"] ||
                      `${t("order.trackingUrl(infoOnly)")}`}
                  </strong>
                  {": "}
                  <a
                    href={productTrackingURL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {productTrackingURL}
                  </a>
                </div>
                <div style={{ padding: "10px" }}>
                  <strong>
                    {labels?.["waybillUrl(infoOnly)"] ||
                      `${t("order.waybillUrl(infoOnly)")}`}
                  </strong>
                  :{" "}
                  <a
                    href={waybillUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {waybillUrl}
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
                    {" "}
                    {labels.productPickUpLocation ||
                      `${t("order.productPickUpLocation")}`}
                  </strong>
                </div>
                <div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.SiteName")}</strong>:{" "}
                    {selectedProductLocationDetail?.siteName
                      ? selectedProductLocationDetail.siteName
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Address1")}</strong>:{" "}
                    {selectedProductLocationDetail?.street1
                      ? selectedProductLocationDetail.street1
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Address2")}</strong>:{" "}
                    {selectedProductLocationDetail?.street2
                      ? selectedProductLocationDetail.street2
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.City")}</strong>:
                    {selectedProductLocationDetail?.city
                      ? selectedProductLocationDetail.city
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.State")}</strong>:
                    {selectedProductLocationDetail?.state
                      ? selectedProductLocationDetail.state
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.ZipCode")}</strong>:{" "}
                    {selectedProductLocationDetail?.zip
                      ? selectedProductLocationDetail.zip
                      : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>{t("Treatment.Country")}</strong>:{" "}
                    {selectedProductLocationDetail?.country
                      ? selectedProductLocationDetail.country
                      : "-"}
                  </div>
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="productPickupContactName"
                    size="small"
                    label={
                      labels?.["shipperContactName"] ||
                      `${t("order.shipperContactName")}`
                    }
                    fullWidth
                    required
                    value={productPickupContactName}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.productPickupName)}
                    helperText={bookshipmenterrors.productPickupName}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setProductPickupContactName(newName);
                      if (bookshipmenterrors.productPickupName) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productPickupName: "",
                          }));
                        }
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="productPickupContactPhone"
                    size="small"
                    label={
                      labels?.["shipperContactPhone"] ||
                      `${t("order.shipperContactPhone")}`
                    }
                    fullWidth
                    required
                    value={productPickupContactPhone}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.productPickupPhone)}
                    helperText={bookshipmenterrors.productPickupPhone}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newPhone = e.target.value;
                      setProductPickupContactPhone(newPhone);
                      if (bookshipmenterrors.productPickupPhone) {
                        if (newPhone.trim() && validatePhoneNumber(newPhone)) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productPickupPhone: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (
                        productDeliveryContactPhone &&
                        !validatePhoneNumber(productDeliveryContactPhone) &&
                        productDeliveryContactPhone.trim()
                      ) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productPickupPhone:
                            "Invalid phone number format (e.g., +1 415 555 1234)",
                        }));
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="productPickupContactEmail"
                    size="small"
                    label={
                      labels?.["shipperContactEmail"] ||
                      `${t("order.shipperContactEmail")}`
                    }
                    fullWidth
                    required
                    value={productPickupContactEmail}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.productPickupEmail)}
                    helperText={bookshipmenterrors.productPickupEmail}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setProductPickupContactEmail(newName);
                      if (bookshipmenterrors.productPickupEmail) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productPickupEmail: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (
                        productPickupContactEmail &&
                        !validateEmail(productPickupContactEmail) &&
                        productPickupContactEmail.trim()
                      ) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productPickupEmail: "Invalid email format",
                        }));
                      } else {
                        if (
                          !productPickupContactEmail ||
                          !productPickupContactEmail.trim()
                        ) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productPickupEmail: "Email is required",
                          }));
                        } else {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productPickupEmail: "",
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
                    {labels.productDeliveryLocation ||
                      `${t("order.productDeliveryLocation")}`}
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
                    id="productDeliveryContactName"
                    size="small"
                    label={
                      labels?.["deliveryContactName"] ||
                      `${t("order.deliveryContactName")}`
                    }
                    fullWidth
                    required
                    value={productDeliveryContactName}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.productDeliveryName)}
                    helperText={bookshipmenterrors.productDeliveryName}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setProductDeliveryContactName(newName);
                      if (bookshipmenterrors.productDeliveryName) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productDeliveryName: "",
                          }));
                        }
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="productDeliveryContactPhone"
                    size="small"
                    label={
                      labels?.["deliveryContactPhone"] ||
                      `${t("order.deliveryContactPhone")}`
                    }
                    fullWidth
                    required
                    value={productDeliveryContactPhone}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.productDeliveryPhone)}
                    helperText={bookshipmenterrors.productDeliveryPhone}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newPhone = e.target.value;
                      setProductDeliveryContactPhone(newPhone);
                      if (bookshipmenterrors.productDeliveryPhone) {
                        if (newPhone.trim() && validatePhoneNumber(newPhone)) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productDeliveryPhone: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (
                        productPickupContactPhone &&
                        !validatePhoneNumber(productPickupContactPhone) &&
                        productPickupContactPhone.trim()
                      ) {
                        setbookshipmenterrors((prevErrors: any) => ({
                          ...prevErrors,
                          productDeliveryPhone:
                            "Invalid phone number format (e.g., +1 415 555 1234)",
                        }));
                      }
                    }}
                  />
                </div>
                <div style={{ padding: "5px 12px" }}>
                  <TextField
                    margin="dense"
                    id="productDeliveryContactEmail"
                    size="small"
                    label={
                      labels?.["deliveryContactEmail"] ||
                      `${t("order.deliveryContactEmail")}`
                    }
                    fullWidth
                    required
                    value={productDeliveryContactEmail}
                    sx={{ background: "white" }}
                    error={Boolean(bookshipmenterrors.productDeliveryEmail)}
                    helperText={bookshipmenterrors.productDeliveryEmail}
                    InputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) =>
                            ele.step === "DrugProductShipmentBooking"
                        )?.status === 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductShipmentBooking"
                      )?.status === 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) => {
                      const newName = e.target.value;
                      setProductDeliveryContactEmail(newName);
                      if (bookshipmenterrors.productDeliveryEmail) {
                        if (newName.trim()) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productDeliveryEmail: "",
                          }));
                        }
                      }
                    }}
                    onBlur={() => {
                      if (productDeliveryContactEmail.trim()) {
                        if (!validateEmail(productDeliveryContactEmail)) {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productDeliveryEmail: "Invalid email format",
                          }));
                        } else {
                          setbookshipmenterrors((prevErrors: any) => ({
                            ...prevErrors,
                            productDeliveryEmail: "",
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
              className="cancelButton"
              // variant="outlined"
              // size="large"
              style={{ marginRight: "8px" }}
            >
              {t("common.cancel")}
            </Button>
            {(journeySteps.find(
              (ele: any) => ele.step === "DrugProductShipmentBooking"
            )?.status === 10 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductShipmentBooking"
              )?.status === 20) &&
              !drugProductShipmentBookingSaved && (
                <>
                  <Button
                    className="saveButton"
                    // variant="contained"
                    // color="primary"
                    style={{ marginRight: "8px" }}
                    onClick={handleProductSubmit}
                  >
                    {t("common.save")}
                  </Button>
                </>
              )}
            {(enableBookButton || drugProductShipmentBookingSaved) && (
              <Button
                variant="contained"
                sx={{
                  backgroundColor: "#003F6F",
                  "&:hover": { backgroundColor: "#002C4A" },
                }}
                onClick={handleProductBookShipment}
              >
                {t("buttons.book")}
              </Button>
            )}
          </div>
        </Grid>
        {(journeySteps.find(
          (ele: any) => ele.step === "DrugProductShipmentBooking"
        )?.status == 30 ||
          journeySteps.find(
            (ele: any) => ele.step === "DrugProductShipmentBooking"
          )?.status == 40) && (
          <Grid item xs={12} container justifyContent="flex-end" sx={{ mt: 2 }}>
            <Link
              onClick={handleOpenDialogForDrugProductShipmentBookingHistory}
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
        {errorMessageOnProductBook ? (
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
                {errorMessageOnProductBook}
              </Alert>
            </Typography>
          </Grid>
        ) : null}
      </Box>
    </div>
  );
};

export default DrugProductShipmentBooking;
