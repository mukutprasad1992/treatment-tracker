"use client";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DatePicker } from "@mui/x-date-pickers";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";

const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const initialDrugProductData = {
  orderDate: null,
  coiNumber: "",
  estimateProductArrivalDate: null,
  estimateInfusionDate: null,
  productName: "",
  productOrderId: "",
  batchId: "",
  manufactureStartDate: null,
  manufactureEndDate: null,
  productReadyDate: null,
  productExpiryDate: null,
  manufacturer: "",
  treatmentId: "",
  patientId: "",
  siteId: "",
};
const DrugProductEdit = (params: any) => {
  const productOrderId: any = params.params.id;
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [drugProductDetails, setDrugProductDetails] = useState<any>(
    initialDrugProductData
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [openDrugProductSnackbar, setOpenDrugProductSnackbar] = useState(false);

  const getDrugProductDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${baseUrl}order/drug/product/${productOrderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );
      if (response.ok) {
        const data = await response.json();
        const getDrugProductDetails = data?.getProductDetails[0];
        setLoading(false);
        setDrugProductDetails({
          orderDate: getDrugProductDetails?.orderdate
            ? dayjs(getDrugProductDetails?.orderdate)
            : null,
          coiNumber: getDrugProductDetails?.coinumber,
          estimateProductArrivalDate:
            getDrugProductDetails?.estimateproductarrivaldate
              ? dayjs(getDrugProductDetails?.estimateproductarrivaldate)
              : null,
          estimateInfusionDate: getDrugProductDetails?.estimateinfusiondate
            ? dayjs(getDrugProductDetails?.estimateinfusiondate)
            : null,
          productName: getDrugProductDetails?.productname,
          productOrderId: getDrugProductDetails?.productorderid,
          batchId: getDrugProductDetails?.batchid,
          manufactureStartDate: getDrugProductDetails?.manufacturestartdate
            ? dayjs(getDrugProductDetails?.manufacturestartdate)
            : null,
          manufactureEndDate: getDrugProductDetails?.manufactureenddate
            ? dayjs(getDrugProductDetails?.manufactureenddate)
            : null,
          productReadyDate: getDrugProductDetails?.productreadydate
            ? dayjs(getDrugProductDetails?.productreadydate)
            : null,
          productExpiryDate: getDrugProductDetails?.productexpirydate
            ? dayjs(getDrugProductDetails?.productexpirydate)
            : null,
          manufacturer: getDrugProductDetails?.manufacturer,
          treatmentId: getDrugProductDetails?.treatmentid,
          patientId: getDrugProductDetails?.patientid,
          siteId: getDrugProductDetails?.siteid,
        });
      } else {
        setLoading(false);
        const errorData = await response.json();
        setErrorMessage(errorData.error || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productOrderId) {
      getDrugProductDetails();
    }
  }, [router]);

  const handleManufactureStartDateChange = (key: any, newValue: any) => {
    setDrugProductDetails((prevData: any) => ({
      ...prevData,
      [key]: newValue,
    }));
  };
  const handleManufactureEndDateChange = (key: any, newValue: any) => {
    setDrugProductDetails((prevData: any) => ({
      ...prevData,
      [key]: newValue,
    }));
  };
  const formatDate = (date: any) => {
    const month = String(date?.$d.getMonth() + 1).padStart(2, "0");
    const day = String(date?.$d.getDate()).padStart(2, "0");
    const year = date?.$d.getFullYear();

    return `${year}-${month}-${day}`;
  };
  const handleCancelButton = () => {
    router.push(`/drugProducts`);
  };

  const handleUpdateButton = async () => {
    let payload = {
      manufactureStartDate: drugProductDetails?.manufactureStartDate?.$d
        ? formatDate(drugProductDetails?.manufactureStartDate)
        : null,
      manufactureEndDate: drugProductDetails?.manufactureEndDate?.$d
        ? formatDate(drugProductDetails?.manufactureEndDate)
        : null,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}order/drug/product/${productOrderId}`,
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
          setOpenDrugProductSnackbar(true);
          setLoading(false);
          router.push(`/drugProducts`);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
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
  const handleCloseSnackbar = () => {
    setOpenDrugProductSnackbar(false);
  };

  return (
    <>
      {loading && (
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
      {/* <Grid container spacing={4}>
        <Grid item xs={12} style={{ paddingBottom: "12px" }}>
          <Typography variant="h4" gutterBottom>
            {t("order.drugProductView")}
          </Typography>
        </Grid>
      </Grid> */}
      <Box
        sx={{
          border: "1px solid",
          borderColor: "grey.400",
          borderRadius: 2,
          p: 3,
          position: "relative",
          mt: 1,
        }}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} sx={{ pr: 2 }}>
            <Box sx={{ p: 0 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  padding: "16px 0px",
                  backgroundColor: "#EFEFEF",
                  borderRadius: "11px",
                }}
              >
                <div>
                  <strong style={{ fontSize: "14px" }}>
                    {t("order.treatmentId")}
                  </strong>{" "}
                  : {drugProductDetails?.treatmentId}
                </div>
                <div>
                  <strong style={{ fontSize: "14px" }}>
                    {t("order.coiNumber")}
                  </strong>{" "}
                  : {drugProductDetails?.coiNumber}
                </div>
                <div>
                  <strong style={{ fontSize: "14px" }}>
                    {t("therapy.productName")}
                  </strong>{" "}
                  : {drugProductDetails?.productName}
                </div>
                <div>
                  <strong style={{ fontSize: "14px" }}>
                    {t("order.batchId")}
                  </strong>{" "}
                  : {drugProductDetails?.batchId}
                </div>
                <div>
                  <strong style={{ fontSize: "14px" }}>
                    {t("order.patientId")}
                  </strong>{" "}
                  : {drugProductDetails?.patientId}
                </div>
                <div>
                  <strong style={{ fontSize: "14px" }}>
                    {t("SiteList.siteId")}
                  </strong>{" "}
                  : {drugProductDetails?.siteId}
                </div>
              </div>
            </Box>
          </Grid>
          <Grid item xs={4} sx={{ pr: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("order.orderDate")}
                  value={drugProductDetails.orderDate}
                  format={getDateFormat}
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
          <Grid item xs={4} sx={{ pr: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("order.estimatedProductArrivalDate")}
                  value={drugProductDetails.estimateProductArrivalDate}
                  format={getDateFormat}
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
          <Grid item xs={4} sx={{ pr: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("order.targetInfusionDate")}
                  value={drugProductDetails.estimateInfusionDate}
                  format={getDateFormat}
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
          <Grid item xs={4} sx={{ pr: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("order.manufactureStartDate")}
                  value={drugProductDetails.manufactureStartDate}
                  format={getDateFormat}
                  sx={{ width: "100%" }}
                  onChange={(newValue) =>
                    handleManufactureStartDateChange(
                      "manufactureStartDate",
                      newValue
                    )
                  }
                  slotProps={{
                    textField: {},
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>
          <Grid item xs={4} sx={{ pr: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("order.manufactureEndDate")}
                  value={drugProductDetails.manufactureEndDate}
                  format={getDateFormat}
                  sx={{ width: "100%" }}
                  onChange={(newValue) =>
                    handleManufactureEndDateChange(
                      "manufactureEndDate",
                      newValue
                    )
                  }
                  slotProps={{
                    textField: {},
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>
          <Grid item xs={4} sx={{ pr: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("order.productReadyDate")}
                  value={drugProductDetails.productReadyDate}
                  format={getDateFormat}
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
          <Grid item xs={4} sx={{ pr: 2 }}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("order.productExpiryDate")}
                  value={drugProductDetails.productExpiryDate}
                  format={getDateFormat}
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
          <Grid item xs={4} sx={{ pr: 2 }}>
            <TextField
              margin="dense"
              id="courier"
              size="small"
              label={t("order.manufacturer")}
              fullWidth
              className={"readonly"}
              InputProps={{
                readOnly: true,
              }}
              value={drugProductDetails.manufacturer}
            />
          </Grid>
          <Grid item xs={4}></Grid>
          <Grid item xs={12}>
            <div
              style={{
                marginTop: "16px",
                textAlign: "right",
                paddingBottom: "16px",
              }}
            >
              <Button
                // variant="outlined"
                // size="large"
                className="cancelButton"
                style={{ marginRight: "8px" }}
                onClick={handleCancelButton}
              >
                {t("common.cancel")}
              </Button>
              <>
                <Button
                  // variant="contained"
                  // color="primary"
                  className="saveButton"
                  style={{ marginRight: "8px" }}
                  onClick={handleUpdateButton}
                >
                  {t("common.update")}
                </Button>
              </>
            </div>
          </Grid>
        </Grid>
      </Box>
      <Snackbar
        open={openDrugProductSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          Drug Product Updated Successfully
        </Alert>
      </Snackbar>
    </>
  );
};

export default DrugProductEdit;
