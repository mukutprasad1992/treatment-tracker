"use client"
import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'next-i18next';
import { useRouter, } from 'next/navigation'
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { Box, Checkbox, CircularProgress, Tooltip } from '@mui/material';
import { CheckCircleOutline, HighlightOff } from '@mui/icons-material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useDataGridLocale } from '../../utils/dataGridLocale'

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const initialRows = [
    { id: 1, readonlyaccess: true, fullaccess: false, resourceId: 'User' },
];

const AddRole = () => {
    const [roleId, setRoleId] = useState('');
    const [description, setDescription] = useState('');
    const [openSnackbar, setOpenSnackbar] = useState(false);

    const { t } = useTranslation();
    const localeText = useDataGridLocale();

    const router = useRouter()
    const [checkboxRows, setCheckboxRows] = useState<any[]>([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [isUniqueId, setIsUniqueId] = useState(false);
    const [isApiCalled, setIsApiCalled] = useState(false);
    const [errors, setErrors] = useState({
        roleId: '',
        description: '',

    });

    const validateFields = () => {
        const newErrors: any = {};
        let isValid = true;

        if (!roleId.trim()) {
            newErrors.roleId = 'Role ID is required';
            isValid = false;
        }
        if (!description.trim()) {
            newErrors.description = 'Description is required';
            isValid = false;
        }


        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async () => {
        if (!validateFields()) {
            return;
        }

        const isUniqueId = await handleDuplicateId();
        if (!isUniqueId) {
            return;
        }

        const permission = checkboxRows.map(row => {
            const action = row.fullaccess ? "full" : (row.readonlyaccess ? "readonly" : "none");
            return action !== 'none' ? { resourceId: row.resourceId, action } : null;
        }).filter(Boolean);

        const RoleData = {
            roleId,
            description,
            permission
        };

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
            } else {
                setLoading(true)
                const response = await fetch(`${baseUrl}roles/addrole`, {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    method: "POST",
                    body: JSON.stringify(RoleData),
                });

                if (response.ok) {
                    setOpenSnackbar(true);
                    setLoading(false)
                    router.push("/roles");

                } else if (response.status === 401) {
                    router.push("/login");
                } else {
                    const errorData = await response.json();
                    setErrorMessage(errorData.error || "An error occurred");
                    setLoading(false)
                    console.error("An error occurred:", errorData);
                }
            }
        } catch (error: any) {
            setErrorMessage(error.message || "Failed to fetch");
            setLoading(false)
            console.error("An error occurred:", error);
        }

    };

    const handleCancel = async () => {
        router.push("/roles");
    }

    const handleCheckboxChange = (id: number, field: 'readonlyaccess' | 'fullaccess') => {
        setCheckboxRows(prevRows =>
            prevRows.map(row => {
                if (row.id === id) {
                    return {
                        ...row,
                        readonlyaccess: field === 'readonlyaccess' ? !row.readonlyaccess : false,
                        fullaccess: field === 'fullaccess' ? !row.fullaccess : false
                    };
                }
                return row;
            })
        );
    };



    const handleCloseSnackbar = () => {
        setOpenSnackbar(false);
    };

    const handleDuplicateId = async () => {
        if (!roleId.trim()) {
            setErrors((prevErrors) => ({
                ...prevErrors,
                roleId: 'Role Id is required',
            }));
        }
        setIsApiCalled(false)
        if (roleId !== "") {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    setLoading(true)
                    const response = await fetch(`${baseUrl}roles/verifyid/${roleId}`, {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });
                    const data = await response.json();
                    if (response.ok) {
                        setIsApiCalled(true)
                        setIsUniqueId(!data.isDuplicate);
                        setLoading(false);
                        return !data.isDuplicate;
                    } else if (response.status === 401) {
                        router.push("/login");
                        return false;
                    } else {
                        setIsApiCalled(true)
                        setLoading(false)
                        const errorData = await response.json();
                        setErrorMessage(errorData.error || "An error occurred");
                        console.error("An error occurred:", errorData);
                        return false;
                    }
                }
            } catch (error: any) {
                setLoading(false)
                setErrorMessage(error.error || "Failed to fetch");
                console.error("An error occurred:", error);
                return false;
            }
        }
        return false;
    };

    const columnsForRole: GridColDef[] = [
        { field: 'id', headerName: t("role.id") as string, width: 90, headerClassName: 'super-app-theme--header' },
        {
            field: 'readonlyaccess',
            headerName: t("role.readOnly") as string,
            flex: 0.15,
            headerClassName: 'super-app-theme--header',
            renderCell: (params) => (
                <Checkbox
                    checked={params.row.readonlyaccess}
                    onChange={() => handleCheckboxChange(params.row.id, 'readonlyaccess')}
                />
            ),
        },
        {
            field: 'fullaccess',
            headerName: t("role.fullAccess") as string,
            flex: 0.15,
            headerClassName: 'super-app-theme--header',
            renderCell: (params) => (
                <Checkbox
                    checked={params.row.fullaccess}
                    onChange={() => handleCheckboxChange(params.row.id, 'fullaccess')}
                />
            ),
        },
        {
            field: 'resourceId',
            headerName: t("role.resourceId") as string,
            flex: 0.15,
            headerClassName: 'super-app-theme--header'
        },
        {
            field: 'type',
            headerName: t("role.resourceType") as string,
            flex: 0.15,
            headerClassName: 'super-app-theme--header'
        },
        {
            field: 'description',
            headerName: t("role.description") as string,
            flex: 0.15,
            headerClassName: 'super-app-theme--header'
        },
    ];

    useEffect(() => {
        const getResourceList = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    const response = await fetch(`${baseUrl}resource/getresourcelist`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });
                    const data = await response.json();
                    if (response.ok) {
                        const transformedRows: any = data.resourcelist.map((resource: any, index: number) => ({
                            id: index + 1,
                            readonlyaccess: resource.action === 'readonly',
                            fullaccess: resource.action === 'full',
                            resourceId: resource.resourceId,
                            type: resource.type,
                            description: resource.description
                        }));
                        setCheckboxRows(transformedRows);
                    } else if (response.status === 401) {
                        router.push("/login");
                    } else {
                        const errorData = await response.json();
                        setErrorMessage(errorData.error || "An error occured");
                    }


                }
            } catch (error: any) {
                setErrorMessage(error.error || "Failed to fetch");
                console.error("An error occurred:", error);
            }
        };
        getResourceList();
    }, [router]);

    return (
      <>
        <div>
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
          <Grid container spacing={2} className="actionContainer">
            <Grid item xs={12}>
              <Typography variant="h4" gutterBottom>
                {t("role.addRole")}
              </Typography>
            </Grid>
            {errorMessage && (
              <Grid item xs={12}>
                <Box bgcolor={"error.light"} display="inline-block">
                  <Alert severity="error">{errorMessage}</Alert>
                </Box>
              </Grid>
            )}
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="roleId"
                size="small"
                label={t("role.roleId")}
                fullWidth
                required
                value={roleId}
                onChange={(e) => {
                  const newRoleId = e.target.value;
                  setRoleId(newRoleId);
                  if (errors.roleId) {
                    if (newRoleId.trim()) {
                      setErrors((prevErrors) => ({
                        ...prevErrors,
                        roleId: "",
                      }));
                    }
                  }
                }}
                error={Boolean(errors.roleId)}
                helperText={errors.roleId}
                onBlur={handleDuplicateId}
                InputProps={{
                  endAdornment:
                    roleId && isApiCalled ? (
                      isUniqueId ? (
                        <CheckCircleOutline color="success" />
                      ) : (
                        <Tooltip title={t("common.idalreadyexists")}>
                          <HighlightOff color="error" />
                        </Tooltip>
                      )
                    ) : null,
                }}
              />
            </Grid>
            <Grid item xs={8}>
              <TextField
                margin="dense"
                id="Description"
                label={t("role.description")}
                size="small"
                required
                fullWidth
                value={description}
                onChange={(e) => {
                  const newDescription = e.target.value;
                  setDescription(newDescription);
                  if (errors.description) {
                    if (newDescription.trim()) {
                      setErrors((prevErrors) => ({
                        ...prevErrors,
                        description: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!description.trim()) {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      description: "Description is required",
                    }));
                  }
                }}
                error={Boolean(errors.description)}
                helperText={errors.description}
              />
            </Grid>
          </Grid>
        </div>

        <div>
          <h3>Access</h3>
          <DataGrid
            rows={checkboxRows}
            columns={columnsForRole}
            columnHeaderHeight={40}
            rowHeight={40}
            getRowId={(row) => row.id}
            sx={{
              "& .super-app-theme--header": {
                backgroundColor: "#D5D4D4",
                color: "black",
              },
            }}
            localeText={localeText}
            slotProps={{
              pagination: {
                labelRowsPerPage: t("common.rowsPerPage"),
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from}-${to} ${t("common.of")} ${count}`,
              },
            }}
          />
        </div>

        <div style={{ marginTop: "2rem" }}>
          <DialogActions>
            <Button
              className="cancelButton" // variant="outlined" size="large"
              onClick={() => handleCancel()}
            >
              {t("role.cancel")}
            </Button>
            <Button
              className="submitButton" // variant="contained" color="primary"
              onClick={() => handleSubmit()}
            >
              {t("role.save")}
            </Button>
          </DialogActions>
        </div>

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
            {"Role Added Successfully"}
          </Alert>
        </Snackbar>
      </>
    );
};

export default AddRole;
