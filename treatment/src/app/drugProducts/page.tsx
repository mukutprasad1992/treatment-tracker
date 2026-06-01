"use client"

import * as React from 'react';
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { CustomToolbarBase } from "../components/CustomToolbarBase";
import Grid from "@mui/material/Grid";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import EditTwoToneIcon from "@mui/icons-material/EditTwoTone";
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import PreferenceButton from "../components/PreferenceButton";
import { dateTimezoneFormat } from "../utils/utils";
import { useDataGridLocale } from "../utils/dataGridLocale";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

const drawerWidth: number = 240;

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const defaultTheme = createTheme();
const defaultHeaderList = {
  productOrderId: false,
  orderDate: false,
  coiNumber: false,
  estimateProductArrivalDate: false,
  estimateInfusionDate: false,
  productName: false,
  batchId: true,
  manufactureStartDate: true,
  manufactureEndDate: true,
  productReadyDate: true,
  productExpiryDate: true,
  manufacturer: false,
  treatmentId: false,
  patientId: false,
  siteId: false,
  Action: true,
};

export default function DrugProducts() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [open, setOpen] = React.useState(true);
  const [loading, setLoading] = useState(false);
  const [drugProductList, setDrugProductList] = useState([]);
  const localeText = useDataGridLocale();
  const [columnVisibilityModel, setColumnVisibilityModel] =
    useState<any>(defaultHeaderList);
  const [density, setDensity] = useState<any>("standard");
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [sortModel, setSortModel] = useState<any>([
    {
      field: "batchId",
      sort: "desc",
    },
  ]);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 0,
  });

  const [filterModel, setFilterModel] = useState<any>({
    items: [
      {
        field: "treatmentId",
        operator: "contains",
        value: "",
      },
    ],
  });

  const toggleDrawer = () => {
    setOpen(!open);
  };

  const allColumns = [
    {
      field: "batchId",
      headerName: t("order.batchId"),
      flex: 0.07,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "productOrderId",
      headerName: t("changeHistory.productOrderId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "patientId",
      headerName: t("Treatment.patientId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "treatmentId",
      headerName: t("order.treatmentId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "orderDate",
      headerName: t("order.orderDate"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "coiNumber",
      headerName: t("order.coiNumber"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "estimateProductArrivalDate",
      headerName: t("order.estimatedProductArrivalDate"),
      flex: 0.1,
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
      field: "estimateInfusionDate",
      headerName: t("order.targetInfusionDate"),
      flex: 0.1,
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
      field: "productName",
      headerName: t("therapy.productName"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "manufactureStartDate",
      headerName: t("order.manufactureStartDate"),
      flex: 0.15, // Adjusted flex value for the Last Updated column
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
      field: "manufactureEndDate",
      headerName: t("order.manufactureEndDate"),
      flex: 0.15, // Adjusted flex value for the Last Updated column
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
      field: "productReadyDate",
      headerName: t("order.productReadyDate"),
      flex: 0.15, // Adjusted flex value for the Last Updated column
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
      field: "productExpiryDate",
      headerName: t("order.productExpiryDate"),
      flex: 0.15, // Adjusted flex value for the Last Updated column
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
      field: "siteId",
      headerName: t("SiteList.siteId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "manufacturer",
      headerName: t("order.manufacturer"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "Action",
      headerName: t("workList.action"),
      flex: 0.125,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (
        <Grid container spacing={0}>
          <Grid item>
            <Tooltip title={params.row.taskLink}>
              <IconButton
                className="icon-button"
                onClick={() => handleEditClick(params.row.productOrderId)}
              >
                <EditTwoToneIcon className="action-icon" />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      ),
    },
  ].filter(Boolean) as [];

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
        if (typeof userPreferences["grid-drugProduct"] === "object") {
          parsedPreference = userPreferences["grid-drugProduct"];
        } else {
          parsedPreference = JSON.parse(userPreferences["grid-drugProduct"]);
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
        productOrderId,
        orderDate,
        coiNumber,
        estimateProductArrivalDate,
        estimateInfusionDate,
        productName,
        batchId,
        manufactureStartDate,
        manufactureEndDate,
        productReadyDate,
        productExpiryDate,
        manufacturer,
        treatmentId,
        patientId,
        siteId,
        Action,
      } = visibleFields || {};
      defaultHeaderList.productOrderId = productOrderId;
      defaultHeaderList.orderDate = orderDate;
      defaultHeaderList.coiNumber = coiNumber;
      defaultHeaderList.estimateProductArrivalDate = estimateProductArrivalDate;
      defaultHeaderList.estimateInfusionDate = estimateInfusionDate;
      defaultHeaderList.productName = productName;
      defaultHeaderList.batchId = batchId;
      defaultHeaderList.manufactureStartDate = manufactureStartDate;
      defaultHeaderList.manufactureEndDate = manufactureEndDate;
      defaultHeaderList.productReadyDate = productReadyDate;
      defaultHeaderList.productReadyDate = productReadyDate;
      defaultHeaderList.productExpiryDate = productExpiryDate;
      defaultHeaderList.manufacturer = manufacturer;
      defaultHeaderList.treatmentId = treatmentId;
      defaultHeaderList.patientId = patientId;
      defaultHeaderList.siteId = siteId;
      // This field should always be visible
      defaultHeaderList.Action = true;
    };
    fetchVisibleFields();
  }, [userPreferences, t, getVisibleFieldsFromBackend]);

  useEffect(() => {
    if (userPreferences) {
      let gridUserData = userPreferences["grid-drugProduct"];

      if (typeof gridUserData === "string") {
        try {
          gridUserData = JSON.parse(gridUserData);
          const { density, pageSize, filter, columnVisibility, sort } =
            gridUserData;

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
          console.error("Error parsing grid-drugProduct data:", error);
          return;
        }
      }
    }
  }, [userPreferences]);

  const handleClosePreferenceSnackbar = () => {
    setOpenPreferenceSnackbar(false);
  };

  function CustomToolbar() {
    return (
      <CustomToolbarBase handleClick={handleButtonClick} hasPreference={true} />
    );
  }

  const handleButtonClick = async () => {
    const payload: any = {
      "grid-drugProduct": JSON.stringify({
        columnVisibility: columnVisibilityModel,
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
            localStorage.getItem("userPreferences") || "{}"
          );

          currentData["grid-drugProduct"] = payload["grid-drugProduct"];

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

  const getDrugProductList = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${baseUrl}order/drug/product/list`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "GET",
      });
      if (response.ok) {
        const data = await response.json();
        setDrugProductList(data?.data);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDrugProductList();
  }, [router]);

  const formatDate = (date: any) => {
    const month = String(date?.$d.getMonth() + 1).padStart(2, "0");
    const day = String(date?.$d.getDate()).padStart(2, "0");
    const year = date?.$d.getFullYear();

    return `${year}-${month}-${day}`;
  };

  const handleEditClick = async (productId: any) => {
    if (productId) {
      router.push(`/drugProducts/edit/${productId}`);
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
        {/* <Grid xs={8}>
          <Typography variant="h4" gutterBottom>
            {t("order.drugProduct")}
          </Typography>
        </Grid> */}
        <div style={{ height: "calc(100vh - 12rem)", width: "100%" }}>
          <DataGrid
            rows={drugProductList}
            columns={allColumns}
            getRowId={(row: any) => row.productOrderId}
            columnHeaderHeight={40}
            rowHeight={40}
            pageSizeOptions={[5, 10, 25, 50, 100]}
            columnVisibilityModel={columnVisibilityModel}
            onColumnVisibilityModelChange={(newModel) => {
              setColumnVisibilityModel(newModel);
            }}
            sortModel={sortModel}
            onSortModelChange={(newModel) => {
              setSortModel(newModel);
            }}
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
            sx={{
              "& .super-app-theme--header": {
                backgroundColor: "#ddd",
                color: "black",
              },
            }}
          />
        </div>
      </Grid>
    </>
  );
}