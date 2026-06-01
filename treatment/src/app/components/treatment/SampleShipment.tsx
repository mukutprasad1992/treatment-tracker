"use client";
import { Box, Button, Grid, Link, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import OrderInfoBox from "./OrderInfoBox";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { useTranslation } from "react-i18next";
import { dateTimezoneFormat } from "@/app/utils/utils";
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
import dayjs from "dayjs";
import TreatmentChangeHistory from "../TreatmentChangeHistory";
import { useRouter } from "next/navigation";
import AttributeForm from "../AttributeForm";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const SampleShipment = ({
  treatmentId,
  journeySteps,
  orderId,
  coiNumber,
  labels,
  shipSampleError,
  sampleId,
  handlePickupDateChange,
  sampleActualPickUpDate,
  handleDeliveryDateChange,
  sampleActualDeliveryDate,
  SchedulePickupDate,
  ScheduleDeliveryDate,
  saveSampleShipment,
  lastUpdatedAt,
  setFormDataArray,
  therapyId,
  sampleShipmentId,
  entitySampleShipment,
  allLabels,attributeFormRef
}: any) => {
  const { t, i18n } = useTranslation();

  const [
    openDialogForSampleShipmentHistory,
    setOpenDialogForSampleShipmentHistory,
  ] = useState(false);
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
  const handleOpenDialogForSampleShipmentHistory = () => {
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
    // setOpenDialogForSampleShipmentHistory(true);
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
  // const fetchChangeAtOnFilter = async () => {
  //   try {
  //     const token = localStorage.getItem("token");
  //     const responseTreatment = await fetch(
  //       `${baseUrl}audit/fetchChangeAtOnFilter/Treatment/${treatmentId}?entitySubType=Shipment&entitySubId=${sampleShipmentId}&changeOn=SampleShipment`,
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
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Shipment&entitySubId=${sampleShipmentId}&changeOn=SampleShipment`,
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
    if (sampleShipmentId && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [sampleShipmentId, treatmentId, journeySteps]);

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
        <OrderInfoBox
          orderId={orderId}
          coiNumber={coiNumber}
          labels={labels}
          t={t}
          viewWidth="50%"
        />
        {/* <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      {t("order.orderInfo")}
                    </Typography>
                  </Grid> */}

        <Grid container spacing={2} style={{ marginTop: "0px" }}>
          <Grid item xs={12}>
            {shipSampleError && (
              <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                {shipSampleError}
              </Typography>
            )}
          </Grid>
          <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={`${
                    labels.actualPickUpDate || t("order.actualPickUpDate")
                  }`}
                  onChange={handlePickupDateChange}
                  format={getDateFormat}
                  readOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleShipment"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleShipment"
                    )?.status == 40
                  }
                  slotProps={{
                    textField: {
                      className:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipment"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipment"
                        )?.status == 40
                          ? "readonly"
                          : "",
                    },
                  }}
                  value={sampleActualPickUpDate}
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
                    labels.actualDeliveryDate || t("order.actualDeliveryDate")
                  }`}
                  onChange={handleDeliveryDateChange}
                  format={getDateFormat}
                  readOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleShipment"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleShipment"
                    )?.status == 40
                  }
                  value={sampleActualDeliveryDate}
                  sx={{ width: "100%" }}
                  slotProps={{
                    textField: {
                      className:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipment"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleShipment"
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
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={`${
                    labels.schedulePickUpDate || t("order.schedulePickUpDate")
                  }`}
                  value={SchedulePickupDate ? dayjs(SchedulePickupDate) : null}
                  format={getDateFormat}
                  readOnly={true}
                  sx={{ width: "100%" }}
                  slotProps={{
                    textField: {
                      className: "readonly",
                    },
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>

          <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={`${
                    labels.scheduleDeliveryDate ||
                    t("order.scheduleDeliveryDate")
                  }`}
                  value={
                    ScheduleDeliveryDate ? dayjs(ScheduleDeliveryDate) : null
                  }
                  format={getDateFormat}
                  readOnly={true}
                  sx={{ width: "100%" }}
                  slotProps={{
                    textField: {
                      className: "readonly",
                    },
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>

          {allLabels.length > 0 &&
            entitySampleShipment?.map((field: any, index: number) => (
              <Grid item xs={4} key={index} sx={{ marginTop: "8px" }}>
                <AttributeForm
                  fields={[field]}
                  allLabels={allLabels}
                  ref={attributeFormRef}
                  onFormDataChange={handleFormDataChange}
                  entityAttributeList={entitySampleShipment}
                  labels={labels}
                  fieldWillBeReadOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleShipment"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleShipment"
                    )?.status == 40
                  }
                />
              </Grid>
            ))}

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
              {(journeySteps.find((ele: any) => ele.step === "SampleShipment")
                ?.status == 10 ||
                journeySteps.find((ele: any) => ele.step === "SampleShipment")
                  ?.status == 20) && (
                <>
                  <Button
                    // variant="contained"
                    // color="primary"
                    className="saveButton"
                    style={{ marginRight: "8px" }}
                    onClick={saveSampleShipment}
                  >
                    {t("common.save")}
                  </Button>
                </>
              )}
            </div>
          </Grid>
          {(journeySteps.find((ele: any) => ele.step === "SampleShipment")
            ?.status == 30 ||
            journeySteps.find((ele: any) => ele.step === "SampleShipment")
              ?.status == 40) && (
            <Grid
              item
              xs={12}
              container
              justifyContent="flex-end"
              sx={{ mt: 2 }}
            >
              <Link
                onClick={handleOpenDialogForSampleShipmentHistory}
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

export default SampleShipment;
