"use client";
import { Box, Button, Grid, Link } from "@mui/material";
import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import TreatmentChangeHistory from "../TreatmentChangeHistory";
import { dateTimezoneFormat } from "@/app/utils/utils";
import OrderInfoBox from "./OrderInfoBox";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

const Infusion = ({
  therapyId,
  treatmentId,
  journeySteps,
  orderData,
  infusionDate,
  handleInfusionDateChange,
  saveInfusionDate,
  orderId,
  coiNumber,
  labels,
  lastUpdatedAt,
}: any) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);
  const [errorMessage, setErrorMessage] = useState("");

  //Dialog for order history for infusion
  const handleOpenDialogForInfusionHistory = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "auditChangeAtList",
        JSON.stringify(auditChangeAtList)
      );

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
    // setOpenDialogForInfusionHistory(true);
  };

  const fetchHistoryChangeList = async () => {
    try {
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Order&entitySubId=${orderId}&changeOn=Infusion`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );
      if (responseTreatment.ok) {
        const getAuditChangeAtList = await responseTreatment.json();
        setAuditChangeAtList(getAuditChangeAtList?.auditRecord);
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
        {/* <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      {t("order.orderInfo")}
                    </Typography>
                  </Grid> */}
        <OrderInfoBox
          orderId={orderId}
          coiNumber={coiNumber}
          labels={labels}
          t={t}
          viewWidth="50%"
        />
        <Grid
          container
          spacing={2}
          style={{ marginTop: "0px", marginLeft: "1px" }}
        >
          {/* <Grid container spacing={2} style={{ marginTop: "0px" }}>
                      <Grid item xs={4}>
                        <Typography variant="body1">
                          <strong>{t("Treatment.DrugOrderId")}</strong>: {orderId}
                        </Typography>
                      </Grid>

                      <Grid item xs={4}>
                        <Typography variant="body1">
                          <strong>{t("Treatment.COINumber")}</strong>: {coiNumber}
                        </Typography>
                      </Grid>
                    </Grid> */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={["DatePicker"]}>
                  <DatePicker
                    label={t("order.InfusionDate")}
                    value={infusionDate}
                    onChange={handleInfusionDateChange}
                    format={getDateFormat}
                    sx={{ width: "100%" }}
                    readOnly={
                      journeySteps.find((ele: any) => ele.step === "Infusion")
                        ?.status == 30 ||
                      journeySteps.find((ele: any) => ele.step === "Infusion")
                        ?.status == 40
                    }
                    slotProps={{
                      textField: {
                        className:
                          journeySteps.find(
                            (ele: any) => ele.step === "Infusion"
                          )?.status == 30 ||
                          journeySteps.find(
                            (ele: any) => ele.step === "Infusion"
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
                    label={t("order.targetInfusionDate")}
                    format={getDateFormat}
                    value={orderData.targetInfusionDate}
                    sx={{ width: "100%" }}
                    readOnly={true}
                    slotProps={{
                      textField: {
                        className: "readonly",
                      },
                    }}
                  />
                </DemoContainer>
              </LocalizationProvider>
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

              {(journeySteps.find((ele: any) => ele.step === "Infusion")
                ?.status == 10 ||
                journeySteps.find((ele: any) => ele.step === "Infusion")
                  ?.status == 20) && (
                <>
                  <Button
                    // variant="contained"
                    // color="primary"
                    className="saveButton"
                    style={{ marginRight: "8px" }}
                    onClick={saveInfusionDate}
                  >
                    {t("common.save")}
                  </Button>
                </>
              )}
            </div>
          </Grid>
          {(journeySteps.find((ele: any) => ele.step === "Infusion")?.status ==
            30 ||
            journeySteps.find((ele: any) => ele.step === "Infusion")?.status ==
              40) && (
            <Grid
              item
              xs={12}
              container
              justifyContent="flex-end"
              sx={{ mt: 2 }}
            >
              <Link
                onClick={handleOpenDialogForInfusionHistory}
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

export default Infusion;
