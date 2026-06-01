"use client";
import {
  Autocomplete,
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  Alert,
  Link,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { useTranslation } from "react-i18next";
import AttributeForm from "../AttributeForm";
import { useRouter } from "next/navigation";
import TreatmentChangeHistory from "../TreatmentChangeHistory";
import CloseIcon from "@mui/icons-material/Close";
import { ArrowBack, ArrowLeft } from "@mui/icons-material";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const fields = [
  {
    name: "BloodGroup",
    dataType: "String",
    defaultValue: "A+",
    constraints: [
      { key: "blood", value: "Blood" },
      { key: "Tissue", value: "Tissue" },
      { key: "site", value: "America" },
    ],
    defaultLabel: "Blood Group",
  },
  {
    name: "orderName",
    dataType: "String",
    defaultValue: "A+",
    constraints: [],
    defaultLabel: "Order Name",
  },
  {
    name: "Age",
    dataType: "Number",
    defaultValue: 50,
    constraints: "",
    defaultLabel: "Age",
  },
  {
    name: "AppointmentDate",
    dataType: "DateTime",
    defaultValue: "2024-10-04T10:30:00Z",
    constraints: "",
    defaultLabel: "Appointment Date",
  },
  {
    name: "IsActive",
    dataType: "Boolean",
    defaultValue: true,
    constraints: "",
    defaultLabel: "Is Active",
  },
  {
    name: "PhoneNumber",
    dataType: "Number",
    defaultValue: "123-456-7890",
    constraints: [],
    defaultLabel: "Phone Number",
  },
  {
    name: "Country",
    dataType: "String",
    defaultValue: "USA",
    constraints: [
      { key: "USA", value: "USA" },
      { key: "UK", value: "UK" },
      { key: "Canada", value: "Canada" },
    ],

    defaultLabel: "Country",
  },
  {
    name: "Email",
    dataType: "String",
    defaultValue: "example@test.com",
    constraints: [],
    defaultLabel: "Email Address",
  },
  {
    name: "Height",
    dataType: "Number",
    defaultValue: 180,
    constraints: [],
    defaultLabel: "Height (cm)",
  },
  {
    name: "Weight",
    dataType: "Number",
    defaultValue: 75,
    constraints: [],
    defaultLabel: "Weight (kg)",
  },
  {
    name: "SubscriptionExpiryDate",
    dataType: "DateTime",
    defaultValue: "2024-10-04T10:30:00Z",
    constraints: [],
    defaultLabel: "Subscription Expiry Date",
  },
  {
    name: "MembershipType",
    dataType: "String",
    defaultValue: "Premium",
    constraints: [
      { key: "Free", value: "Free" },
      { key: "Basic", value: "Basic" },
      { key: "Premium", value: "Premium" },
      { key: "VIP", value: "VIP" },
    ],
    defaultLabel: "Membership Type",
  },
  {
    name: "TermsAccepted",
    dataType: "Boolean",
    defaultValue: false,
    constraints: [],
    defaultLabel: "Terms Accepted",
  },

  {
    name: "LastLogin",
    dataType: "DateTime",
    defaultValue: "2024-10-04T10:30:00Z",
    constraints: "",
    defaultLabel: "Last Login Time",
  },
  {
    name: "OrderAmount",
    dataType: "Number",
    defaultValue: 100.5,
    constraints: [],
    defaultLabel: "Order Amount",
  },
];

const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

const DrugProductOrder = ({
  orderId,
  journeySteps,
  orderDrugErrorMessage,
  orderData,
  labels,
  handleOrderChange,
  order,
  handleDuplicateId,
  validationErrors,
  renderEndAdornment,
  isSampleCollectionEnabled,
  sampleTypeOptions,
  handleOrderBlur,
  sitelist,
  productName,
  cdmoOrgList,
  orderList,
  saveOrderSubmit,
  updateOrder,
  setActiveStep,
  reviewOrderDrug,
  lastUpdatedAt,
  dateTimezoneFormat,
  therapyId,
  setFormDataArray,
  treatmentId,
  entityTypeOrder,
  allLabels,attributeFormRef
}: any) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [entityAttributeList, setEntityAttributeList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);

  //Dialog for order history for drug product order
  const handleOpenDialogForDrugProductOrderHistory = () => {
    if (typeof window !== "undefined") {
       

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
    // setOpenDialogForDrugProductOrderHistory(true);
  };
  

  const fetchHistoryChangeList = async () => {
    try {
      const token = localStorage.getItem("token");

      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Order&entitySubId=${orderId}&changeOn=DrugProductOrder`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );
      if (responseTreatment.ok) {
        const getAuditChangeAtList = await responseTreatment.json();
        let auditRecord = getAuditChangeAtList?.auditRecord;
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
    if (orderId && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [orderId, treatmentId, journeySteps]);

  useEffect(() => {
    const getEntityAttributeList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}therapy/attributeExtension/${therapyId}/Order`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();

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
        <Grid
          container
          spacing={2}
          style={{ marginTop: "7px" }}
          className="actionContainer"
        >
          {/* <Grid item xs={12}>
                      <Box display="flex" justifyContent="flex-end">
                        <Typography
                          // onClick={handleHistoryClick('paper')}
                          variant="body1"
                          sx={{
                            color: "blue",
                            textDecoration: "underline",
                            textDecorationColor: "blue",
                            cursor: "pointer",
                          }}
                        >
                          Order History
                        </Typography>
                      </Box>
                    </Grid> */}
          {orderDrugErrorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"} display="inline-block">
                <Alert severity="error">{orderDrugErrorMessage}</Alert>
              </Box>
            </Grid>
          )}

          <Grid item xs={4}>
            <TextField
              margin="dense"
              id="orderId"
              size="small"
              label={`${labels.orderId || t("order.orderId")}`}
              fullWidth
              value={orderData.orderId || ""}
              onChange={(e) => handleOrderChange("orderId", e.target.value)}
              className={
                orderData?.orderId !== "" && order.length > 0 ? "readonly" : ""
              }
              inputProps={{
                readOnly: orderData?.orderId !== "" && order.length > 0,
              }}
              onBlur={handleDuplicateId}
              error={!!validationErrors.orderId}
              helperText={validationErrors.orderId}
              InputProps={{
                endAdornment: renderEndAdornment(),
              }}
            />
            {!orderData?.orderId && (
              <Typography sx={{ color: "green", fontSize: "small" }}>
                {t("common.info.autoID_generation_explanation")}
              </Typography>
            )}
          </Grid>

          <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={`${labels.orderDate || t("order.orderDate")} *`}
                  format={getDateFormat}
                  value={orderData.orderDate}
                  readOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 40
                  }
                  onChange={(newValue) =>
                    handleOrderChange("orderDate", newValue)
                  }
                  sx={{ width: "100%" }}
                  slotProps={{
                    textField: {
                      error: !!validationErrors.orderDate,
                      helperText: validationErrors.orderDate,
                      className:
                        journeySteps.find(
                          (ele: any) => ele.step === "DrugProductOrder"
                        )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) => ele.step === "DrugProductOrder"
                          )?.status == 40
                          ? "readonly"
                          : "",
                    },
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>
          <Grid item xs={4}>
            <TextField
              margin="dense"
              id="orderStatus"
              size="small"
              label={`${labels.orderStatus || t("order.orderStatus")} *`}
              fullWidth
              value={orderData.orderStatus}
              className={"readonly"}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          {isSampleCollectionEnabled ? (
            <>
              <Grid item xs={4} style={{ paddingTop: "24px" }}>
                <Autocomplete
                  id="sampleType"
                  options={sampleTypeOptions}
                  getOptionLabel={(option) => option}
                  fullWidth
                  autoHighlight
                  value={
                    sampleTypeOptions.length === 1
                      ? sampleTypeOptions[0]
                      : orderData.sampleType || null
                  }
                  onChange={(e, newValue) =>
                    handleOrderChange("sampleType", newValue)
                  }
                  readOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 40 ||
                    sampleTypeOptions.length === 1
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={`${labels.sampleType || t("order.sampleType")} *`}
                      error={!!validationErrors.sampleType}
                      helperText={validationErrors.sampleType}
                    />
                  )}
                  onBlur={() => handleOrderBlur("orderStatus")}
                />
              </Grid>
              <Grid item xs={4} style={{ paddingTop: "24px" }}>
                <Autocomplete
                  id="collectionLocation"
                  options={sitelist}
                  getOptionLabel={(option: any) => option.siteName}
                  fullWidth
                  value={orderData.collectionLocation}
                  onChange={(e, newValue) =>
                    handleOrderChange("collectionLocation", newValue)
                  }
                  readOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 40
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={`${labels.collectionLocation ||
                        t("order.collectionLocation")
                        } *`}
                      error={!!validationErrors.collectionLocation}
                      helperText={validationErrors.collectionLocation}
                    />
                  )}
                  onBlur={() => handleOrderBlur("collectionLocation")}
                />
              </Grid>
              <Grid item xs={4}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DatePicker"]}>
                    <DatePicker
                      label={`${labels.scheduleCollectionDate ||
                        t("order.scheduleCollectionDate")
                        } *`}
                      format={getDateFormat}
                      value={orderData.scheduleCollectionDate}
                      onChange={(newValue) =>
                        handleOrderChange("scheduleCollectionDate", newValue)
                      }
                      sx={{ width: "100%" }}
                      readOnly={
                        journeySteps.find(
                          (ele: any) => ele.step === "DrugProductOrder"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "DrugProductOrder"
                        )?.status == 40
                      }
                      slotProps={{
                        textField: {
                          error: !!validationErrors.scheduleCollectionDate,
                          helperText: validationErrors.scheduleCollectionDate,
                          className:
                            journeySteps.find(
                              (ele: any) => ele.step === "DrugProductOrder"
                            )?.status == 30 ||
                              journeySteps.find(
                                (ele: any) => ele.step === "DrugProductOrder"
                              )?.status == 40
                              ? "readonly"
                              : "",
                        },
                      }}
                    />
                  </DemoContainer>
                </LocalizationProvider>
              </Grid>{" "}
            </>
          ) : null}

          <Grid item xs={4}>
            <TextField
              margin="dense"
              id="productName"
              size="small"
              label={`${labels.productName || t("order.productName")} *`}
              fullWidth
              value={productName}
              className={"readonly"}
              inputProps={{
                readOnly: true,
              }}
            />
          </Grid>
          <Grid item xs={4} style={{ paddingTop: "24px" }}>
            <Autocomplete
              id="deliveryLocation"
              options={sitelist}
              getOptionLabel={(option) => option.siteName}
              fullWidth
              value={orderData.deliveryLocation}
              onChange={(e, newValue) =>
                handleOrderChange("deliveryLocation", newValue)
              }
              readOnly={
                journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                  ?.status == 30 ||
                journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                  ?.status == 40
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={`${labels.drugDeliveryLocation ||
                    t("order.drugDeliveryLocation")
                    } *`}
                  error={!!validationErrors.deliveryLocation}
                  helperText={validationErrors.deliveryLocation}
                />
              )}
              onBlur={() => handleOrderBlur("deliveryLocation")}
            />
          </Grid>
          <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={`${labels.estimatedDrugDeliveryDate ||
                    t("order.estimatedDrugDeliveryDate")
                    }`}
                  format={getDateFormat}
                  value={orderData.estimatedDrugDeliveryDate}
                  onChange={(newValue) =>
                    handleOrderChange("estimatedDrugDeliveryDate", newValue)
                  }
                  sx={{ width: "100%" }}
                  readOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 40
                  }
                  slotProps={{
                    textField: {
                      error: !!validationErrors.estimatedDrugDeliveryDate,
                      helperText: validationErrors.estimatedDrugDeliveryDate,
                      className:
                        journeySteps.find(
                          (ele: any) => ele.step === "DrugProductOrder"
                        )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) => ele.step === "DrugProductOrder"
                          )?.status == 40
                          ? "readonly"
                          : "",
                    },
                  }}
                //                            readOnly={true}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>
          <Grid item xs={4} style={{ paddingTop: "23px" }}>
            <Autocomplete
              id="manufacturer"
              options={cdmoOrgList}
              getOptionLabel={(option: any) => option.organizationId}
              fullWidth
              value={
                cdmoOrgList.length === 1
                  ? cdmoOrgList[0]
                  : orderData.manufacturer
              }
              onChange={(e, newValue) =>
                handleOrderChange("manufacturer", newValue)
              }
              readOnly={
                journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                  ?.status == 30 ||
                journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                  ?.status == 40 ||
                cdmoOrgList.length === 1
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={`${labels.manufacturer || t("order.manufacturer")} *`}
                  error={!!validationErrors.manufacturer}
                  helperText={validationErrors.manufacturer}
                />
              )}
              onBlur={() => handleOrderBlur("collectionLocation")}
            />
          </Grid>

          <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={`${labels.targetInfusionDate || t("order.targetInfusionDate")
                    }`}
                  format={getDateFormat}
                  value={orderData.targetInfusionDate}
                  onChange={(newValue) =>
                    handleOrderChange("targetInfusionDate", newValue)
                  }
                  sx={{ width: "100%" }}
                    slotProps={{
                      textField: {
                        error: !!validationErrors.targetInfusionDate,
                        helperText: validationErrors.targetInfusionDate,
                        className:
                          journeySteps.find(
                            (ele: any) => ele.step === "DrugProductOrder"
                          )?.status == 30 ||
                            journeySteps.find(
                              (ele: any) => ele.step === "DrugProductOrder"
                            )?.status == 40
                            ? "readonly"
                            : "",
                      },
                    }}
                  readOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 40
                  }
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>
          {allLabels.length > 0 &&
            entityTypeOrder?.map((field: any, index: number) => (
              <Grid item xs={4} key={index}>
                <AttributeForm
                  fields={[field]}
                  onFormDataChange={handleFormDataChange}
                  entityId={treatmentId}
                  entityAttributeList={entityTypeOrder}
                  labels={labels}
                  fieldWillBeReadOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrder"
                    )?.status == 40
                  }
                  allLabels={allLabels}
                  ref={attributeFormRef}
                />
              </Grid>
            ))}
          <Grid item xs={12}>
            <div style={{ marginTop: "16px", textAlign: "right" }}>
              <Button
                // variant="outlined"
                // size="large"
                className="backButton"
                style={{ marginRight: "8px" }}
                startIcon={<ArrowLeft />
                }
                onClick={() => setActiveStep("onboardPatient")}
              >
                {t("buttons.back")}
              </Button>

              {(journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                ?.status == 10 ||
                journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                  ?.status == 20) && (
                  <>
                    {(orderList?.orderId === null || order.length === 0) && (
                      <Button
                        variant="contained"
                        color="primary"
                        style={{ marginRight: "8px" }}
                        onClick={saveOrderSubmit}
                      >
                        {t("common.save")}
                      </Button>
                    )}
                    {orderList?.orderId !== null &&
                      order.length !== 0 &&
                      orderList?.orderStatus === "draft" && (
                        <>
                        <Button
                          variant="contained"
                          color="primary"
                          style={{ marginRight: "8px" }}
                          onClick={updateOrder}
                        >
                          {t("common.update")}
                        </Button>
                      <Button
                      // variant="contained"
                      // sx={{
                      //   backgroundColor: "#003F6F",
                      //   "&:hover": { backgroundColor: "#002C4A" },
                      // }}
                      className="continueButton"
                      onClick={reviewOrderDrug}
                      >
                        {t("buttons.continueToReview")}
                      </Button>
                    </>
                    )}
                  </>
                )}
            </div>
          </Grid>
          {(journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
            ?.status == 20 ||
            journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
              ?.status == 30 ||
            journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
              ?.status == 40) && (
              <Grid item xs={12} container justifyContent="flex-end">
                <Link
                  onClick={handleOpenDialogForDrugProductOrderHistory}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    color: "#757575",
                    textDecoration: "underline",
                    cursor: "pointer",
                    '&:hover': { opacity: 0.5},
                  }}
                >
                  {t("common.lastUpdateAt")} {dateTimezoneFormat(lastUpdatedAt)}
                </Link>
              </Grid>
            )}
        </Grid>
      </Box>
    </div>
  );
};

export default DrugProductOrder;
