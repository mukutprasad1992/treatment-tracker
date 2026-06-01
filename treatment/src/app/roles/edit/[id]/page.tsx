"use client";

import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Link from 'next/link';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'next-i18next';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { Box, Checkbox, CircularProgress } from '@mui/material';
import { useRouter } from 'next/navigation';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useDataGridLocale } from '../../../utils/dataGridLocale'
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const EditRole = (params: any) => {
    const router = useRouter();
    const [code, setCode] = useState('');
    const [description, setDescription] = useState('');
    const [codeError, setCodeError] = useState('');
    const [openSnackbar, setOpenSnackbar] = useState(false);

    const { t } = useTranslation();
    const localeText = useDataGridLocale();

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [checkboxRows, setCheckboxRows] = useState<any>([]);
    const [user, setUser] = useState<any>(null);
    const [rolesUpdated, setRolesUpdated] = useState(false);
    const [errors, setErrors] = useState({
        roleId: '',
        description: '',

    });
    const validateFields = () => {
        const newErrors: any = {};
        let isValid = true;


        if (!description.trim()) {
            newErrors.description = 'Description is required';
            isValid = false;
        }


        setErrors(newErrors);
        return isValid;
    };
    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {

                const user: any = localStorage.getItem('user');

                if (user) {
                    setUser(JSON.parse(user));
                }

            } catch (error) {
                console.error('Error accessing localStorage:', error);
            }
        }
    }, [router]);



    const generateRoute = (resourceId: any) => {
        if (resourceId === "dashboard") {
            return "/";
        }
        if (resourceId === "organizations") {
            return "/organization";
        }
        if (resourceId === "worklist") {
            return "/worklist";
        }
        if (resourceId === "roles") {
            return "/roles";
        }
        if (resourceId === "users") {
            return "/users";
        }
        if (resourceId === "therapies") {
            return "/therapy";
        }
        if (resourceId === "treatments") {
            return "/treatment";
        }
        if (resourceId === "audit_trails") {
            return "/auditTrail";
        }
        // Replace underscores with hyphens and ensure the route starts with a slash
        return `/${resourceId.replace(/_/g, '-')}`;
    };

    const transformArray = (array: any) => {
        return array.map((item: any) => {
            let action = "none";
            if (item.fullaccess) {
                action = "full";
            } else if (item.readonlyaccess) {
                action = "readonly";
            }

            return {
                resourceId: item.resourceId,
                description: item.description,
                type: item.type,
                route: generateRoute(item.resourceId),
                action: action
            };
        });
    };


    const handleUpdate = async () => {
        if (!validateFields()) {
            return;
        }

        const transformedArray = transformArray(checkboxRows).filter((val: any) => val.action != "none");
        const RoleData = {
            roleId: code,
            description,
            permissions: transformedArray
        };

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
            } else {
                setLoading(true);
                const response = await fetch(`${baseUrl}roles/edit/${code}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(RoleData),
                });

                if (response.ok) {
                    setRolesUpdated(true);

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
            console.error('An error occurred:', error);
        }
    };

    useEffect(() => {
        const getUserAccess = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    setLoading(true);
                    const user = JSON.parse(localStorage.getItem('user') ?? '{}');
                    const response = await fetch(`${baseUrl}auth/user-access/${user.userId}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        const data = await response.json();
                        const access = data.access;
                        const filter = access.filter((ele: any) => ele.type == 'page')
                        localStorage.setItem("access-roles", JSON.stringify({ access }));

                        // Debugging output to check the cookie string
                        const cookieString = `access-roles=${encodeURIComponent(
                            JSON.stringify(filter)
                        )}; path=/`;

                        document.cookie = cookieString;

                        setLoading(false);
                        setOpenSnackbar(true);
                        router.push('/roles');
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

        if (rolesUpdated) {
            getUserAccess();
        }
    }, [router, rolesUpdated]);



    const handleCloseSnackbar = () => {
        setOpenSnackbar(false);
    };

    const handleCheckboxChange = (id: number, field: 'readonlyaccess' | 'fullaccess') => {
        setCheckboxRows((prevRows: any) =>
            prevRows.map((row: any) => {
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

                    if (response.ok) {
                        await response.json();
                    } else if (response.status === 401) {
                        router.push("/login");
                    } else {
                        const errorData = await response.json();
                        setErrorMessage(errorData.error || "An error occured");
                    }

                }
            } catch (error: any) {
                console.error("An error occurred:", error);
                setErrorMessage(error.message || "Failed to fetch");
            }
        };
        getResourceList();
    }, [router]);

    useEffect(() => {
        const getRolesList = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    const response = await fetch(`${baseUrl}roles/role/${params.params.id}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });
                    const data = await response.json();

                    if (response.ok) {
                        setCode(data.role.roleId);
                        setDescription(data.role.description);

                        const transformedPermissions = data.role.permissions.map((permission: any, index: number) => ({
                            id: index + 1,
                            readonlyaccess: permission.action === 'readonly',
                            fullaccess: permission.action === 'full',
                            resourceId: permission.resourceId,
                            type: permission.type,
                            description: permission.description
                        }));

                        setCheckboxRows(transformedPermissions);
                    } else if (response.status === 401) {
                        router.push("/login");
                    } else if (response.status === 403) {
                        setErrorMessage(t("messages.http_code_403"));
                    } else {
                        const errorData = await response.json();
                        setErrorMessage(errorData.error);
                    }

                }
            } catch (error: any) {
                console.error("An error occurred:", error);
                setErrorMessage(error.message || "An error occured");
            }
        };
        getRolesList();
    }, [router, params.params.id]);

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

    return (
      <>
        <div style={{ marginTop: "1%" }}>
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
            {/* <Grid item xs={12}>
              <Typography variant="h4" gutterBottom>
                {t("role.editRole")}
              </Typography>
            </Grid> */}
            {errorMessage && (
              <Grid item xs={12}>
                <Box bgcolor={"error.light"} display="inline-block">
                  <Alert severity="error">{errorMessage}</Alert>
                </Box>
              </Grid>
            )}
            <Grid item xs={6}>
              <TextField
                autoFocus
                margin="dense"
                size="small"
                id="Code"
                label={t("role.roleId")}
                className="readonly"
                fullWidth
                inputProps={{ readOnly: true }}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                error={!!codeError}
                helperText={codeError}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                margin="dense"
                id="description"
                size="small"
                label={t("role.description")}
                fullWidth
                required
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

        <div style={{ paddingLeft: "14px", paddingRight: "14px" }}>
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
            <Link href={"/roles"}>
              <Button
                className="cancelButton"
                // variant="outlined" size="large"
              >
                {t("role.cancel")}
              </Button>
            </Link>
            <Button
              className="updateButton"
              // variant="contained" color="primary"
              onClick={handleUpdate}
            >
              {t("role.update")}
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
            Role Updated Successfully
          </Alert>
        </Snackbar>
      </>
    );
};

export default EditRole;
