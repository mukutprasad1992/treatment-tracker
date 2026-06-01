"use client";
import { Box, Button, Grid, Link, TextField, Typography } from "@mui/material";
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
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
import { useRouter } from "next/navigation";
import AttributeForm from "../AttributeForm";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const Manufacturing = ({
  treatmentId,
  journeySteps,
  orderId,
  coiNumber,
  labels,
  manufactureStartDate,
  handleManufactureDateChange,
  manufactureEndDate,
  productOrderId,
  handleManufactureEndDateChange,
  manufactureDrugDateErrors,
  productReadyDate,
  handleReadyDateChange,
  productExpiryDate,
  handleExpiryDateChange,
  productBatchId,
  setProductBatchId,
  validationErrors,
  saveManufactureDrug,
  lastUpdatedAt,
  setFormDataArray,
  therapyId,
  entityTypeProduct,
  allLabels,attributeFormRef
}: any) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [entityAttributeList, setEntityAttributeList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);
  const [historyDetails, setHistoryDetails] = useState<any>(null);

  useEffect(() => {
    const getEntityAttributeList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}therapy/attributeExtension/${therapyId}/Product`;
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

  //Dialog for order history for manufacturing
  const handleOpenDialogForManufacturingHistory = () => {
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
    // setOpenDialogForManufacturingHistory(true);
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

  const fetchHistoryChangeList = async () => {
    try {
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Product&entitySubId=${productOrderId}&changeOn=DrugProductManufacturing`,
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
    }
  };

  useEffect(() => {
    if (productOrderId && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [productOrderId, treatmentId, journeySteps]);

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
        <div style={{ margin: "0px -15px" }}>
          <OrderInfoBox
            orderId={orderId}
            coiNumber={coiNumber}
            labels={labels}
            t={t}
            viewWidth="50%"
          />
        </div>
        {/* <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      {t("order.orderInfo")}
                    </Typography>
                  </Grid> */}

        <Grid container spacing={2} style={{ marginTop: "0px" }}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={["DatePicker"]}>
                  <DatePicker
                    label={`${
                      labels.manufactureStartDate ||
                      t("order.manufactureStartDate")
                    }`}
                    value={manufactureStartDate}
                    onChange={handleManufactureDateChange}
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 40
                    }
                    slotProps={{
                      textField: {
                        className:
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 40
                            ? "readonly"
                            : "",
                      },
                    }}
                    format={getDateFormat}
                    sx={{ width: "100%" }}
                  />
                </DemoContainer>
              </LocalizationProvider>
            </Grid>
            <Grid item xs={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={["DatePicker"]}>
                  <DatePicker
                    label={`${
                      labels.manufactureEndDate || t("order.manufactureEndDate")
                    }`}
                    value={manufactureEndDate}
                    onChange={handleManufactureEndDateChange}
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 40
                    }
                    slotProps={{
                      textField: {
                        className:
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 40
                            ? "readonly"
                            : "",
                      },
                    }}
                    format={getDateFormat}
                    sx={{ width: "100%" }}
                  />
                </DemoContainer>
              </LocalizationProvider>
              {manufactureDrugDateErrors.endDateError && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  {manufactureDrugDateErrors.endDateError}
                </Typography>
              )}
            </Grid>
            <Grid item xs={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={["DatePicker"]}>
                  <DatePicker
                    label={`${
                      labels.productReadyDate || t("order.productReadyDate")
                    }`}
                    value={productReadyDate}
                    onChange={handleReadyDateChange}
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 40
                    }
                    slotProps={{
                      textField: {
                        className:
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 40
                            ? "readonly"
                            : "",
                      },
                    }}
                    format={getDateFormat}
                    sx={{ width: "100%" }}
                  />
                </DemoContainer>
              </LocalizationProvider>
              {manufactureDrugDateErrors.readyDateError && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  {manufactureDrugDateErrors.readyDateError}
                </Typography>
              )}
            </Grid>
            <Grid item xs={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={["DatePicker"]}>
                  <DatePicker
                    label={`${
                      labels.productExpiryDate || t("order.productExpiryDate")
                    }`}
                    value={productExpiryDate}
                    onChange={handleExpiryDateChange}
                    readOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 40
                    }
                    slotProps={{
                      textField: {
                        className:
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) =>
                              ele.step === "DrugProductManufacturing"
                          )?.status == 40
                            ? "readonly"
                            : "",
                      },
                    }}
                    format={getDateFormat}
                    sx={{ width: "100%" }}
                  />
                </DemoContainer>
              </LocalizationProvider>
              {manufactureDrugDateErrors.expiryDateError && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  {manufactureDrugDateErrors.expiryDateError}
                </Typography>
              )}
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="productBatchId"
                size="small"
                label={`${labels.productBatchId || t("order.productBatchId")}`}
                fullWidth
                value={productBatchId}
                onChange={(e) => setProductBatchId(e.target.value)}
                className={
                  journeySteps.find(
                    (ele: any) => ele.step === "DrugProductManufacturing"
                  )?.status == 30 ||
                  journeySteps.find(
                    (ele: any) => ele.step === "DrugProductManufacturing"
                  )?.status == 40
                    ? "readonly"
                    : ""
                }
                inputProps={{
                  readOnly:
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductManufacturing"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductManufacturing"
                    )?.status == 40,
                }}
                error={!!validationErrors.productBatchId}
                helperText={validationErrors.productBatchId}
              />
            </Grid>
            {allLabels.length > 0 &&
              entityTypeProduct?.map((field: any, index: number) => (
                <Grid item xs={4} key={index} sx={{ marginTop: "8px" }}>
                  <AttributeForm
                    fields={[field]}
                    onFormDataChange={handleFormDataChange}
                    entityAttributeList={entityTypeProduct}
                    labels={labels}
                    ref={attributeFormRef}
                    allLabels={allLabels}
                    fieldWillBeReadOnly={
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 30 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "DrugProductManufacturing"
                      )?.status == 40
                    }
                  />
                </Grid>
              ))}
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
                (ele: any) => ele.step === "DrugProductManufacturing"
              )?.status == 10 ||
                journeySteps.find(
                  (ele: any) => ele.step === "DrugProductManufacturing"
                )?.status == 20) && (
                <>
                  <Button
                    // variant="contained"
                    // color="primary"
                    className="saveButton"
                    style={{ marginRight: "8px" }}
                    onClick={saveManufactureDrug}
                  >
                    {t("common.save")}
                  </Button>
                </>
              )}
            </div>
          </Grid>
          {(journeySteps.find(
            (ele: any) => ele.step === "DrugProductManufacturing"
          )?.status == 30 ||
            journeySteps.find(
              (ele: any) => ele.step === "DrugProductManufacturing"
            )?.status == 40) && (
            <Grid
              item
              xs={12}
              container
              justifyContent="flex-end"
              sx={{ mt: 2 }}
            >
              <Link
                onClick={handleOpenDialogForManufacturingHistory}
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

export default Manufacturing;
