"use client";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import Typography from "@mui/material/Typography";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Snackbar,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  CircularProgress,
} from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import KeyIcon from "@mui/icons-material/Key";
import PreferenceButton from "../components/PreferenceButton";
import { checkPermission } from "../utils/utils";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import EditTwoToneIcon from "@mui/icons-material/EditTwoTone";
//const dateFormat = process.env.DATE_FORMAT ?? 'MM/dd/yyyy HH:mm:ss';
import { format } from "date-fns";
import { useDataGridLocale } from "../utils/dataGridLocale";
import { dateFormat, dateTimezoneFormat } from "../utils/utils";
import { CustomToolbarBase } from "../components/CustomToolbarBase";

const defaultHeaderList = {
  userid: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  organizationId: false,
  isActive: true,
  passwordNextChange: true,
  Action: true,
  "Therapy Access": true,
  lastUpdateAt: false,
};

// function CustomToolbar({ onButtonClick }: any) {
//   return (
//     <GridToolbarContainer>
//       <GridToolbarColumnsButton />
//       <GridToolbarFilterButton />
//       <GridToolbarDensitySelector />
//       <GridToolbarExport />
//       <PreferenceButton onClick={onButtonClick} />
//     </GridToolbarContainer>
//   );
// }

export default function Users(params: any) {
  const router = useRouter();
  const [usersList, setUsersList] = useState([]);

  const { t } = useTranslation();
  const localeText = useDataGridLocale();
  const [errorMessage, setErrorMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [totalDataCount, setTotalDataCount] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [permission, setPermission] = useState("");

  const [density, setDensity] = useState<any>("standard");
  const [filterModel, setFilterModel] = useState<any>({
    items: [
      {
        field: "therapyId",
        operator: "contains",
        value: "",
      },
    ],
  });

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  const handleClosePreferenceSnackbar = () => {
    setOpenPreferenceSnackbar(false);
  };
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const handleDelete = async (userId: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const response = await fetch(`${baseUrl}user/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });

      if (response.ok) {
        setOpenSnackbar(true);
        setLoading(false);
        const updatedUsersList = usersList.filter(
          (user: any) => user.userid !== userId
        );
        setUsersList(updatedUsersList);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await response.json();
        setErrorMessage(errorData.message || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };
  const handleEditClick = (userId: any) => {
    return () => {
      router.push(`/users/edit/${userId}`);
    };
  };

  const handleAccessClick = (userId: any) => {
    return () => {
      router.push(`/users/accessRequest/${userId}`);
    };
  };

  const allColumns = [
    {
      field: "userid",
      headerName: t("users.userId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) =>
        permission === "full" ? (
          <Link href={`/users/edit/${params.value}`} passHref>
            <Typography variant="body2" color="primary" component="a">
              {params.value}
            </Typography>
          </Link>
        ) : (
          <Typography variant="body2" component="span">
            {params.value}
          </Typography>
        ),
    },
    {
      field: "firstName",
      headerName: t("users.firstName"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "lastName",
      headerName: t("users.lastName"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "email",
      headerName: t("users.email"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "phone",
      headerName: t("users.phone"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "organizationId",
      headerName: t("common.organizationId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "passwordNextChange",
      headerName: t("users.passwordChangeDate"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        if (params.value) {
          const formattedDate = dateFormat(params.value);
          return formattedDate;
        } else {
          return "-";
        }
      },
    },
    {
      field: "isActive",
      headerName: t("users.isActive"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) =>
        params.value ? t("common.active") : t("common.inActive"),
    },
    {
      field: "lastUpdateAt",
      headerName: t("common.lastUpdateAt"),
      flex: 0.12, // Adjusted flex value for the Last Updated column
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const formattedDate = dateTimezoneFormat(params.value);
        return (
          <div
            style={{ display: "flex", alignItems: "center", height: "100%" }}
          >
            <Typography variant="body2">{formattedDate}</Typography>
          </div>
        );
      },
    },
    permission === "full"
      ? {
          field: "Action",
          headerName: t("users.action"),
          flex: 0.1,
          headerClassName: "super-app-theme--header",
          hideable: false,
          renderCell: (params: any) => (
            <Grid container spacing={0}>
              <Grid item>
                <Tooltip title={t("common.edit")}>
                  <IconButton
                    className="icon-button"
                    onClick={handleEditClick(params.row.userid)}
                  >
                    <EditTwoToneIcon className="action-icon" />
                  </IconButton>
                </Tooltip>
              </Grid>
              <Grid item>
                <Tooltip title={t("users.accessRequest")}>
                  <IconButton
                    onClick={handleAccessClick(params.row.userid)}
                    className="action-icon"
                  >
                    <KeyIcon className="action-icon" />
                  </IconButton>
                </Tooltip>
              </Grid>
              {/* <Grid item>
                <Tooltip title={t("common.delete")}>
                  <IconButton
                    onClick={() => {
                      setSelectedUserId(params.row.userid);
                      setOpenDialog(true);
                    }}
                  >
                    <DeleteIcon className="action-icon" />
                  </IconButton>
                </Tooltip>
              </Grid> */}
            </Grid>
            
          ),
        }
      : undefined,
    // {
    //   field: "Therapy Access",
    //   headerName: t("users.therapyAccess"),
    //   flex: 0.1,
    //   headerClassName: "super-app-theme--header",
    //   hideable: false,
    //   renderCell: (params: any) => (
    //     <Grid spacing={0}>
    //       <Grid item>
    //         <Tooltip title={t("users.accessRequest")}>
    //           <IconButton onClick={handleAccessClick(params.row.userid)} className="action-icon" >
    //             <KeyIcon className="action-icon"/>
    //           </IconButton>
    //         </Tooltip>
    //       </Grid>
    //     </Grid>
    //   ),
    // },
  ].filter(Boolean) as [];

  const [columnVisibilityModel, setColumnVisibilityModel] = useState<any>(defaultHeaderList);
  const [sortModel, setSortModel] = useState<any>([
    {
        "field": "userId",
        "sort": "asc"
    }
  ]);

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

  useEffect(() => {
    setPermission(checkPermission("users", "full"));
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const userPreferences: any = localStorage.getItem("userPreferences");
        const user: any = localStorage.getItem("user");
        if (userPreferences) {
          setUserPreferences(JSON.parse(userPreferences));
        }
        if (user) {
          setUser(JSON.parse(user));
        }
      } catch (error) {
        console.error("Error accessing localStorage:", error);
      }
    }
  }, [router]);

  useEffect(() => {
    const getUsersList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url =
            `${baseUrl}user/list?page=${paginationModel.page}&pagesize=${paginationModel.pageSize}` +
            (paginationModel.page >= 1 ? `&totalcount=${totalDataCount}` : "");
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setUsersList(data.alluserlist.data);
            setTotalDataCount(data.alluserlist.totalcount);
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
    getUsersList();
  }, [router, paginationModel, totalDataCount]);

  const handleFilterModelChange = (newModel: any) => {
    setFilterModel(newModel);
  };

  const handleConfirmDelete = () => {
    if (selectedUserId !== null) {
      handleDelete(selectedUserId);
      setOpenDialog(false);
      setSelectedUserId(null);
    }
  };

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setSelectedUserId(null);
  };

  const getVisibleFieldsFromBackend = useCallback(async () => {
    if (userPreferences) {
      let parsedPreference;

      try {
        if (typeof userPreferences["grid-user"] === "object") {
          parsedPreference = userPreferences["grid-user"];
        } else {
          parsedPreference = JSON.parse(userPreferences["grid-user"]);
        }

        return parsedPreference?.columnVisibility;
      } catch (error) {
        console.error("Failed to parse JSON string:", error);
        return null;
      }
    }
  }, [userPreferences]);

  useEffect(() => {
    const fetchVisibleFields = async () => {
      const visibleFields = await getVisibleFieldsFromBackend();
      const {
        userid,
        firstName,
        lastName,
        email,
        phone,
        isActive,
        organizationId,
        passwordNextChange,
      } = visibleFields || {};
      defaultHeaderList.userid = userid;
      defaultHeaderList.passwordNextChange = passwordNextChange;
      defaultHeaderList.firstName = firstName;
      defaultHeaderList.lastName = lastName;
      defaultHeaderList.email = email;
      defaultHeaderList.phone = phone;
      defaultHeaderList.isActive = isActive;
      defaultHeaderList.organizationId = organizationId;
      // These two fields should always be visible
      defaultHeaderList.Action = true;
      defaultHeaderList["Therapy Access"] = true;
    };

    fetchVisibleFields();
  }, [userPreferences, t, getVisibleFieldsFromBackend]);

  useEffect(() => {
    if (userPreferences) {
      let gridUserData = userPreferences["grid-user"];

      if (typeof gridUserData === "string") {
        try {
          gridUserData = JSON.parse(gridUserData);
          const { density, pageSize, filter, columnVisibility, sort } = gridUserData;

          if (density && pageSize) {
            setDensity(density);
            setPaginationModel((prevModel) => ({
              ...prevModel,
              pageSize: pageSize,
            }));
          }
          if (filter) {
            setFilterModel(filter);
          }
          if (columnVisibility) {
            setColumnVisibilityModel(columnVisibility);
          }
          if (sort) {
            if (Array.isArray(sort)) {
              setSortModel(sort);
            } else {
              setSortModel([sort]);
            }
          }
        } catch (error) {
          console.error("Error parsing grid-user data:", error);
          return;
        }
      }
    }
  }, [userPreferences]);

  const handleButtonClick = async () => {
    const payload = {
      "grid-user": JSON.stringify({
        columnVisibility: columnVisibilityModel,
        // sort: {
        //   column: "userId",
        //   order: "asc",
        // },
        sort: sortModel,
        pageSize: paginationModel.pageSize,
        density: density,
        filter: filterModel,
      }),
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}preferences/${user.userId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          let currentData = JSON.parse(
            localStorage.getItem("userPreferences") ?? "{}"
          );

          currentData["grid-user"] = payload["grid-user"];

          localStorage.setItem("userPreferences", JSON.stringify(currentData));
          setOpenPreferenceSnackbar(true);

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
      <Grid container className="pageContainer">
        <Grid xs={8}>
          {/* <Typography variant="h4" gutterBottom>
            {t("sidebar.users")}
          </Typography> */}
        </Grid>

        {permission === "full" && (
          <Grid xs={4} style={{ textAlign: "right" }} sx={{ mb: 2 }}>
            <Link href={"/users/add"}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
              >
                {t("users.addUsers")}
              </Button>
            </Link>
          </Grid>
        )}

        <Grid xs={12}>
          {errorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"}>
                <Alert severity="error">{errorMessage}</Alert>
              </Box>
            </Grid>
          )}
          <div style={{ height: "calc(100vh - 12rem)", width: "100%" }}>
            <DataGrid
              rows={usersList}
              columns={allColumns}
              columnHeaderHeight={40}
              rowHeight={40}
              pageSizeOptions={[5, 10, 25, 50, 100]}
              paginationModel={paginationModel}
              rowCount={totalDataCount}
              paginationMode="server"
              onPaginationModelChange={setPaginationModel}
              slots={{
                toolbar: () => (
                  <CustomToolbarBase
                    handleClick={handleButtonClick}
                    hasPreference={true}
                  />
                ),
              }}
              localeText={localeText}
              slotProps={{
                pagination: {
                  labelRowsPerPage: t("common.rowsPerPage"),
                  labelDisplayedRows: ({ from, to, count }) =>
                    `${from}-${to} ${t("common.of")} ${count}`,
                },
              }}
              density={density}
              onDensityChange={(value) => setDensity(value)}
              // filterModel={filterModel}
              // onFilterModelChange={handleFilterModelChange}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={(newModel) =>
                setColumnVisibilityModel(newModel)
              }
              sortModel={sortModel}
              onSortModelChange={(newModel) => {
                setSortModel(newModel);
              }}
              getRowId={(row: any) => row.userid}
              sx={{
                "& .super-app-theme--header": {
                  backgroundColor: "#ddd",
                  color: "black",
                },
              }}
            />
          </div>
        </Grid>
      </Grid>

      <Dialog
        open={openDialog}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this user?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelDelete}
            className="cancelButton"
            // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirmDelete}
            className="saveButton"
            // color="primary"
            autoFocus
          >
            {t("common.confirm")}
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
          {"User deleted Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openPreferenceSnackbar}
        autoHideDuration={3000}
        onClose={handleClosePreferenceSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleClosePreferenceSnackbar}
          severity="success"
          variant="filled"
        >
          {"Grid Preference has been saved Successfully"}
        </Alert>
      </Snackbar>
    </>
  );
}
