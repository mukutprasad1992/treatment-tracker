"use client";
import Grid from "@mui/material/Grid";
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import Link from "next/link";
import AddIcon from "@mui/icons-material/Add";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import Tooltip from "@mui/material/Tooltip";
import { useTranslation } from "next-i18next";
import { checkPermission } from "../utils/utils";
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
import PreferenceButton from "../components/PreferenceButton";
import EditTwoToneIcon from "@mui/icons-material/EditTwoTone";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import { dateFormat, dateTimezoneFormat } from "../utils/utils";
//const dateFormat = process.env.DATE_FORMAT ?? "MM/dd/yyyy HH:mm:ss";
import { format } from "date-fns";
import { useDataGridLocale } from "../utils/dataGridLocale";
import {CustomToolbarBase} from "../components/CustomToolbarBase";


const defaultHeaderList = {
  roleId: true,
  description: true,
  Action: true,
  lastUpdateAt: false,
};

export default function Roles(params: any) {
  const router = useRouter();
  const [roles, setRoles] = useState([]);

  const { t } = useTranslation();
  const localeText = useDataGridLocale();
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [permission, setPermission] = useState("");
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });
  const [filterModel, setFilterModel] = useState<any>({
    items: [
      {
        field: "roleId",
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
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [totalDataCount, setTotalDataCount] = useState<any>(null);
  const [density, setDensity] = useState<any>("standard");

  const handleEditClick = (roleId: any) => {
    return () => {
      router.push(`/roles/edit/${roleId}`);
    };
  };

  const allColumns = [
    {
      field: "roleId",
      headerName: t("role.roleId"),
      flex: 0.4,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return (checkPermission("roles", "full")==="full"?
        <Link
          href={`/roles/${permission === "readonly" ? "view" : "edit"}/${
            params.value
          }`}
          passHref
        >
          <Typography variant="body2" color="primary" component="a">
            {params.value}
          </Typography>
        </Link>:
        <Typography variant="body2" component="a">
          {params.value}
        </Typography>
        );
      }
    },
    {
      field: "description",
      headerName: t("role.description"),
      flex: 0.6,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "lastUpdateAt",
      headerName: t("common.lastUpdateAt"),
      flex: 0.3, // Adjusted flex value for the Last Updated column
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
   {
      field: "Action",
      headerName: t("users.action"),
      flex: 0.2,
      hideable: permission === "readonly" ? false : true,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (
        <Grid container spacing={0}>
          <Grid item>
            <Tooltip title={t("common.edit")}>
              <IconButton
                className="icon-button"
                onClick={handleEditClick(params.row.roleId)}
              >
                <EditTwoToneIcon className="action-icon" />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid item>
            <Tooltip title={t("common.delete")}>
              <IconButton
                onClick={() => {
                  setSelectedRoleId(params.row.roleId);
                  setOpenDialog(true);
                }}
              >
                <DeleteIcon className="action-icon" />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      ),
    },
  ];

  const [filteredColumns, setFilteredColumns] = useState<any> (allColumns);
  
  const [columnVisibilityModel, setColumnVisibilityModel] = useState<any>(defaultHeaderList);
  const [sortModel, setSortModel] = useState<any>([
    {
        "field": "roleId",
        "sort": "asc"
    }
  ]);

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={handleButtonClick} hasPreference={true}/>;
  }; 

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
    if (userPreferences) {
      let gridUserData = userPreferences["grid-role"];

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

  const getVisibleFieldsFromBackend = useCallback(async () => {
    if (userPreferences) {
      let parsedPreference;
      try {
        if (typeof userPreferences["grid-role"] === "object") {
          parsedPreference = userPreferences["grid-role"];
        } else {
          parsedPreference = JSON.parse(userPreferences["grid-role"]);
        }

        return parsedPreference?.columnVisibility;
      } catch (error) {
        console.error("Failed to parse user preferences:", error);
        return null;
      }
    }
  }, [userPreferences]);

  useEffect(() => {
    const fetchVisibleFields = async () => {
      const visibleFields = await getVisibleFieldsFromBackend();
      const { roleId, description } = visibleFields || {};
      defaultHeaderList.roleId = roleId;
      defaultHeaderList.description = description;

      // This field should always be visible
      defaultHeaderList.Action = true;
    };

    fetchVisibleFields();
  }, [userPreferences, t, getVisibleFieldsFromBackend]);

  useEffect(() => {
    const getRolesList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url =
            `${baseUrl}roles/getrolelist?page=${paginationModel.page}&pagesize=${paginationModel.pageSize}` +
            (paginationModel.page >= 1 ? `&totalcount=${totalDataCount}` : "");

          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          if (response.ok) {
            const data = await response.json();
            setRoles(data.roles.data);
            setTotalDataCount(data.roles.totalcount);
            setFilteredColumns(
              checkPermission("roles", "full") !== "full"?
              allColumns.filter(column => column.field !== "Action"):
              allColumns);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            // Handle other HTTP errors
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error:any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getRolesList();
  }, [router, paginationModel, totalDataCount]);

  const handleDelete = async (roleId: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const response = await fetch(`${baseUrl}roles/${roleId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });

      if (response.ok) {
        setOpenSnackbar(true);
        setLoading(false);
        const updatedRolesList = roles.filter(
          (role: any) => role.roleId !== roleId
        );
        setRoles(updatedRolesList);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await response.json();
        setErrorMessage(errorData.error || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.message || "An error occurred");
      console.error("An error occurred:", error);
    }
  };

  const handleFilterModelChange = (newModel: any) => {
    setFilterModel(newModel);
  };

  const handleConfirmDelete = () => {
    if (selectedRoleId !== null) {
      handleDelete(selectedRoleId);
      setOpenDialog(false);
      setSelectedRoleId(null);
    }
  };

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setSelectedRoleId(null);
  };

  useEffect(() => {
    setPermission(checkPermission("roles", "full"));
  }, [permission]);

  const handleButtonClick = async () => {
    const payload: any = {
      "grid-role": JSON.stringify({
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

          currentData["grid-role"] = payload["grid-role"];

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
      setErrorMessage(error.message || "Failed to fetch");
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
            {t("sidebar.roles")}
          </Typography> */}
        </Grid>
        <Grid xs={4} style={{ textAlign: "right" }} sx={{ mb: 2 }}>
          <Link href={permission === "readonly" ? "" : "/roles/add"}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              disabled={permission === "readonly"}
            >
              {t("role.addRole")}
            </Button>
          </Link>
        </Grid>

        <Grid xs={12}>
          {errorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"}>
                <Alert severity="error">{errorMessage}</Alert>
              </Box>
            </Grid>
          )}
        </Grid>
        <Grid xs={12}>
          <div style={{ height: "calc(100vh - 12rem)", width: "100%" }}>
            <DataGrid
              rows={roles}
              columns={filteredColumns}
              columnHeaderHeight={40}
              rowHeight={40}
              pageSizeOptions={[5, 10, 25, 50, 100]}
              paginationModel={paginationModel}
              rowCount={totalDataCount}
              paginationMode="server"
              onPaginationModelChange={setPaginationModel}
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
              columnVisibilityModel={columnVisibilityModel}
              onDensityChange={(newDensity) => setDensity(newDensity)}
              density={density}
              onFilterModelChange={handleFilterModelChange}
              filterModel={filterModel}
              onColumnVisibilityModelChange={(newModel) =>
                setColumnVisibilityModel(newModel)
              }
              sortModel={sortModel}
              onSortModelChange={(newModel) => {
                setSortModel(newModel);
              }}
              getRowId={(row: any) => row.roleId}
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
            Are you sure you want to delete this role?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelDelete}
            className="cancelButton" // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirmDelete}
            className="deleteButton" // color="primary"
            autoFocus
          >
            {t("buttons.confirm")}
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
          {"Role deleted Successfully"}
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
