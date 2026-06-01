"use client";
import { DATE_FORMAT, DATETIME_FORMAT, dateTimezoneFormat } from "@/app/utils/utils";
import { Box, Button, Divider, Grid, Link, Typography } from "@mui/material";
import React, { memo, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "@mui/icons-material";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

// const getDateTimeFormat = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT;
// const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
const DrugProductOrderReview = ({
  journeySteps,
  order,
  labels,
  treatmentId,
  therapyId,
  therapyName,
  subjectId,
  patientId,
  patientData,
  formatDateWithDayjs,
  orderList,
  sitelist,
  setActiveStep,
  submitForApproval,
  statusUpdateOnDrugOrderSubmit,
  isSampleCollectionEnabled,
  dateFormat,
  enrollmentDate,
  lastUpdatedAt,
  entityTypeOrder,
  entityTypeTreatment,
  allLabels,
  getLatestTreatmentStepsDetails,
  getTreatmentAllData,
}: any) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);

  const handleOpenDialogForDrugProductOrderReviewHistory = () => {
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
    // setOpenDialogForDrugProductOrderReviewHistory(true);
  };

  const fetchHistoryChangeList = async () => {
    try {
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Order&entitySubId=${orderList?.orderId}&changeOn=DrugProductOrderReview`,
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

  const backToOrderEdit = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        // setLoading(true);
        let payload = {
          treatmentId,
          id: order[0]?.orderId,
          orderStatus: "draft",
          treatmentStatus: {step: "DrugProductOrder", status: 10}
        };
        const response = await fetch(
          `${baseUrl}order/updateStatus/${treatmentId}/${order[0]?.orderId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );
        if (response.ok) {
          // setLoading(false);
          getLatestTreatmentStepsDetails();
          getTreatmentAllData();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          // setLoading(false);
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  useEffect(() => {
    if (orderList?.orderId && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [orderList?.orderId, treatmentId, journeySteps]);

  return (
    <div>
      <Box display="flex" justifyContent="center">
        <Box
          sx={{
            width: "65%",
            mt: 2,
            border: "1px solid",
            borderColor: "grey.400",
            borderRadius: 2,
            p: 5,
            position: "relative",
            boxShadow: 3,
            backgroundColor: "background.paper",
          }}
        >
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ color: "#205687" }}>
              {t("Treatment.Treatmentinfo")}
            </Typography>
          </Grid>

          <Grid
            container
            spacing={2}
            style={{ marginTop: "0px", marginBottom: "2rem" }}
          >
            <Grid item xs={12} container alignItems="center">
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.treatmentId || `${t("order.treatmentId")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {treatmentId}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.therapyName || `${t("order.therapyName")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {therapyName}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.enrollmentDate || `${t("order.enrollmentDate")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {dateFormat(enrollmentDate)}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.subjectId || `${t("order.subjectId")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {subjectId}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.patientId || `${t("order.patientId")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {patientId}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.firstname || `${t("order.firstname")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {patientData?.firstname}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.lastname || `${t("order.lastname")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {patientData?.lastname}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.birthday || `${t("order.birthday")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {patientData?.birthday
                    ? formatDateWithDayjs(patientData?.birthday)
                    : "-"}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              item
              xs={12}
              container
              alignItems="center"
              style={{ paddingTop: "2px" }}
            >
              <Grid item xs={6}>
                <Typography
                  variant="body1"
                  style={{
                    textAlign: "right",
                    paddingRight: "10px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <strong>
                    {labels.medicalId || `${t("order.medicalId")}`}:
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {patientData?.medicalId}
                </Typography>
              </Grid>
            </Grid>

            <Grid
              container
              spacing={2}
              style={{ marginTop: "0px", marginBottom: "2rem" }}
            >
              {entityTypeTreatment?.map((attribute: any) => (
                <Grid
                  key={attribute.attributeDefId}
                  item
                  xs={12}
                  container
                  alignItems="center"
                  style={{ paddingTop: "2px" }}
                >
                  <Grid item xs={6}>
                    <Typography
                      variant="body1"
                      style={{
                        textAlign: "right",
                        paddingRight: "10px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      <strong>
                        {labels?.[attribute?.defaultLabel.replace(" ", "")] ||
                          attribute?.defaultLabel ||
                          `${attribute.defaultLabel}`}{" "}
                        :
                      </strong>
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body1" style={{ textAlign: "left" }}>
                      {attribute.dataType === "Date"
                        ? dayjs(attribute.value).isValid()
                          ? dayjs(attribute.value).format(DATE_FORMAT)
                          : "-"
                        : attribute.dataType === "DateTime"
                          ? dayjs(attribute.value).isValid()
                            ? dayjs(attribute.value).format(DATETIME_FORMAT)
                            : "-"
                          : attribute.value
                            ? attribute.value
                            : "-"}
                    </Typography>
                  </Grid>

                </Grid>
              ))}
            </Grid>
          </Grid>

          <Divider />

          <>
            <Grid item xs={12} sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ color: "#205687" }}>
                {t("Treatment.DrugOrderInfo")}
              </Typography>
            </Grid>

            <Grid
              container
              spacing={2}
              style={{ marginTop: "0px", marginBottom: "2rem" }}
            >
              <Grid item xs={12} container alignItems="center">
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.drugOrderId || `${t("order.drugOrderId")}`} :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.orderId ? orderList?.orderId : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.orderDate || `${t("order.orderDate")}`} :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.orderDate
                      ? formatDateWithDayjs(orderList?.orderDate)
                      : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.orderStatus || `${t("order.orderStatus")}`} :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.orderStatus ? orderList?.orderStatus : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.coiNumber || `${t("order.coiNumber")}`} :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.coiNumber ? orderList?.coiNumber : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.targetInfusionDate ||
                        `${t("order.targetInfusionDate")}`}{" "}
                      :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.targetCompletionDate
                      ? formatDateWithDayjs(orderList?.targetCompletionDate)
                      : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.estimatedDrugDeliveryDate ||
                        `${t("order.estimatedDrugDeliveryDate")}`}{" "}
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.actualProductArrivalDate
                      ? formatDateWithDayjs(orderList?.actualProductArrivalDate)
                      : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.drugName || `${t("order.drugName")}`} :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.productName ? orderList?.productName : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.manufacturer || `${t("order.manufacturer")}`} :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.manufacturer ? orderList?.manufacturer : "-"}
                  </Typography>
                </Grid>
              </Grid>

              {/* <Grid
                        item
                        xs={12}
                        container
                        alignItems="center"
                        style={{ paddingTop: "2px" }}
                      >
                        <Grid item xs={6}>
                          <Typography
                            variant="body1"
                            style={{
                              textAlign: "right",
                              paddingRight: "10px",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            <strong>
                              {labels.batchId || `${t("order.batchId")}`} :
                            </strong>
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography
                            variant="body1"
                            style={{ textAlign: "left" }}
                          >
                            {orderList?.batchId ? orderList?.batchId : "-"}
                          </Typography>
                        </Grid>
                      </Grid> */}

              <Grid
                item
                xs={12}
                container
                alignItems="center"
                style={{ paddingTop: "2px" }}
              >
                <Grid item xs={6}>
                  <Typography
                    variant="body1"
                    style={{
                      textAlign: "right",
                      paddingRight: "10px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    <strong>
                      {labels.orderLastUpdatedAt ||
                        `${t("order.orderLastUpdatedAt")}`}{" "}
                      :
                    </strong>
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body1" style={{ textAlign: "left" }}>
                    {orderList?.lastUpdateAt
                      ? formatDateWithDayjs(orderList?.lastUpdateAt)
                      : "-"}
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                container
                spacing={2}
                style={{ marginTop: "0px", marginBottom: "2rem" }}
              >
                {entityTypeOrder?.map((attribute: any) => (
                  <Grid
                    key={attribute.attributeDefId}
                    item
                    xs={12}
                    container
                    alignItems="center"
                    style={{ paddingTop: "2px" }}
                  >
                    <Grid item xs={6}>
                      <Typography
                        variant="body1"
                        style={{
                          textAlign: "right",
                          paddingRight: "10px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        <strong>
                          {labels?.[attribute?.defaultLabel.replace(" ", "")] ||
                            attribute?.defaultLabel ||
                            `${attribute.defaultLabel}`}{" "}
                          :
                        </strong>
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body1" style={{ textAlign: "left" }}>
                        {attribute.dataType === "Date"
                          ? dayjs(attribute.value).format(DATE_FORMAT) // If Date, keep it in YYYY-MM-DD format
                          : attribute.dataType === "DateTime"
                            ? dayjs(attribute.value).format(DATETIME_FORMAT) // If DateTime, format as YYYY-MM-DD HH:mm:ss
                            : attribute.value
                              ? attribute.value
                              : "-"}
                      </Typography>
                    </Grid>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </>
          <Divider />
          <>
            {isSampleCollectionEnabled && (
              <>
                <Grid item xs={12} sx={{ mt: 3 }}>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ color: "#205687" }}
                  >
                    {t("SampleInfo.SampleInfo")}
                  </Typography>
                </Grid>

                <Grid
                  container
                  spacing={2}
                  style={{ marginTop: "0px", marginBottom: "3rem" }}
                >
                  <Grid
                    item
                    xs={12}
                    container
                    alignItems="center"
                    style={{ paddingTop: "2px" }}
                  >
                    <Grid item xs={6}>
                      <Typography
                        variant="body1"
                        style={{
                          textAlign: "right",
                          paddingRight: "10px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        <strong>
                          {labels.sampleType || `${t("order.sampleType")}`} :
                        </strong>
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body1" style={{ textAlign: "left" }}>
                        {orderList?.sampleType ? orderList?.sampleType : "-"}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    container
                    alignItems="center"
                    style={{ paddingTop: "2px" }}
                  >
                    <Grid item xs={6}>
                      <Typography
                        variant="body1"
                        style={{
                          textAlign: "right",
                          paddingRight: "10px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        <strong>
                          {labels.collectionSite ||
                            `${t("order.collectionSite")}`}{" "}
                          :
                        </strong>
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body1" style={{ textAlign: "left" }}>
                        {sitelist?.find(
                          (ele: any) =>
                            ele.siteId === orderList?.collectionSiteId
                        )?.siteName || "-"}
                      </Typography>
                    </Grid>
                  </Grid>

                  <Grid
                    item
                    xs={12}
                    container
                    alignItems="center"
                    style={{ paddingTop: "2px" }}
                  >
                    <Grid item xs={6}>
                      <Typography
                        variant="body1"
                        style={{
                          textAlign: "right",
                          paddingRight: "10px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        <strong>
                          {labels.scheduleSampleCollectionDate ||
                            `${t("order.scheduleSampleCollectionDate")}`}{" "}
                          :
                        </strong>
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body1" style={{ textAlign: "left" }}>
                        {orderList?.scheduleCollectionDate
                          ? formatDateWithDayjs(
                            orderList?.scheduleCollectionDate
                          )
                          : "-"}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </>
            )}
          </>

          <Grid
            container
            justifyContent="flex-end"
            spacing={2}
            style={{ marginTop: "20px" }}
          >
            {(journeySteps.find(
              (ele: any) => ele.step === "DrugProductOrderApproval"
            )?.status === 5 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderApproval"
              )?.status === 10 ||
              order.length == 0) && (
                <Grid item>
                  <Button
                    // variant="contained"
                    // color="secondary"
                    className="backButton"
                    onClick={() => {
                      backToOrderEdit();
                      setActiveStep("orderDrug");
                    }}
                    startIcon={<ArrowLeft/>}
                  >
                    {t("buttons.backToEdit")}
                  </Button>
                </Grid>
              )}

            <Grid item>
              {(journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderReview"
              )?.status === 5 ||
                journeySteps.find(
                  (ele: any) => ele.step === "DrugProductOrderReview"
                )?.status === 10) && (
                  <Button
                    // variant="contained"
                    // color="primary"
                    className="continueButton"
                    onClick={submitForApproval}
                  >
                    {t("buttons.submitForApproval")}
                  </Button>
                )}

              {journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderApproval"
              )?.status === 30 && (
                  <Typography variant="body1" color="textSecondary">
                    Approved
                  </Typography>
                )}

              {journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderApproval"
              )?.status === 40 && (
                  <Typography variant="body1" color="textSecondary">
                    Rejected
                  </Typography>
                )}
              {(journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderReview"
              )?.status == 10 ||
                journeySteps.find(
                  (ele: any) => ele.step === "DrugProductOrderReview"
                )?.status == 20) && (
                  <>
                    {journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrderApproval"
                    )?.status === 0 && (
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={statusUpdateOnDrugOrderSubmit}
                        >
                          {t("buttons.submit")}
                        </Button>
                      )}
                  </>
                )}
            </Grid>
            {(journeySteps.find(
              (ele: any) => ele.step === "DrugProductOrderReview"
            )?.status == 30 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderReview"
              )?.status == 40) && (
                <Grid item xs={12} container justifyContent="flex-end">
                  <Link
                    onClick={handleOpenDialogForDrugProductOrderReviewHistory}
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
      </Box>
    </div>
  );
};

export default DrugProductOrderReview;
