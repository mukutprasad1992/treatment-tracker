"use client"

import * as React from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import EditTwoToneIcon from '@mui/icons-material/EditTwoTone';
import {
  Alert,
  IconButton,
  Snackbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";

import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import PreferenceButton from "../components/PreferenceButton";
import { useDataGridLocale } from "../utils/dataGridLocale";
import { useTranslation } from "next-i18next";
import { dateFormat, dateTimezoneFormat } from "../utils/utils";
import { useRouter } from "next/navigation";
import { CustomToolbarBase } from "../components/CustomToolbarBase";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const drawerWidth: number = 240;

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const defaultTheme = createTheme();

const defaultHeaderList = {
  therapyId: true,
  patientId: true,
  courierId: true,
  courierName:true,
  subjectNo: true,
  destinationSiteId: true,
  originSiteId: true,
  shipmentContent: true,
  status: true,
  schedulePickupDate: true,
  scheduleDeliveryDate: true,
  actualPickupDateTime: true,
  lastUpdateAt: true,
  waybill: true,
  actualDeliveryDateTime: true,
  Action: true,
  shipperStreet1: false,
  shipperStreet2: false,
  shipperCity: false,
  shipperState: false,
  shipperZip: false,
  shipperCountry: false,
  consigneeStreet1: false,
  consigneeStreet2: false,
  consigneeCity: false,
  consigneeState: false,
  consigneeZip: false,
  consigneeCountry: false
  

};

export default function Shipments() {
  const [open, setOpen] = useState(true);
  const [shipmentList, setShipmentList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const localeText = useDataGridLocale();
  const { t } = useTranslation();
  const router = useRouter();
  const [columnVisibilityModel, setColumnVisibilityModel] =
    useState<any>(defaultHeaderList);
  const [density, setDensity] = useState<any>("standard");
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);

  const [sortModel, setSortModel] = useState<any>([
    {
      field: "treatmentId",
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

  const allColumns = [
    {
      field: "therapyId",
      headerName: t("therapy.therapyId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "patientId",
      headerName: t("order.patientId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipmentId",
      headerName: t("shipment.shipmentId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "subjectId",
      headerName: t("shipment.subjectNo"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "courierId",
      headerName: t("order.courier"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "courierName",
      headerName: t("shipment.courierName"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "destinationSiteId",
      headerName: t("shipment.shipperSite"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "originSiteId",
      headerName: t("shipment.consigneeSite"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipmentContent",
      headerName: t("shipment.shipmentContent"),
      flex: 0.2,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "status",
      headerName: t("shipment.status"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },

    {
      field: "shipperSiteName",
      headerName: t("shipment.shipperSiteName"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipperStreet1",
      headerName: t("shipment.shipperStreet1"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipperStreet2",
      headerName: t("shipment.shipperStreet2"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipperCity",
      headerName: t("shipment.shipperCity"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipperState",
      headerName: t("shipment.shipperState"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipperZip",
      headerName: t("shipment.shipperZip"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "shipperCountry",
      headerName: t("shipment.shipperCountry"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "consigneeSiteName",
      headerName: t("shipment.consigneeSiteName"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "consigneeStreet1",
      headerName: t("shipment.consigneeStreet1"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "consigneeStreet2",
      headerName: t("shipment.consigneeStreet2"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "consigneeCity",
      headerName: t("shipment.consigneeCity"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "consigneeState",
      headerName: t("shipment.consigneeState"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "consigneeZip",
      headerName: t("shipment.consigneeZip"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "consigneeCountry",
      headerName: t("shipment.consigneeCountry"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "schedulePickupDate",
      headerName: t("shipment.pickupDate"),
      flex: 0.2,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const formattedDate = dateFormat(params.value);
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
      field: "scheduleDeliveryDate",
      headerName: t("shipment.deliveryDate"),
      flex: 0.2,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const formattedDate = dateFormat(params.value);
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
      field: "actualPickupDateTime",
      headerName: t("shipment.actualPickupDate"),
      flex: 0.2,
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
      field: "actualDeliveryDateTime",
      headerName: t("shipment.actualDeliveryDate"),
      flex: 0.2,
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
      field: "waybill",
      headerName: t("shipment.waybill"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "lastUpdateAt",
      headerName: t("common.lastUpdateAt"),
      flex: 0.25,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const formattedDate = dateFormat(params.value);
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
      flex: 0.1,
      headerClassName: "super-app-theme--header",
      hideable: false,
      renderCell: (params: any) => (
        <Grid container spacing={0}>
          <Grid item>
            <Tooltip title={t("common.edit")}>
              <IconButton
                className="icon-button"
                onClick={editShipment(params.row)}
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
        if (typeof userPreferences["grid-shipment"] === "object") {
          parsedPreference = userPreferences["grid-shipment"];
        } else {
          parsedPreference = JSON.parse(userPreferences["grid-shipment"]);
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
        therapyId,
        patientId,
        courierId,
        destinationSiteId,
        originSiteId,
        shipmentContent,
        status,
        schedulePickupDate,
        scheduleDeliveryDate,
        actualPickupDateTime,
        actualDeliveryDateTime,
        waybill,subjectNo,
        lastUpdateAt,shipperStreet1,shipperStreet2,shipperCity,shipperState,shipperZip,shipperCountry,consigneeStreet1,
        consigneeStreet2,consigneeCity,consigneeState,consigneeZip,consigneeCountry,courierName
      } = visibleFields || {};
      defaultHeaderList.therapyId = therapyId;
      defaultHeaderList.patientId = patientId;
      defaultHeaderList.courierId = courierId;
      defaultHeaderList.courierName = courierName;
      defaultHeaderList.destinationSiteId = destinationSiteId;
      defaultHeaderList.originSiteId = originSiteId;
      defaultHeaderList.shipmentContent = shipmentContent;
      defaultHeaderList.status = status;
      defaultHeaderList.schedulePickupDate = schedulePickupDate;
      defaultHeaderList.scheduleDeliveryDate = scheduleDeliveryDate;
      defaultHeaderList.actualPickupDateTime = actualPickupDateTime;
      defaultHeaderList.lastUpdateAt = lastUpdateAt;
      defaultHeaderList.waybill = waybill;
      defaultHeaderList.actualDeliveryDateTime = actualDeliveryDateTime;
      defaultHeaderList.subjectNo = subjectNo;
      defaultHeaderList.consigneeCity = consigneeCity;
      defaultHeaderList.consigneeCountry = consigneeCountry;
      defaultHeaderList.consigneeState = consigneeState;
      defaultHeaderList.consigneeStreet1 = consigneeStreet1;
      defaultHeaderList.consigneeStreet2 = consigneeStreet2;
      defaultHeaderList.consigneeZip = consigneeZip; 
      defaultHeaderList.shipperCity = shipperCity;
      defaultHeaderList.shipperCountry = shipperCountry;
      defaultHeaderList.shipperState = shipperState;
      defaultHeaderList.shipperStreet1 = shipperStreet1;
      defaultHeaderList.shipperStreet2 = shipperStreet2;
      defaultHeaderList.shipperZip = shipperZip;

      // This field should always be visible
      defaultHeaderList.Action = true;
    };

    fetchVisibleFields();
  }, [userPreferences, t, getVisibleFieldsFromBackend]);

  useEffect(() => {
    if (userPreferences) {
      let gridUserData = userPreferences["grid-shipment"];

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
          console.error("Error parsing grid-user data:", error);
          return;
        }
      }
    }
  }, [userPreferences]);

  const handleClosePreferenceSnackbar = () => {
    setOpenPreferenceSnackbar(false);
  };

  useEffect(() => {
    const getShipmentList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}treatment/shipment/list`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            console.log(data.shipment);
            let filter = data.shipment.filter(
              (ele: any) => ele.shipmentContent === "Product"
            );
            console.log(filter);

            setShipmentList(data.shipment);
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
    getShipmentList();
  }, [router]);

  const editShipment = (rowData: any) => {
    return () => {
      const type = rowData.shipmentContent === "Product" ? "Product" : "Sample";
      const id =
        rowData.shipmentContent === "Product"
          ? rowData.productOrderId
          : rowData.sampleId;
      const therapyId = rowData.therapyId;

      if (id) {
        router.push(`/shipments/${type}/edit/${id}/therapy/${therapyId}`);
      }
    };
  };

  function CustomToolbar() {
    return (
      <CustomToolbarBase handleClick={handleButtonClick} hasPreference={true} />
    );
  }

  const handleButtonClick = async () => {
    const payload: any = {
      "grid-shipment": JSON.stringify({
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

          currentData["grid-shipment"] = payload["grid-shipment"];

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

  return (
    <>
      <Grid container className="pageContainer">
        {/* <Grid xs={8}>
          <Typography variant="h4" gutterBottom>
            {t("sidebar.shipments")}
          </Typography>
        </Grid> */}
        <div style={{ height: "calc(100vh - 12rem)", width: "100%" }}>
          <DataGrid
            rows={shipmentList}
            columns={allColumns}
            getRowId={(row: any) => generateRandom()}
            columnHeaderHeight={40}
            rowHeight={40}
            pageSizeOptions={[5, 10, 25, 50, 100]}
            slots={{
              toolbar: CustomToolbar,
            }}
            columnVisibilityModel={columnVisibilityModel}
            onColumnVisibilityModelChange={(newModel) => {
              setColumnVisibilityModel(newModel);
            }}
            sortModel={sortModel}
            onSortModelChange={(newModel) => {
              setSortModel(newModel);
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
      </Grid>
    </>
  );
}