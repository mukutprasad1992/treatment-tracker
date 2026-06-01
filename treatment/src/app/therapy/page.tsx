"use client"
import Grid from '@mui/material/Grid';
import { DataGrid, GridToolbarColumnsButton, GridToolbarContainer, GridToolbarDensitySelector, GridToolbarExport, GridToolbarFilterButton } from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AddIcon from '@mui/icons-material/Add';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import Tooltip from '@mui/material/Tooltip';
import { useRouter, } from 'next/navigation'
import { Alert, Box, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar } from '@mui/material';
import { useTranslation } from 'next-i18next';
import PreferenceButton from '../components/PreferenceButton';
import { checkPermission } from '../utils/utils';
import EditTwoToneIcon from '@mui/icons-material/EditTwoTone';
import { dateFormat, dateTimezoneFormat } from "../utils/utils";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import { format, formatDate } from "date-fns";
import { useDataGridLocale } from "../utils/dataGridLocale";
import {CustomToolbarBase} from "../components/CustomToolbarBase";


const defaultHeaderList = {
  therapyId: true,
  name: true,
  ownerOrgId: true,
  type: true,
  status: true,
  startDate: true,
  endDate: true,
  Action: true,
  lastUpdateAt: false,
};
export default function Organization(params: any) {
  const router = useRouter();
  const [therapylist, setTherapylist] = useState([]);

  const { t } = useTranslation();
  const localeText = useDataGridLocale();

  const [openDialog, setOpenDialog] = useState(false);
  const [organizationId, setSelectedTherapyId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [totalDataCount, setTotalDataCount] = useState<any>(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });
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

  const [loading, setLoading] = useState(false);
  const [columnVisibilityModel, setColumnVisibilityModel] = useState<any>(defaultHeaderList);
  const [sortModel, setSortModel] = useState<any>([
    {
        "field": "therapyId",
        "sort": "asc"
    }
  ]);
  
  const handleClosePreferenceSnackbar = () => {
    setOpenPreferenceSnackbar(false);
  };

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={handleButtonClick} hasPreference={true}/>;
  };

  // function CustomToolbar() {
  //   return (
  //     <GridToolbarContainer>
  //       <GridToolbarColumnsButton />
  //       <GridToolbarFilterButton />
  //       <GridToolbarDensitySelector />
  //       <GridToolbarExport />

  //       <PreferenceButton onClick={handleButtonClick} />
  //     </GridToolbarContainer>
  //   );
  // }
  const handleEditClick = (therapyId: any) => {
    return () => {
      router.push(`/therapy/edit/${therapyId}`);
    };
  };
  const allColumns = [
    {
      field: "therapyId",
      headerName: t("therapy.therapyId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",

      renderCell: (params: any) =>
        permission ? (
          <Link href={`/therapy/edit/${params.value}`} passHref>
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
      field: "name",
      headerName: t("therapy.name"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "ownerOrgId",
      headerName: t("therapy.ownerOrgId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "phase",
      headerName: t("therapy.type"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return params.value ? t(`common.meta.therapyPhase.${params.value}`) : "-";
      },
    },
    {
      field: "status",
      headerName: t("therapy.status"),
      flex: 0.2,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "startDate",
      headerName: t("therapy.startDate"),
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
      field: "endDate",
      headerName: t("therapy.endDate"),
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
    permission
      ? {
        field: "Action",
        headerName: t("users.action"),
        flex: 0.1,
        headerClassName: "super-app-theme--header",
        renderCell: (params: any) => (
          <Grid container spacing={0}>
            <Grid item>
              <Tooltip title={t("common.edit")}>
                <IconButton
                  className="icon-button"
                  onClick={handleEditClick(params.row.therapyId)}
                >
                  <EditTwoToneIcon className="action-icon" />
                </IconButton>
              </Tooltip>
            </Grid>
            <Grid item>
              <Tooltip title={t("common.delete")}>
                <IconButton
                  onClick={() => {
                    setSelectedTherapyId(params.row.therapyId);
                    setOpenDialog(true);
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            </Grid>
          </Grid>
        ),
      }
      : undefined,
  ].filter(Boolean) as [];

  useEffect(() => {
    setPermission(checkPermission("therapies", "full"));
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

  const getVisibleFieldsFromBackend = useCallback(async () => {
    if (userPreferences) {
      let parsedPreference;

      try {
        if (typeof userPreferences["grid-therapy"] === "object") {
          parsedPreference = userPreferences["grid-therapy"];
        } else {
          parsedPreference = JSON.parse(userPreferences["grid-therapy"]);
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
      const { therapyId, type, status, name, startDate, endDate, ownerOrgId } =
        visibleFields || {};
      defaultHeaderList.therapyId = therapyId;
      defaultHeaderList.type = type;
      defaultHeaderList.status = status;
      defaultHeaderList.name = name;
      defaultHeaderList.startDate = startDate;
      defaultHeaderList.endDate = endDate;
      defaultHeaderList.ownerOrgId = ownerOrgId;

      // This field should always be visible
      defaultHeaderList.Action = true;
    };

    fetchVisibleFields();
  }, [userPreferences, t, getVisibleFieldsFromBackend]);
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  useEffect(() => {
    const gettherapylist = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url =
            `${baseUrl}therapy/list?page=${paginationModel.page}&pagesize=${paginationModel.pageSize}` +
            (paginationModel.page > 1 ? `&totalcount=${totalDataCount}` : "");
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setTotalDataCount(data.therapylist.totalcount);
            setTherapylist(data.therapylist.data);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            // Handle other HTTP errors
            console.error("Failed to fetch roles:", response.statusText);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    gettherapylist();
  }, [router, paginationModel, totalDataCount]);

  useEffect(() => {
    if (userPreferences) {
      let gridUserData = userPreferences["grid-therapy"];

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

  const handleFilterModelChange = (newModel: any) => {
    setFilterModel(newModel);
  };

  const handleConfirmDelete = () => {
    if (organizationId !== null) {
      handleDelete(organizationId);
      setOpenDialog(false);
      setSelectedTherapyId(null);
    }
  };

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setSelectedTherapyId(null);
  };

  const handleDelete = async (therapyId: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      const response = await fetch(`${baseUrl}therapy/${therapyId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });

      if (response.ok) {
        const updatedTherapyList = therapylist.filter(
          (user: any) => user.therapyId !== therapyId
        );

        setTherapylist(updatedTherapyList);
        setOpenSnackbar(true);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.message || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleButtonClick = async () => {
    const payload: any = {
      "grid-therapy": JSON.stringify({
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

          currentData["grid-therapy"] = payload["grid-therapy"];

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
      <Grid container className="pageContainer">
        <Grid xs={8}>
          {/* <Typography variant="h4" className="title" gutterBottom>
            {t("sidebar.therapies")}
          </Typography> */}
        </Grid>

        {permission === "full" && (
          <Grid xs={4} style={{ textAlign: "right" }} sx={{ mb: 2 }}>
            <Link href={"/therapy/add"}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
              >
                {t("therapy.addtherapy")}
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
              rows={therapylist}
              columns={allColumns}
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
              density={density}
              onDensityChange={(value) => setDensity(value)}
              filterModel={filterModel}
              onFilterModelChange={handleFilterModelChange}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={(newModel) =>
                setColumnVisibilityModel(newModel)
              }
              sortModel={sortModel}
              onSortModelChange={(newModel) => {
                setSortModel(newModel);
              }}
              getRowId={(row: any) => row.therapyId}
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
          {"Therapy deleted Successfully"}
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

      <Dialog
        open={openDialog}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this therapy?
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
    </>
  );
}
