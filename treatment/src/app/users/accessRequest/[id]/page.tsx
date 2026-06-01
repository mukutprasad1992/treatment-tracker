"use client"
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid, IconButton, InputLabel, MenuItem, Select, Snackbar, TextField, Tooltip, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'next-i18next';
import AddIcon from '@mui/icons-material/Add';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { SettingsBackupRestoreOutlined } from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { dateFormat } from "@/app/utils/utils";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const AccessRequest = (params: any) => {
  const [userId, setUserId] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [isActive, setIsActive] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const { t } = useTranslation();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [therapyId, setTherapyId] = useState<string>("");
  const [justification, setJustification] = useState("");
  const [therapylist, setTherapyList] = useState<any[]>([]);
  const [therapyByOrgId, setTherapyByOrgId] = useState<any>([]);
  const [therapyByUserList, setTherapyByUserList] = useState<any>([]);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openRevertSnackbar, setOpenRevertSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [openRevert, setOpenRevert] = useState(false);
  const [therapytorevert, setTherapyToRevert] = useState("");
  const [loading, setLoading] = useState(false);

  const columns = [
    {
      field: "therapyId",
      headerName: t("therapy.ID"),
      flex: 0.133,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "name",
      headerName: t("therapy.name"),
      flex: 0.133,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "status",
      headerName: t("therapy.accessRequestStatus"),
      flex: 0.153,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "phase",
      headerName: t("therapy.Phase"),
      flex: 0.143,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return params.value
          ? t(`common.meta.therapyPhase.${params.value}`)
          : "-";
      },
    },
    {
      field: "startDate",
      headerName: t("therapy.startDate"),
      flex: 0.133,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return params.value ? dateFormat(new Date(params.value)) : "";
      },
    },
    {
      field: "endDate",
      headerName: t("therapy.endDate"),
      flex: 0.143,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return params.value ? dateFormat(new Date(params.value)) : "";
      },
    },
    {
      field: "approver", 
      headerName: t("users.approver"),
      flex: 0.143,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "Revoke",
      headerName: t("users.action"),
      flex: 0.143,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (
        <Grid container spacing={0}>
          <Grid item>
            {params.row.status !== "revoked" &&
              params.row.status !== "rejected" && (
                <Tooltip title={t("common.revoke")}>
                  <IconButton
                    onClick={() => {
                      setOpenRevert(true);
                      setTherapyToRevert(params.row.therapyId);
                    }}
                  >
                    <SettingsBackupRestoreOutlined />
                  </IconButton>
                </Tooltip>
              )}
          </Grid>
        </Grid>
      ),
    },
  ];

  useEffect(() => {
    const getUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}user/${params.params.id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setUserId(data.user.userId);
            setOrganizationId(data.user.organizationId);
            setFirstName(data.user.firstName);
            setLastName(data.user.lastName);
            setEmail(data.user.email);
            setPhone(data.user.phone);
            setIsActive(data.user.isActive);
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
    getUserData();
  }, [router, params.params.id]);

  useEffect(() => {
    const getTherapyList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}therapy/list`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setTherapyList(data.therapylist);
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
    getTherapyList();
  }, [router]);
  useEffect(() => {
    const getTherapyByOrgIdList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}access-requests`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setTherapyByOrgId(data.therapylist);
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
    if (organizationId) {
      getTherapyByOrgIdList();
    }
  }, [router, organizationId]);

  useEffect(() => {
    const getTherapyByUserId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}access-requests/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setTherapyByUserList(data.user);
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
    getTherapyByUserId();
  }, [router, params.params.id, openSnackbar, openRevertSnackbar]);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setOpenRevert(false);
    setErrorMessage("");
  };
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setOpenRevertSnackbar(false);
  };
  function generateRandom() {
    let length = 8,
      charset =
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
      retVal = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
      retVal += charset.charAt(Math.floor(Math.random() * n));
    }
    return retVal;
  }
  const saveTherapy = async () => {
    const therapy = {
      userId: params.params.id,
      therapyId: therapyId,
      justification,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true)
        const response = await fetch(`${baseUrl}access-requests`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(therapy),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setOpen(false);
          setTherapyId("");
          setJustification("");
          router.push(`/users/accessRequest/${params.params.id}`);
          setLoading(false)
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false)
          const errorData = await response.json();
          setErrorMessage(errorData.error || "Failed to fetch");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      // setLoading(false)
      setErrorMessage(error.error || "An error occurred");
      console.error("An error occurred:", error);
    }
  };

  const revokeTherapy = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const payload = {
          therapyId: therapytorevert,
          userId: userId,
        };
        const response = await fetch(
          `${baseUrl}access-requests/revokeTherapy`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          setOpenRevertSnackbar(true);
          setOpenRevert(false);
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occured");
        }
      }
    } catch (error) {
      setErrorMessage("Failed to fetch");
      console.log(error);
    }
  };

  return (
    <>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            {t("users.therapyManagement")}
          </Typography>
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="userId"
            className="readonly"
            size="small"
            label={t("users.userId")}
            fullWidth
            value={userId}
            inputProps={{ readOnly: true }}
            onChange={(e) => {
              setUserId(e.target.value);
            }}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="organizationId"
            className="readonly"
            size="small"
            label={t("organization.organizationId")}
            fullWidth
            value={organizationId}
            inputProps={{ readOnly: true }}
            onChange={(e) => {
              setOrganizationId(e.target.value);
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="isActive"
            className="readonly"
            size="small"
            label={t("users.isActive")}
            fullWidth
            value={isActive ? "Yes" : "No"}
            inputProps={{ readOnly: true }}
            onChange={(e) => {
              setIsActive(e.target.value);
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="firstName"
            className="readonly"
            size="small"
            label={t("users.firstName")}
            fullWidth
            value={firstName}
            inputProps={{ readOnly: true }}
            onChange={(e) => {
              setFirstName(e.target.value);
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="lastName"
            className="readonly"
            size="small"
            label={t("users.lastName")}
            fullWidth
            value={lastName}
            inputProps={{ readOnly: true }}
            onChange={(e) => {
              setLastName(e.target.value);
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="phone"
            size="small"
            className="readonly"
            label={t("users.phone")}
            fullWidth
            value={phone}
            inputProps={{ readOnly: true }}
            onChange={(e) => {
              setPhone(e.target.value);
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="email"
            size="small"
            className="readonly"
            label={t("users.email")}
            fullWidth
            value={email}
            inputProps={{ readOnly: true }}
            onChange={(e) => {
              setEmail(e.target.value);
            }}
          />
        </Grid>
      </Grid>

      <h4>{t("users.accessibleTherapies")}</h4>

      <div style={{ height: 400, width: "100%", marginTop: "3px" }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleClickOpen}
        >
          {t("users.requestAccess")}
        </Button>

        <div style={{ marginTop: "1rem" }}>
          <DataGrid
            rows={therapyByUserList}
            columns={columns}
            columnHeaderHeight={40}
            rowHeight={40}
            slots={{
              toolbar: GridToolbar,
            }}
            slotProps={{
              pagination: {
                labelRowsPerPage: t("common.rowsPerPage"),
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from}-${to} ${t("common.of")} ${count}`,
              },
            }}
            getRowId={(row: any) => generateRandom()}
            sx={{
              "& .super-app-theme--header": {
                backgroundColor: "#D5D4D4",
                color: "black",
              },
            }}
          />
        </div>
      </div>

      <Dialog open={open} onClose={handleClose} fullWidth={true} maxWidth="sm">
        <DialogTitle>Request Access to Therapies</DialogTitle>
        <DialogContent>
          {errorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"} display="inline-block">
                <Alert severity="error">{errorMessage}</Alert>
              </Box>
            </Grid>
          )}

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
          <Grid container spacing={2}>
            <Grid item xs={9}>
              <FormControl fullWidth margin="dense" size="small">
                <InputLabel id="therapyId">{t("therapy.therapyId")}</InputLabel>
                <Select
                  labelId="therapyId"
                  id="therapyId"
                  value={therapyId}
                  onChange={(e) => setTherapyId(e.target.value)}
                  label={t("therapy.therapyId")}
                >
                  {therapyByOrgId
                    .filter(
                      (therapy: any) =>
                        !therapyByUserList.some(
                          (userTherapy: any) =>
                            userTherapy.therapyId === therapy.therapyId &&
                            userTherapy.status !== "revoked" &&
                            userTherapy.status !== "rejected"
                        )
                    )
                    .map((therapy: any) => (
                      <MenuItem
                        key={therapy.therapyId}
                        value={therapy.therapyId}
                      >
                        {therapy.therapyId}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={9}>
              <TextField
                margin="dense"
                id="justification"
                size="small"
                label={t("therapy.justification")}
                fullWidth
                value={justification}
                onChange={(e) => {
                  setJustification(e.target.value);
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} 
            className='cancelButton'
            // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>

          <Button onClick={saveTherapy} 
            className='saveButton'
            // color="primary" variant="contained"
          >
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* for revert */}
      <Dialog
        open={openRevert}
        onClose={handleClose}
        fullWidth={true}
        maxWidth="sm"
      >
        <DialogTitle>Revoke the therapy access</DialogTitle>
        <DialogContent>
          Are you sure want to revoke the therapy <b>{therapytorevert}</b> for
          the user <b>{userId}?</b>.
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} 
            className='cancelButton'
            // variant="outlined" size="large"
            >
            {t("common.cancel")}
          </Button>

          <Button onClick={revokeTherapy} 
            className='saveButton'
            // color="primary" variant="contained"
          >
            {t("common.revoke")}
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
          {"The user has been saved successfully..!"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openRevertSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"The therapy has been revoked successfully..!"}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AccessRequest;
