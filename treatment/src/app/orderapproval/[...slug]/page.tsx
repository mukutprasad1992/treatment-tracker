"use client";
import {
  Accordion,
  AccordionSummary,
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
  Divider,
  AccordionDetails,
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
import { useDataGridLocale } from "../../utils/dataGridLocale";
import { ArrowDropDownIcon } from "@mui/x-date-pickers";
import {CustomToolbarBase} from "../../components/CustomToolbarBase";
import ActionButton from "@/app/components/ActionButton";
import { Check } from "@mui/icons-material";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const OrderApproval = (params: any) => {
  const paramsData = params.params.slug;
  const router = useRouter();
  const [commentslist, setCommentsList] = useState([]);

  const { t } = useTranslation();
  const localeText = useDataGridLocale();

  const [totalDataCount, setTotalDataCount] = useState<any>(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 5,
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [workErrorMessage, setWorkErrorMessage] = useState("");
  const [userErrorMessage, setUserErrorMessage] = useState("");
  const [treatmentOrdererrorMessage, setTreatmentOrderErrorMessage] =
    useState("");
  const [treatmentId, setTreatmentId] = useState("");
  const [comments, setComments] = useState("");
  const [approve, setApprove] = useState(false);
  const [loginUser, setloginUser] = useState<any>(null);
  const [patientId, setPatientId] = useState("");
  const [patientData, setPatientData] = useState<any>([]);
  const [isApproveCheckbox, setIsApproveCheckbox] = useState(false);
  const [hcpOrgId, setHcpOrgId] = useState<any>("");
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

  const [openPopup, setOpenPopup] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const allColumns = [
    {
      field: "comments",
      headerName: t("comments.comments"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "createAt",
      headerName: t("comments.createAt"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const date = new Date(params.value);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        const formattedDate = `${day}/${month}/${year}`;
        return formattedDate;
      },
    },
    {
      field: "createBy",
      headerName: t("comments.createBy"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
  ];

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={()=>{}} hasPreference={false}/>;
  }; 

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
  };

  const handleCancel = () => {
    router.push("/worklist");
  };

  useEffect(() => {
    const getUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}user/${paramsData[0]}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setUserErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setUserErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (paramsData[0]) {
      getUserData();
    }
  }, [router, paramsData]);

  useEffect(() => {
    const getOrderData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}order/treatment/order/${paramsData[1]}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setOrderData(data.orderAndTreatment[0]);
            setTreatmentId(data.orderAndTreatment[0].treatmentId);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            console.log(errorData);

            setTreatmentOrderErrorMessage(
              errorData.error || "An error occurred"
            );
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        console.log(error);

        setTreatmentOrderErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (paramsData[2]) {
      getOrderData();
    }
  }, [router, paramsData]);

  useEffect(() => {
    const getWorkData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}worktasks/${paramsData[2]}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setWorkData(data.user);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setWorkErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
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
  }, [router, paramsData]);

  useEffect(() => {
    const getTreatmentData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}treatment/${treatmentId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setPatientId(data.treatment[0].patientId);
            setHcpOrgId(data.treatment[0].organizationId);
            setTreatmentData(data.treatment[0]);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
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

    if (treatmentId) {
      getTreatmentData();
    }
  }, [router, params.params.id, treatmentId]);

  useEffect(() => {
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
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getCommentByWorkId();
  }, [router, paramsData]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const user: any = localStorage.getItem("user");
        if (user) {
          setloginUser(JSON.parse(user));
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
        setErrorMessage(error.message || "Failed to fetch");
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
            setErrorMessage(errorData.error || "An error occured");
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
  }, [router]);

  const formatDateWithDayjs = (date: any) => {
    const formattedDate = dayjs(date).format("MM/DD/YY");
    return formattedDate;
  };

  const handleActionClickOnComment = () => {
    setIsApproveCheckbox(false);
    setOpenPopup(true);
  };

  const handleActionClickOnApprove = () => {
    setIsApproveCheckbox(true);
    setOpenPopup(true);
  };

  const handleClosePopup = () => {
    setOpenPopup(false);
    setComments("");
  };

  const formatDate = (date: any) => {
    const month = String(date.$d.getMonth() + 1).padStart(2, "0");
    const day = String(date.$d.getDate()).padStart(2, "0");
    const year = date.$d.getFullYear();

    return `${year}-${month}-${day}`;
  };

  const handleSave = async () => {
    let payload = {
      orderId: paramsData[1],
      workId: paramsData[2],
      comments: comments,
      approved: approve,
      createBy: loginUser.userId,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        // setLoading(true)
        const response = await fetch(`${baseUrl}comments/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          // setApiCalled(true)
          setOpenSnackbar(true);
          setComments("");
          router.push("/worklist");
          // setLoading(false)
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          // setLoading(false)
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      // setLoading(false)
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }

    handleClosePopup();
  };

  return (
    <>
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

      <Typography variant="h6" gutterBottom mt={2} mb={2}>
        {" "}
        Treatment Info
      </Typography>

      <Accordion>
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Grid
            container
            spacing={1}
            style={{ marginTop: "-2px" }}
            sx={{ paddingLeft: 1.5 }}
          >
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Treatment.treatmentId")}</strong> : {treatmentId}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Treatment.TherapyName")}</strong> :{" "}
                {treatmentData.name}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("therapy.organizationId")} </strong> :{" "}
                {user.organizationId}
              </Typography>
            </Grid>
          </Grid>
        </AccordionSummary>
        <AccordionDetails>
          <Divider sx={{ my: "20px", color: "grey" }} />
          <Grid
            container
            spacing={2}
            style={{ marginTop: "7px" }}
            className="actionContainer"
          >
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Treatment.subjectId")}</strong> :{" "}
                {treatmentData.subjectId}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Treatment.EnrollmentDate")} </strong> :{" -"}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Treatment.patientId")} </strong>:{" "}
                {treatmentData.patientId}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Patient.firstname")} </strong> :{" "}
                {patientData?.firstname}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Patient.lastname")} </strong> :{" "}
                {patientData?.lastname}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Patient.birthday")} </strong> :{" "}
                {patientData?.birthday
                  ? formatDateWithDayjs(patientData?.birthday)
                  : "-"}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Patient.medicalId")} </strong> :{" "}
                {patientData?.medicalId}
              </Typography>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      <Typography variant="h6" gutterBottom mt={2} mb={2}>
        {" "}
        User Info
      </Typography>

      {/* User Details */}

      {userErrorMessage && (
        <Grid item xs={12}>
          <Box bgcolor={"error.light"}>
            <Alert severity="error">{userErrorMessage}</Alert>
          </Box>
        </Grid>
      )}
      <Accordion>
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Grid
            container
            spacing={1}
            style={{ marginTop: "-2px" }}
            sx={{ paddingLeft: 1.5 }}
          >
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("users.userId")} </strong>: {user.userId}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("users.organization")} </strong>:{" "}
                {user.organizationId}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("users.firstName")} </strong>: {user.firstName}
              </Typography>
            </Grid>
          </Grid>
        </AccordionSummary>
        <AccordionDetails>
          <Divider sx={{ my: "20px", color: "grey" }} />
          <Grid
            container
            spacing={2}
            style={{ marginTop: "7px" }}
            className="actionContainer"
          >
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("users.lastName")} </strong>: {user.lastName}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("users.email")} </strong>: {user.email}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("users.phone")} </strong>: {user.phone}
              </Typography>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>

      {/* Order Details */}

      <Typography variant="h6" gutterBottom mt={2} mb={2}>
        Drug Order And Sample Info
      </Typography>
      {treatmentOrdererrorMessage && (
        <Grid container spacing={2} p={2} sx={{ backgroundColor: "white", borderRadius: 2 }}>
          <Grid item xs={12}>
            <Box bgcolor={"error.light"}>
              <Alert severity="error">{treatmentOrdererrorMessage}</Alert>
            </Box>
          </Grid>
        </Grid>
      )}

      <Accordion defaultExpanded={true}>
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <Grid container spacing={1} style={{ marginTop: "-2px" }} sx={{ paddingLeft: 1.5 }}>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.orderId")} </strong>: {order?.orderId}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.orderDate")} </strong>: {formatDateWithDayjs(order?.orderDate)}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.status")} </strong>: {order?.orderStatus}
              </Typography>
            </Grid>
          </Grid>
        </AccordionSummary>
        <AccordionDetails>
          <Divider sx={{ my: "20px", color: "grey" }} />
          <Grid container spacing={2} style={{ marginTop: "7px" }} className="actionContainer">
            {/* Drug Order Info */}
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.coiNumber")} </strong>: {order?.coiNumber}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.targetInfusionDate")} </strong>:{" "}
                {order?.targetCompletionDate ? formatDateWithDayjs(order?.targetCompletionDate) : "-"}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.estimatedDrugDeliveryDate")} </strong>:{" "}
                {order?.actualProductArrivalDate ? formatDateWithDayjs(order?.actualProductArrivalDate) : "-"}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Treatment.DrugName")} </strong>: {order?.productName ? order?.productName : "-"}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.manufacturer")} </strong>: {order?.manufacturer}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("order.batchId")} </strong>: {order?.batchId}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("Treatment.OrderLastUpdatedAt")} </strong>:{" "}
                {order?.lastUpdateAt ? formatDateWithDayjs(order?.lastUpdateAt) : "-"}
              </Typography>
            </Grid>
          </Grid>

          <Divider sx={{ my: "20px", color: "grey" }} />
          
          {/* Sample Info */}
          <Typography variant="h6" gutterBottom mt={5} mb={2} sx={{ paddingLeft: 2 }}>
            Sample Info
          </Typography>
          {workErrorMessage && (
            <Grid item xs={12} sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>
                {t("SampleInfo.SampleInfo")}
              </Typography>
            </Grid>
          )}
          <Grid container spacing={2} sx={{ paddingLeft: 2 }}>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("SampleInfo.SampleType")} </strong>: {order?.sampleType ? order?.sampleType : "-"}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("SampleInfo.CollectionSite")} </strong>:{" "}
                {sitelist?.find((ele: any) => ele.siteId === order?.collectionSiteId)?.siteName || "-"}
              </Typography>
            </Grid>
            <Grid item xs={4}>
              <Typography variant="body1">
                <strong>{t("SampleInfo.ScheduleSampleCollectionDate")} </strong>:{" "}
                {order?.scheduleCollectionDate ? formatDateWithDayjs(order?.scheduleCollectionDate) : "-"}
              </Typography>
            </Grid>
          </Grid>
        </AccordionDetails>
      </Accordion>


      {/* Comments */}
      <div style={{ marginTop: "8px" }}>
        <Typography variant="h6" gutterBottom style={{ marginTop: "1rem" }}>
          {" "}
          Comments{" "}
        </Typography>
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
              <Button 
                className="cancelButton"
                // variant="outlined" 
                onClick={handleCancel}>
              {t("common.cancel")}
              </Button>
              <Button
                onClick={handleActionClickOnComment}
                // color="primary"
                // variant="contained"
                className="commentButton"
              >
                {t("buttons.comment")}
              </Button>
              <ActionButton 
                  onClick={handleActionClickOnApprove}
                  text={t("buttons.approve")}
                  icon={Check}
                  iconBackgroundColor="#3eB65E"
                  sx={{borderColor:"#3eB65E", marginRight:"8px"}}
                />
              {/* <Button
                onClick={handleActionClickOnApprove}
                color="success"
                variant="contained"
              >
                {t("buttons.approve")}
              </Button> */}
            </DialogActions>
          </Grid>
        </Grid>
      </div>

      <Dialog
        open={openPopup}
        onClose={handleClosePopup}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Remarks</DialogTitle>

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
          {isApproveCheckbox ? (
            <FormControlLabel
              control={
                <Checkbox
                  checked={approve}
                  onChange={(e: any) => setApprove(e.target.checked)}
                  name="approve"
                  color="primary"
                />
              }
              label="Approve"
            />
          ) : (
            ""
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleClosePopup}
            // variant="contained"
            // color="secondary"
            className="cancelButton"
          >
            {t("buttons.close")}
          </Button>
          <Button onClick={handleSave}
            className="saveButton"
          //  variant="contained" color="primary"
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
    </>
  );
};

export default OrderApproval;
