"use client"
import React, { useEffect, useState } from 'react';
import { Alert, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, Snackbar, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { DataGrid, GridToolbarColumnsButton, GridToolbarContainer, GridToolbarDensitySelector, GridToolbarExport, GridToolbarFilterButton } from '@mui/x-data-grid';
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import { useDataGridLocale } from '../../utils/dataGridLocale';
import {CustomToolbarBase} from "../../components/CustomToolbarBase";
import ActionButton from "@/app/components/ActionButton";
import { Check, Close } from '@mui/icons-material';


const ThearpyAccess = (params: any) => {

  const paramsData = params.params.slug;
  const router = useRouter();
  const { t } = useTranslation();
  const localeText = useDataGridLocale();
  const [loading, setLoading] = useState(false);
  const [commentslist, setCommentsList] = useState([])
  const [errorMessage, setErrorMessage] = useState('');
  const [comments, setComments] = useState('');
  const [approve, setApprove] = useState("");
  const [user, setUser] = useState({
    userId: "",
    organizationId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [therapyData, setTherapyData] = useState<any>({
    name: "",
    ownerOrgId: "",
    phase: "",
    status: "",
    therapyId: "",
    modalitySubType: "",
  });
  const [workData, setWorkData] = useState<any>({
    name: "",
    userId: "",
    taskStatus: "",
    description: "",
  });

  const [openPopup, setOpenPopup] = useState(false);
  const [openPopupForComment, setOpenPopupForComment] = useState(false);
  const [openPopupForReject, setOpenPopupForReject] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState(false);
  const [loginUser, setloginUser] = useState<any>(null);

  const allColumns = [
    {
      field: "commentId",
      headerName: t("comments.commentId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "comments",
      headerName: t("comments.comments"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "createBy",
      headerName: t("comments.createBy"),
      flex: 0.15,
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
  };

  const handleApproveClick = (task: any) => {
    setApprove("approve");
    setOpenPopup(true);
  };
  const handleCommentClick = (task: any) => {
    setApprove("comment");
    setOpenPopupForComment(true);
  };
  const handleRejectClick = (task: any) => {
    setApprove("reject");
    setOpenPopupForReject(true);
  };

  const handleCancel = () => {
    router.push("/worklist");
  };
  const handleClosePopup = () => {
    setOpenPopup(false);
    setComments("");
  };

  const handleCloseCommentPopup = () => {
    setOpenPopupForComment(false);
    setComments("");
  };

  const handleCloseRejectPopup = () => {
    setOpenPopupForReject(false);
    setComments("");
  };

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
    const getUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}user/${paramsData[0]}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setLoading(false);
            setUser(data.user);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setLoading(false);
            setErrorMessage(errorData.error || "An error occured");
            // Handle other HTTP errors
            console.error("Failed to fetch user:", response.statusText);
          }
        }
      } catch (error) {
        setLoading(false);
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (paramsData[0]) {
      getUserData();
    }
  }, [router, paramsData]);

  useEffect(() => {
    const getTherapyData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}therapy/${paramsData[1]}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setLoading(false);
            setTherapyData(data.therapy[0]);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setLoading(false);
            setErrorMessage(errorData.error || "An error occured");
            // Handle other HTTP errors
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setLoading(false);
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (paramsData[1]) {
      getTherapyData();
    }
  }, [router, paramsData]);
  useEffect(() => {
    const getWorkData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}worktasks/${paramsData[2]}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setWorkData(data.user);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            // Handle other HTTP errors
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setLoading(false);
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (paramsData[2]) {
      getWorkData();
    }
  }, [router, paramsData]);

  useEffect(() => {
    const getCommentByWorkId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}comments/${paramsData[2]}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            setLoading(false);
            const data = await response.json();
            setCommentsList(data.comment);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            const errorData = await response.json();
            setErrorMessage(errorData.message || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getCommentByWorkId();
  }, [router, paramsData]);

  const handleSave = async () => {
    let payload = {
      comments,
      status: approve,
      therapyId: paramsData[1],
      createBy: loginUser.userId,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}worktasks/status/${paramsData[2]}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          const data = await response.json();
          setOpenSnackbar(true);
          setSnackbarMessage(data?.message);
          setComments("");
          router.push("/worklist");
          setLoading(false);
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
      setLoading(false);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
    handleClosePopup();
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
      <Typography
        variant="h6"
        gutterBottom
        sx={{ paddingLeft: "13px", paddingRight: "13px", marginBottom: "2rem" }}
      >
        {" "}
        User Info
      </Typography>

      {/* User Details */}

      <Grid container spacing={2} className="pageContainer">
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="userId"
            className="readonly"
            label={t("users.userId")}
            size="small"
            fullWidth
            value={user.userId}
            inputProps={{ readOnly: true }}
          />
        </Grid>

        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="organizationId"
            className="readonly"
            label={t("users.organization")}
            size="small"
            fullWidth
            value={user.organizationId}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="name"
            className="readonly"
            label={t("users.firstName")}
            size="small"
            fullWidth
            value={user.firstName}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="lastName"
            className="readonly"
            label={t("users.lastName")}
            size="small"
            fullWidth
            value={user.lastName}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="email"
            className="readonly"
            label={t("users.email")}
            size="small"
            fullWidth
            value={user.email}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="phone"
            className="readonly"
            label={t("users.phone")}
            size="small"
            fullWidth
            value={user.phone}
            inputProps={{ readOnly: true }}
          />
        </Grid>
      </Grid>

      {/* Therapy Details */}

      <Typography
        variant="h6"
        gutterBottom
        style={{
          marginTop: "1rem",
          paddingLeft: "13px",
          paddingRight: "13px",
          marginBottom: "2rem",
        }}
      >
        {" "}
        Therapy Info
      </Typography>

      <Grid container spacing={2} className="pageContainer">
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="therapyId"
            className="readonly"
            label={t("therapy.therapyId")}
            size="small"
            fullWidth
            value={therapyData?.therapyId}
            inputProps={{ readOnly: true }}
          />
        </Grid>

        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="name"
            className="readonly"
            label={t("therapy.name")}
            size="small"
            fullWidth
            value={therapyData?.name}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="ownerOrgId"
            className="readonly"
            label={t("therapy.ownerOrgId")}
            size="small"
            fullWidth
            value={therapyData?.ownerOrgId}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="phase"
            className="readonly"
            label={t("therapy.Phase")}
            size="small"
            fullWidth
            value={therapyData?.phase}
            inputProps={{ readOnly: true }}
          />
        </Grid>

        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="status"
            className="readonly"
            label={t("therapy.status")}
            size="small"
            fullWidth
            value={therapyData?.status}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="modalitySubType"
            className="readonly"
            label={t("therapy.modalitySubType")}
            size="small"
            fullWidth
            value={therapyData?.modalitySubType}
            inputProps={{ readOnly: true }}
          />
        </Grid>
      </Grid>

      {/* Work Details */}

      <Typography
        variant="h6"
        gutterBottom
        style={{
          marginTop: "1rem",
          paddingLeft: "13px",
          paddingRight: "13px",
          marginBottom: "2rem",
        }}
      >
        {" "}
        Work Info
      </Typography>

      <Grid container spacing={2} className="pageContainer">
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="name"
            className="readonly"
            label={t("workList.name")}
            size="small"
            fullWidth
            value={workData?.name}
            inputProps={{ readOnly: true }}
          />
        </Grid>

        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="userId"
            label={t("users.userId")}
            className="readonly"
            size="small"
            fullWidth
            value={workData?.userId}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="taskStatus"
            className="readonly"
            label={t("workList.status")}
            size="small"
            fullWidth
            value={workData?.taskStatus}
            inputProps={{ readOnly: true }}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="description"
            className="readonly"
            label={t("workList.description")}
            size="small"
            fullWidth
            value={workData?.description}
            inputProps={{ readOnly: true }}
          />
        </Grid>
      </Grid>

      {/* Comments */}
      <div
        style={{
          marginTop: "8px",
          paddingLeft: "13px",
          paddingRight: "13px",
          marginBottom: "2rem",
        }}
      >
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
                className='cancelButton'
                // variant="outlined" size="large" 
                onClick={handleCancel}>
                {t("common.cancel")}
              </Button>
              <Button
                onClick={handleCommentClick}
                // color="primary"
                // variant="contained"
                className='commentButton'
              >
                {t("buttons.comment")}
              </Button>
              <ActionButton 
                  onClick={()=>handleApproveClick(null)}
                  text={t("buttons.approve")}
                  icon={Check}
                  iconBackgroundColor="#3eB65E"
                  sx={{borderColor:"#3eB65E", marginRight:"8px"}}
              />
              <ActionButton
                    onClick={()=>handleRejectClick(null)}
                    text={t("buttons.reject")}
                    icon={Close}
                    iconBackgroundColor="#D64040"
                    sx={{borderColor:"#D64040", marginRight:"8px"}}
              />
              {/* <Button
                onClick={handleApproveClick}
                className='approveButton'
                // color="success"
                // variant="contained"
              >
                {t("buttons.approve")}
              </Button>
              <Button
                onClick={handleRejectClick}
                // color="error"
                // variant="contained"
                className='rejectButton'
              >
                {t("buttons.reject")}
              </Button> */}
            </DialogActions>
          </Grid>
        </Grid>
      </div>
      {/* Dialog box for Approve */}
      <Dialog
        open={openPopup}
        onClose={handleClosePopup}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Approve</DialogTitle>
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
            onClick={handleClosePopup}
            // variant="contained"
            // color="secondary"
            className='cancelButton'
          >
            {t("buttons.close")}
          </Button>
          <Button onClick={handleSave} 
            className='saveButton'
            // variant="contained" color="primary"
            >
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Dialog box for comment */}
      <Dialog
        open={openPopupForComment}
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
            variant="contained"
            color="secondary"
          >
            {t("buttons.close")}
          </Button>
          <Button onClick={handleSave} 
            className='saveButton'
            // variant="contained" color="primary"
            >
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog box for rejct */}
      <Dialog
        open={openPopupForReject}
        onClose={handleCloseRejectPopup}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Reject</DialogTitle>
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
            onClick={handleCloseRejectPopup}
            // variant="contained"
            // color="secondary"
            className='cancelButton'
          >
            {t("buttons.close")}
          </Button>
          <Button onClick={handleSave} 
            className='saveButton'
            // variant="contained" color="primary"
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
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
}

export default ThearpyAccess