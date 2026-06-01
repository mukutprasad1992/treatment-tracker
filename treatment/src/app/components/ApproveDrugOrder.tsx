"use client";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Snackbar,
  TextField,
  Typography,
  CircularProgress,
  Divider,
} from "@mui/material";
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import { deDE, enUS, frFR } from "@mui/x-data-grid/locales";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDataGridLocale } from "../utils/dataGridLocale";
import { ArrowDropDownIcon } from "@mui/x-date-pickers";
import { dateFormat, dateTimezoneFormat } from "../utils/utils";
import { CustomToolbarBase } from "../components/CustomToolbarBase";
import ActionButton from "./ActionButton";
import { Check, Close } from "@mui/icons-material";

/* eslint-disable react-hooks/exhaustive-deps */

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateTimeFormat = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

type DialogType = "Comment" | "Approve" | "Reject" | "";
//
const ApproveDrugOrder = ({
  params,
  labels,
  getAllTreatmentOrderDetails,
  activeIndex,
  setActiveStep,
  journeySteps,
  statusUpdateOnApproveDrug,
  statusUpdateOnRejectDrug,
  getLatestTreatmentStepsDetails,
  getTreatmentAllData,
  isSampleCollectionEnabled,
  entityTypeOrder,
  entityTypeTreatment,
}: any) => {
  const paramsData = params;

  const router = useRouter();
  const [commentslist, setCommentsList] = useState([]);

  const { t } = useTranslation();
  const localeText = useDataGridLocale();

  const [errorMessage, setErrorMessage] = useState("");
  const [workErrorMessage, setWorkErrorMessage] = useState("");
  const [userErrorMessage, setUserErrorMessage] = useState("");
  const [treatmentOrdererrorMessage, setTreatmentOrderErrorMessage] =
    useState("");
  const [treatmentId, setTreatmentId] = useState("");
  const [comments, setComments] = useState("");
  const [approve, setApprove] = useState(false);
  const [reject, setReject] = useState(false);
  const [loginUser, setloginUser] = useState<any>(null);
  const [patientId, setPatientId] = useState("");
  const [patientData, setPatientData] = useState<any>([]);
  const [isApproveCheckbox, setIsApproveCheckbox] = useState(false);
  const [dialogType, setDialogType] = useState<DialogType>("");
  const [hcpOrgId, setHcpOrgId] = useState<any>("");
  const [loading, setLoading] = useState(false);
  const [sitelist, setSitesList] = useState<any>([]);

  const [user, setUser] = useState({
    userId: "",
    organizationId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [workData, setWorkData] = useState<any>({
    name: "",
    userId: "",
    taskStatus: "",
    description: "",
  });

  const initialOrderData = {
    orderId: "",
    orderDate: null,
    orderStatus: "draft",
    treatmentId: "",
    productOrderId: "",
    sampleType: null,
    collectionLocation: null,
    scheduleCollectionDate: null,
    drugProduct: "",
    deliveryLocation: null,
    estimatedDrugDeliveryDate: null,
    manufacturer: null,
    productBatchId: "",
    targetInfusionDate: null,
    workId: null,
  };

  const [order, setOrderData] = useState<any>(initialOrderData);
  const [treatmentData, setTreatmentData] = useState<any>({
    treatmentId: "",
    name: "",
    siteName: "",
    subjectId: "",
  });

  const [openCommentPopup, setOpenCommentPopup] = useState(false);
  const [openPopup, setOpenPopup] = useState(false);
  const [openRejectPopup, setOpenRejectPopup] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openwithdrawSnackbar, setOpenWithDrawSnackbar] = useState(false);

  const allColumns = [
    {
      field: "comments",
      headerName: t("comments.comments"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "createAt",
      headerName: t("comments.createAt"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const date = new Date(params.value);
        // const day = String(date.getDate()).padStart(2, "0");
        // const month = String(date.getMonth() + 1).padStart(2, "0");
        // const year = date.getFullYear();
        // const formattedDate = `${day}/${month}/${year}`;
        const formattedDate = dateFormat(date);
        return formattedDate;
      },
    },
    {
      field: "createBy",
      headerName: t("comments.createBy"),
      flex: 0.08,
      headerClassName: "super-app-theme--header",
    },
  ];

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={() => {}} hasPreference={false} />;
  }

  // function CustomToolbar() {
  //   return (
  //     <GridToolbarContainer>
  //       <GridToolbarColumnsButton />
  //       <GridToolbarFilterButton />
  //       <GridToolbarDensitySelector />
  //       <GridToolbarExport />
  //     </GridToolbarContainer>
  //   );
  // }

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setOpenWithDrawSnackbar(false);
  };

  useEffect(() => {
    setOrderData(getAllTreatmentOrderDetails?.orderData);
    setTreatmentId(getAllTreatmentOrderDetails?.treatmentData?.treatmentId);
    setPatientId(getAllTreatmentOrderDetails?.treatmentData?.patientId);
    setHcpOrgId(getAllTreatmentOrderDetails?.treatmentData?.organizationId);
    setTreatmentData(getAllTreatmentOrderDetails?.treatmentData);
  }, [router, paramsData, getAllTreatmentOrderDetails, order]);

  // useEffect(() => {
  //   const getUserData = async () => {
  //     try {
  //       const token = localStorage.getItem("token");
  //       if (!token) {
  //         router.push("/login");
  //       } else {
  //         const response = await fetch(`${baseUrl}user/${paramsData[0]}`, {
  //           headers: {
  //             Authorization: `Bearer ${token}`,
  //           },
  //           method: "GET",
  //         });

  //         if (response.ok) {
  //           const data = await response.json();
  //           setUser(data.user);
  //         } else if (response.status === 401) {
  //           router.push("/login");
  //         } else {
  //           const errorData = await response.json();
  //           setErrorMessage(errorData.error || "An error occurred");
  //           console.error("An error occurred:", errorData);
  //         }
  //       }
  //     } catch (error: any) {
  //       setErrorMessage(error.message || "Failed to fetch");
  //       console.error("An error occurred:", error);
  //     }
  //   };
  //   if (paramsData[0]) {
  //     getUserData();
  //   }
  // }, [router, paramsData]);

  useEffect(() => {
    const getWorkData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          if (paramsData[2]) {
            const response = await fetch(
              `${baseUrl}worktasks/${paramsData[2]}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
                method: "GET",
              }
            );

            if (response.ok) {
              const data = await response.json();
              console.log(data.user);
              setWorkData(data.user);
            } else if (response.status === 401) {
              router.push("/login");
            } else {
              const errorData = await response.json();
              setWorkErrorMessage(errorData.error || "An error occurred");
              console.error("An error occurred:", errorData);
            }
          }
        }
      } catch (error: any) {
        setWorkErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (paramsData[2]) {
      getWorkData();
    }
  }, [router, paramsData?.[2]]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const getCommentByWorkId = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}comments/${paramsData[2]}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        });

        if (response.ok) {
          const data = await response.json();
          setCommentsList(data.comment);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.message || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  useEffect(() => {
    if (paramsData[2]) {
      getCommentByWorkId();
    }
  }, [router, paramsData?.[2]]);

  //treatmentId

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const user: any = localStorage.getItem("user");
        if (user) {
          setloginUser(JSON.parse(user));
          setUser(JSON.parse(user));
        }
      } catch (error) {
        console.error("Error accessing localStorage:", error);
      }
    }
  }, [router]);

  useEffect(() => {
    const getPatientData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}patient/${patientId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setPatientData(data.patient[0]);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.message || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (patientId) {
      getPatientData();
    }
  }, [router, patientId]);

  useEffect(() => {
    const getSitesByOrgId = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        } else {
          const response = await fetch(`${baseUrl}sites/org/${hcpOrgId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          if (response.ok) {
            const data = await response.json();
            setSitesList(data.sites);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An Error Ocuured");
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getSitesByOrgId();
  }, [hcpOrgId, router]);

  const formatDateWithDayjs = (date: any) => {
    const formattedDate = dateFormat(date);
    return formattedDate;
  };

  const handleActionClickOnComment = () => {
    setDialogType("Comment");
    setIsApproveCheckbox(false);
    setOpenCommentPopup(true);
  };

  const handleActionClickOnApprove = () => {
    setDialogType("Approve");
    setIsApproveCheckbox(true);
    setOpenPopup(true);
  };
  const handleActionClickOnReject = () => {
    setDialogType("Reject");
    setIsApproveCheckbox(false);
    setOpenRejectPopup(true);
  };
  const handleCloseCommentPopup = () => {
    setDialogType("");
    setOpenCommentPopup(false);
    setComments("");
  };
  const handleClosePopup = () => {
    setDialogType("");
    setOpenPopup(false);
    setComments("");
  };

  const handleCloseRejectPopup = () => {
    setDialogType("");
    setOpenRejectPopup(false);
    setComments("");
  };

  const handleSaveOnComment = async () => {
    let payload = {
      treatmentId: treatmentId,
      orderId: paramsData[1],
      workId: paramsData[2],
      comments: comments,
      workTaskStatus: "InProgress",
      workAction: "other",
      orderStatus: "submitted",
      createBy: loginUser.userId,
      status: {
        step: "DrugProductOrderApproval",
        status: 20,
      },
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}comments/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setComments("");
          getCommentByWorkId();
          //getOrderData();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      // setLoading(false)
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
    getCommentByWorkId();
    handleCloseCommentPopup();
  };

  const withdrawOrder = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        let payload = {
          treatmentId,
        };
        const response = await fetch(
          `${baseUrl}order/withdraw/${treatmentId}/${order?.orderId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
              body: JSON.stringify(payload),
            },
          }
        );
        if (response.ok) {
          setOpenWithDrawSnackbar(true);
          setLoading(false);
          getLatestTreatmentStepsDetails();
          getTreatmentAllData();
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

  const handleSaveOnApprove = async () => {
    let payload = {
      treatmentId: treatmentId,
      orderId: paramsData[1],
      workId: paramsData[2],
      comments: comments,
      workTaskStatus: "Complete",
      workAction: "approve",
      orderStatus: "approved",
      createBy: loginUser.userId,
      status: {
        step: "DrugProductOrderApproval",
        status: 30,
      },
    };
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}comments/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setComments("");
          getCommentByWorkId();
          // setActiveIndex(4);
          setActiveStep("bookSampleShipment");
          //getOrderData();
          statusUpdateOnApproveDrug();
          setLoading(false);
        } else if (response.status === 401) {
          router.push("/login");
          setLoading(false);
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
          setLoading(false);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
    getCommentByWorkId();
    handleClosePopup();
  };

  const handleSaveOnReject = async () => {
    let payload = {
      treatmentId: treatmentId,
      orderId: paramsData[1],
      workId: paramsData[2],
      comments: comments,
      workTaskStatus: "InProgress",
      workAction: "other",
      orderStatus: "cancelled",
      createBy: loginUser.userId,
      status: {
        step: "DrugProductOrderApproval",
        status: 10,
      },
    };
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}comments/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setComments("");
          getCommentByWorkId();
          // setActiveIndex(3);
          setActiveStep("approveDrugOrder");
          statusUpdateOnRejectDrug();
          setLoading(false);
          // getOrderData();
        } else if (response.status === 401) {
          router.push("/login");
          setLoading(false);
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
          setLoading(false);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
    getCommentByWorkId();
    handleCloseRejectPopup();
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
      {errorMessage && (
        <Grid
          container
          spacing={2}
          p={2}
          sx={{ backgroundColor: "white", borderRadius: 2 }}
        >
          <Grid item xs={12}>
            <Box bgcolor={"error.light"}>
              <Alert severity="error">{errorMessage}</Alert>
            </Box>
          </Grid>
        </Grid>
      )}
      {/* Treatment Details */}

      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom sx={{ color: "#205687" }}>
          {t("Treatment.Treatmentinfo")}
        </Typography>
      </Grid>

      <Grid
        container
        spacing={2}
        style={{ marginTop: "2px", marginBottom: "2rem" }}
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
              {treatmentData?.name}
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
              {dateFormat(treatmentData?.enrollmentDate)}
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
              <strong>{labels.subjectId || `${t("order.subjectId")}`}:</strong>
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body1" style={{ textAlign: "left" }}>
              {treatmentData?.subjectId}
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
              <strong>{labels.patientId || `${t("order.patientId")}`}:</strong>
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body1" style={{ textAlign: "left" }}>
              {treatmentData?.patientId}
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
              <strong>{labels.firstname || `${t("order.firstname")}`}:</strong>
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
              <strong>{labels.lastname || `${t("order.lastname")}`}:</strong>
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
              <strong>{labels.birthday || `${t("order.birthday")}`}:</strong>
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
              <strong>{labels.medicalId || `${t("order.medicalId")}`}:</strong>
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
                    ? dayjs(attribute.value).format(getDateFormat)
                    : attribute.dataType === "DateTime"
                    ? dayjs(attribute.value).format(getDateTimeFormat)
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
      {/* Order Details */}

      <Grid item xs={12} sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ color: "#205687" }}>
          {t("Treatment.DrugOrderInfo")}
        </Typography>
      </Grid>
      {treatmentOrdererrorMessage && (
        <Grid
          container
          spacing={2}
          p={2}
          sx={{ backgroundColor: "white", borderRadius: 2 }}
        >
          <Grid item xs={12}>
            <Box bgcolor={"error.light"}>
              <Alert severity="error">{treatmentOrdererrorMessage}</Alert>
            </Box>
          </Grid>
        </Grid>
      )}

      <Grid
        container
        spacing={2}
        style={{ marginTop: "2px", marginBottom: "2rem" }}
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
                {labels.drugOrderId || `${t("order.drugOrderId")}`} :
              </strong>
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body1" style={{ textAlign: "left" }}>
              {order?.orderId ? order?.orderId : "-"}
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
              <strong>{labels.orderDate || `${t("order.orderDate")}`} :</strong>
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body1" style={{ textAlign: "left" }}>
              {formatDateWithDayjs(order?.orderDate)}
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
              {order?.orderStatus}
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
              <strong>{labels.coiNumber || `${t("order.coiNumber")}`} :</strong>
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body1" style={{ textAlign: "left" }}>
              {order?.coiNumber}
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
              {order?.targetCompletionDate
                ? formatDateWithDayjs(order?.targetCompletionDate)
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
              {order?.actualProductArrivalDate
                ? formatDateWithDayjs(order?.actualProductArrivalDate)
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
              <strong>{labels.drugName || `${t("order.drugName")}`} :</strong>
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body1" style={{ textAlign: "left" }}>
              {order?.productName ? order?.productName : "-"}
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
              {order?.manufacturer}
            </Typography>
          </Grid>
        </Grid>
        {/* <Grid item xs={12} container alignItems="center" style={{ paddingTop: '2px' }}>
          <Grid item xs={6}>
            <Typography variant="body1" style={{
              textAlign: "right",
              paddingRight: '10px',
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}>
              <strong>{labels.batchId || `${t("order.batchId")}`} :</strong>
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body1" style={{ textAlign: "left" }}>
              {order?.batchId}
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
              {order?.lastUpdateAt
                ? formatDateWithDayjs(order?.lastUpdateAt)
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
                    ? dayjs(attribute.value).format(getDateFormat)
                    : attribute.dataType === "DateTime"
                    ? dayjs(attribute.value).format(getDateTimeFormat)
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

      {/* Sample Info */}
      {isSampleCollectionEnabled && (
        <>
          <Grid item xs={12} sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: "#205687" }}>
              {t("SampleInfo.SampleInfo")}
            </Typography>
          </Grid>
          {workErrorMessage && (
            <Grid item xs={12} sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>
                {t("SampleInfo.SampleInfo")}
              </Typography>
            </Grid>
          )}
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
                  {order?.sampleType ? order?.sampleType : "-"}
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
                    {labels.collectionSite || `${t("order.collectionSite")}`} :
                  </strong>
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body1" style={{ textAlign: "left" }}>
                  {sitelist?.find(
                    (ele: any) => ele.siteId === order?.collectionSiteId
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
                  {order?.scheduleCollectionDate
                    ? formatDateWithDayjs(order?.scheduleCollectionDate)
                    : "-"}
                </Typography>
              </Grid>
            </Grid>
          </Grid>
        </>
      )}

      <Divider />
      {/* Comments */}
      <div style={{ marginTop: "8px" }}>
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom sx={{ color: "#205687" }}>
            {t("Treatment.comments")}
          </Typography>
        </Grid>
        <DataGrid
          rows={commentslist}
          columns={allColumns}
          columnHeaderHeight={40}
          rowHeight={40}
          pageSizeOptions={[5, 10, 25, 50, 100]}
          slots={{
            toolbar: CustomToolbar,
          }}
          localeText={localeText}
          slotProps={{
            pagination: {
              labelRowsPerPage: t("common.rowsPerPage"),
              labelDisplayedRows: ({ from, to, count }) =>
                `${from}-${to} ${t("common.of")} ${count}`,
            },
          }}
          getRowId={(row: any) => row.commentId}
          sx={{
            "& .super-app-theme--header": {
              backgroundColor: "#ddd",
              color: "black",
            },
          }}
        />
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <DialogActions>
              {loginUser?.userId === workData.createBy ||
                ((journeySteps.find(
                  (ele: any) => ele.step === "DrugProductOrderApproval"
                )?.status === 10 ||
                  journeySteps.find(
                    (ele: any) => ele.step === "DrugProductOrderApproval"
                  )?.status === 20) && (
                  <>
                    <Button
                      className="withdrawButton"
                      onClick={withdrawOrder}
                      // color="primary"
                      // variant="contained"
                    >
                      {t("buttons.withdraw")}
                    </Button>
                    <Button
                      // color="secondary"
                      // variant="contained"
                      className="commentButton"
                      onClick={handleActionClickOnComment}
                    >
                      {t("buttons.comment")}
                    </Button>
                  </>
                ))}
            </DialogActions>
          </Grid>
        </Grid>
        {loginUser?.userId === workData.userId &&
        (journeySteps.find(
          (ele: any) => ele.step === "DrugProductOrderApproval"
        )?.status === 10 ||
          journeySteps.find(
            (ele: any) => ele.step === "DrugProductOrderApproval"
          )?.status === 20) ? (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <DialogActions>
                <Button
                  // color="secondary"
                  // variant="contained"
                  className="commentButton"
                  onClick={handleActionClickOnComment}
                >
                  {t("buttons.comment")}
                </Button>
                {loginUser?.userId === workData.createBy &&
                  (journeySteps.find(
                    (ele: any) => ele.step === "DrugProductOrderApproval"
                  )?.status === 10 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "DrugProductOrderApproval"
                    )?.status === 20) && (
                    <Button
                      onClick={withdrawOrder}
                      className="withdrawButton"
                      // color="primary"
                      // variant="contained"
                    >
                      {t("buttons.withdraw")}
                    </Button>
                  )}

                <ActionButton 
                  onClick={handleActionClickOnApprove}
                  text={t("buttons.approve")}
                  icon={Check}
                  iconBackgroundColor="#3eB65E"
                  sx={{borderColor:"#3eB65E"}}
                />
                <ActionButton
                    onClick={handleActionClickOnReject}
                    text={t("buttons.reject")}
                    icon={Close}
                    iconBackgroundColor="#D64040"
                    sx={{borderColor:"#D64040"}}
                  />
                {/* <Button
                  onClick={handleActionClickOnApprove}
                  color="success"
                  variant="contained"
                >
                  {t("buttons.approve")}
                </Button>
                <Button
                  color="error"
                  variant="contained"
                  onClick={handleActionClickOnReject}
                >
                  {t("buttons.reject")}
                </Button> */}
              </DialogActions>
            </Grid>
          </Grid>
        ) : (
          ""
        )}

        {/* {loginUser?.userId === workData.createBy &&
          (journeySteps.find((ele: any) => ele.step === "DrugProductOrderApproval")
            ?.status === 10 || journeySteps.find((ele: any) => ele.step === "DrugProductOrderApproval")
              ?.status === 20) ? (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <DialogActions>
                <Button
                  onClick={handleActionClickOnComment}
                  color="primary"
                  variant="contained"
                >
                  Withdraw
                </Button>

              </DialogActions>
            </Grid>
          </Grid>
        ) : (
          ""
        )} */}
      </div>

      <Dialog
        open={openCommentPopup}
        onClose={handleCloseCommentPopup}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Comment</DialogTitle>

        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            id="comments"
            label="Comments"
            type="text"
            fullWidth
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseCommentPopup}
            className="commentButton"
            // variant="contained"
            // color="secondary"
          >
            {t("buttons.close")}
          </Button>
          <Button
            onClick={handleSaveOnComment}
            className="saveButton"
            // variant="contained"
            // color="primary"
          >
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openPopup}
        onClose={handleClosePopup}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Approve</DialogTitle>

        <DialogContent>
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
          <TextField
            autoFocus
            margin="dense"
            id="comments"
            label="Comments"
            type="text"
            fullWidth
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleClosePopup}
            className="cancelButton"
            // variant="contained"
            // color="secondary"
          >
            {t("buttons.close")}
          </Button>
          <Button
            onClick={handleSaveOnApprove}
            className="saveButton"
            // variant="contained"
            // color="primary"
          >
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openRejectPopup}
        onClose={handleCloseRejectPopup}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{dialogType}</DialogTitle>
        <DialogContent>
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
          <TextField
            autoFocus
            margin="dense"
            id="comments"
            label="Comments"
            type="text"
            fullWidth
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseRejectPopup}
            className="cancelButton"
            // variant="contained"
            // color="secondary"
          >
            {t("buttons.close")}
          </Button>
          <Button
            onClick={handleSaveOnReject}
            className="saveButton"
            // variant="contained"
            // color="primary"
          >
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={openSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Comment Added Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openwithdrawSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Withdrawn Successfully"}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ApproveDrugOrder;
