"use client";
import Grid from "@mui/material/Grid";
import {
  DataGrid,
  GridSortModel,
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
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { useRouter } from "next/navigation";
import { Alert, Box, Snackbar, IconButtonProps } from "@mui/material";
import { useTranslation } from "next-i18next";
import { checkPermission } from "../utils/utils";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PendingIcon from "@mui/icons-material/Pending";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import EditTwoToneIcon from "@mui/icons-material/EditTwoTone";
import { useDataGridLocale } from '../utils/dataGridLocale';
import { format } from 'date-fns';
import { dateFormat, dateTimezoneFormat } from "../utils/utils";
import CircleIcon from '@mui/icons-material/Circle';
import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CancelIcon from '@mui/icons-material/Cancel';
import { styled } from '@mui/material/styles';
import {CustomToolbarBase} from "../components/CustomToolbarBase";
import { SkipStepIcon, FailStepIcon, CompletedStepIcon, InProgressStepIcon, IncompleteStepIcon } from "../components/Icons"; 
const StyledIconButton = styled(IconButton)({  
  padding: 1,
});

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const defaultHeaderList = {
  treatmentId: true,
  subjectId: true,
  name: true,
  siteName: true,
  patientId: true,
  type: true,
  Action: true,
  lastUpdateAt: false,
};

export default function Treatment() {
  const router = useRouter();
  const { t } = useTranslation();
  const localeText = useDataGridLocale();
  const [errorMessage, setErrorMessage] = useState("");
  const [treatmentlist, setTreatmentList] = useState<any[]>([]);

  const [columnVisibilityModel, setColumnVisibilityModel] = useState<any>(defaultHeaderList);
  const [sortModel, setSortModel] = useState<any>([
    {
        "field": "subjectId",
        "sort": "desc"
    }
]);
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [totalDataCount, setTotalDataCount] = useState<any>(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const [permission, setPermission] = useState("");

  const [loading, setLoading] = useState(false);
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);
  const [density, setDensity] = useState<any>("standard");
  const [filterModel, setFilterModel] = useState<any>({
    items: [
      {
        field: "treatmentId",
        operator: "contains",
        value: "",
      },
    ],
  });

  useEffect(() => {
    setPermission(checkPermission("treatments", "full"));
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
        if (typeof userPreferences["grid-treatment"] === "object") {
          parsedPreference = userPreferences["grid-treatment"];
        } else {
          parsedPreference = JSON.parse(userPreferences["grid-treatment"]);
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
      const { treatmentId, subjectId, name, siteName, patientId } =
        visibleFields || {};
      defaultHeaderList.treatmentId = treatmentId;
      defaultHeaderList.subjectId = subjectId;
      defaultHeaderList.name = name;
      defaultHeaderList.siteName = siteName;
      defaultHeaderList.patientId = patientId;

      // This field should always be visible
      defaultHeaderList.Action = true;
    };

    fetchVisibleFields();
  }, [userPreferences, t, getVisibleFieldsFromBackend]);

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  useEffect(() => {
    const getTreatmentlist = async () => {
      try {
        if (paginationModel && paginationModel?.pageSize) {
          const token = localStorage.getItem("token");
          if (!token) {
            router.push("/login");
          } else {
            setLoading(true);
            const url =
              `${baseUrl}treatment/list?page=${paginationModel?.page}&pagesize=${paginationModel?.pageSize}` +
              (paginationModel?.page >= 1
                ? `&totalcount=${totalDataCount}`
                : "");
            const response = await fetch(url, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            });

            if (response.ok) {
              setLoading(false);
              const data = await response.json();
              setTreatmentList(data.Treatmentlist.data);
              setTotalDataCount(data.Treatmentlist.totalcount);
            } else if (response.status === 401) {
              router.push("/login");
            } else {
              const errorData = await response.json();
              setErrorMessage(errorData.error);
              setLoading(false);
              console.error("Failed to fetch roles:", response.statusText);
            }
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        setLoading(false);
        console.error("An error occurred:", error);
      }
    };
    getTreatmentlist();
  }, [router, paginationModel]);

  useEffect(() => {
    if (userPreferences) {
      let gridUserData = userPreferences["grid-treatment"];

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

  const handleFilterModelChange = (newModel: any) => {
    setFilterModel(newModel);
  };

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={handleButtonClick} hasPreference={true}/>;
  }; 

  const handleButtonClick = async () => {
    const payload: any = {
      "grid-treatment": JSON.stringify({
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

          currentData["grid-treatment"] = payload["grid-treatment"];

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

  const handleEditClick = (treatmentId: any) => {
    return () => {
      router.push(`/treatment/edit/${treatmentId}`);
    };
  };

  const getColorByStatus = (status: any) => {
    if ([0, 5].includes(status)) {
      return "blue";
    } else if ([10, 20].includes(status)) {
      return "orange";
    } else if ([30].includes(status)) {
      return "green";
    } else if ([40].includes(status)) {
      return "red";
    }
  };

  const getTooltipTitle = (index: number) => {
    switch (index) {
      case 0:
        return t("Treatment.journeyList.patientOnBoard");
      case 1:
        return t("Treatment.journeyList.drugProductOrder");
      case 2:
        return t("Treatment.journeyList.sampleCollection");
      case 3:
        return t("Treatment.journeyList.drugProduction");
      case 4:
        return t("Treatment.journeyList.infusion");
    }
  };

  const CircleIndicator = ({ value }: any) => {

    return (
      <Grid container spacing={0}>
        <Grid item>
          {value.map((element: any, index: any) => {
            if (element.status === 0) {
              const isStepComplete = value[index + 1]?.status > 5;
              return (
                // <Tooltip key={index} title={getTooltipTitle(index)}>
                  <StyledIconButton key={index} >
                    <SkipStepIcon fontSize= "small" key={index} sx={{ color: isStepComplete?"#3eb75e":"#c2c2c2", ":hover": "none"}}
                    //sx={{ color: "white", ":hover": "none" }} 
                    />
                  </StyledIconButton>
                // </Tooltip>
              );
            } else if (element.status === 5) {
              return (
                <Tooltip key={index} title={getTooltipTitle(index)}>
                  <StyledIconButton>
                    <IncompleteStepIcon fontSize= "small" sx={{ color: "#32a0cC" }} />
                    {/* <CircleIcon sx={{ color: "#0290BC" 62C0EC}} /> */}
                  </StyledIconButton>
                </Tooltip>
              );
            } else if (element.status === 10) {
              return (
                <Tooltip key={index} title={getTooltipTitle(index)}>
                  <StyledIconButton>
                    <InProgressStepIcon fontSize= "small" sx={{ color: "#3eb75e" }} />
                    {/* <CircleIcon sx={{ color: "#0290BC" }} /> */}
                  </StyledIconButton>
                </Tooltip>
              );
            } else if (element.status === 20) {
              return (
                <Tooltip key={index} title={getTooltipTitle(index)}>
                  <StyledIconButton>
                    <InProgressStepIcon fontSize= "small" sx={{ color: "#3eb75e"}}/>
                    {/* <CircleIcon sx={{ color: "#003F6F"}}/> */}
                  </StyledIconButton>
                </Tooltip>
              );
            } else if (element.status === 30) {
              return (
                <Tooltip key={index} title={getTooltipTitle(index)}>
                  <StyledIconButton >
                  <CompletedStepIcon fontSize= "small" sx={{color: "#3eb75e" }} />
                  {/* <CheckCircleIcon sx={{ color: "green" }} /> */}
                  </StyledIconButton>
                </Tooltip>
              );
            } else if (element.status === 40) {
              return (
                <Tooltip key={index} title={getTooltipTitle(index)}>
                  <StyledIconButton>
                  <FailStepIcon fontSize= "small" sx={{ color: "#d64040" }} />
                    {/* <ErrorIcon sx={{ color: "red" }} /> */}
                  </StyledIconButton>
                </Tooltip>
              );
            }
          })}
        </Grid>
      </Grid>
    );
  };
  const allColumns = [
    {
      field: "treatmentId",
      headerName: t("Treatment.treatmentId"),
      flex: 0.08,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) =>
        permission ? (
          <Link href={`/treatment/edit/${params.value}`} passHref>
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
      field: "therapyOrganizationName",
      headerName: t("Treatment.sponsorName"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "name",
      headerName: t("Treatment.TherapyName"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "organizationId",
      headerName: t("Treatment.HCPId"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "organizationName",
      headerName: t("Treatment.HCPName"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "subjectId",
      headerName: t("Treatment.subjectId"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "patientId",
      headerName: t("Treatment.patientId"),
      flex: 0.12,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "status",
      headerName: t("Treatment.journey"),
      flex: 0.15, // Increased flex value for the Status column
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (
        <CircleIndicator value={params.row.journeyStages} />
      ),
    },
    {
      field: "lastUpdateAt",
      headerName: t("common.lastUpdateAt"),
      flex: 0.20, // Adjusted flex value for the Last Updated column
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
          flex: 0.08, // Adjusted flex value for the Action column
          headerClassName: "super-app-theme--header",
          renderCell: (params: any) => (
            <Grid container spacing={0}>
              <Grid item>
                <Tooltip title={t("common.edit")}>
                  <IconButton
                    className="icon-button"
                    onClick={handleEditClick(params.row.treatmentId)}
                  >
                    <EditTwoToneIcon className="action-icon" />
                  </IconButton>
                </Tooltip>
              </Grid>
            </Grid>
          ),
        }
      : undefined,
  ].filter(Boolean) as [];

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

  const handleClosePreferenceSnackbar = () => {
    setOpenPreferenceSnackbar(false);
  };

  return (
    <>
      <Grid container className="pageContainer">
        <Grid xs={8}>
          {/* <Typography variant="h4" gutterBottom>
            {t("sidebar.treatment")}
          </Typography> */}
        </Grid>

        {permission === "full" && (
          <Grid xs={4} style={{ textAlign: "right" }} sx={{ mb: 2 }}>
            <Link href={"/treatment/add"}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
              >
                {t("Treatment.addtreatment")}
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
              rows={treatmentlist}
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
              disableRowSelectionOnClick
              onDensityChange={(value) => setDensity(value)}
              filterModel={filterModel}
              onFilterModelChange={handleFilterModelChange}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={(newModel) => {
                setColumnVisibilityModel(newModel);
              }}
              sortModel={sortModel}
              onSortModelChange={(newModel) => {
                setSortModel(newModel);
              }}
              getRowId={(row: any) => row.treatmentId}
              sx={{
                "& .super-app-theme--header": {
                  backgroundColor: "#ddd",
                  color: "black",
                },
              }}
            />
          </div>
        </Grid>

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
