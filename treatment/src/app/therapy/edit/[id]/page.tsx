"use client";
import React, { ChangeEvent, useEffect, useRef, useState } from "react";
import Button from "@mui/material/Button";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Link from "next/link";
import Typography from "@mui/material/Typography";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Checkbox,
  Snackbar,
  Tooltip,
  Autocomplete,
  IconButton,
  DialogContentText,
  FormControlLabel,
} from "@mui/material";
import {
  CancelOutlined,
  CheckCircleOutline,
  HighlightOff,
  LanguageSharp,
} from "@mui/icons-material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import dayjs from "dayjs";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import Tab from "@mui/material/Tab";
import AddIcon from "@mui/icons-material/Add";
import {
  DataGrid,
  GridCellParams,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import { SelectChangeEvent } from "@mui/material";
import { checkPermission, dateFormat } from "@/app/utils/utils";
import { useDataGridLocale } from "../../../utils/dataGridLocale";
import Save from "@mui/icons-material/Save";
import { StyledString } from "next/dist/build/swc";
import { CustomToolbarBase, customToolbarStyles } from "../../../components/CustomToolbarBase";
import AdditionalFields from "@/app/components/AdditionalFields";


const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
const defaultHeaderList = {
  fieldName: true,
  therapyId: true,
  overrideValue: true,
  language: true,
};
const languages = 
[
  {
    name: "English",
    value: "en",
  },
  {
    name: "Deutsch",
    value: "de",
  },
  {
    name: "Français",
    value: "fr",
  },
  {
    name: "Español",
    value: "es",
  },
  {
    name: "Português",
    value: "pt",
  },
  {
    name: "中文",
    value: "zh-CN",
  }
];

interface TreatmentStatus {
  id: number;
  seq: number;
  used?: boolean;
  step: string;
  isRequired: boolean;
  approval: boolean;
  signature: boolean;
  requiredSteps?: string[];
}

const entitiesList = ["All", "Treatment", "Product", "Sample"];
// const integrationTypeList = ["Courier", "Patient", "Product", "Schedule"];
const integrationCourierDropdown = [
  { label: "Marken", value: 1 },
  { label: "World Courier", value: 3 },
  { label: "QuickSTAT", value: 2 },
];

interface SampleTypeList {
  [key: string]: boolean;
}

const EditTherapy = (params: any) => {
  const [therapyId, setTherapyId] = useState("");
  const [name, setName] = useState("");
  const [productName, setProductName] = useState("");
  const [sampleType, setsampleType] = useState("");
  const [sampleTypeList, setsampleTypeList] = useState<SampleTypeList[]>([]);
  const [checkedSamples, setCheckedSamples] = useState<string[]>([]);
  const [types, setTypes] = useState("");
  const [statusdetail, setStatusdetails] = useState("");
  const { t, i18n } = useTranslation();
  const localeText = useDataGridLocale();
  const router = useRouter();
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openLabelSnackbar, setOpenLabelSnackbar] = useState(false);
  const [openCourierSnackbar, setOpenCourierSnackbar] = useState(false);
  const [openIntegrationCourierSnackbar, setOpenIntegrationCourierSnackbar] =
    useState(false);
  const [openUpdateCourierSnackbar, setopenUpdateCourierSnackbar] =
    useState(false);
  const [
    openUpdateIntegrationCourierSnackbar,
    setopenUpdateIntegrationCourierSnackbar,
  ] = useState(false);
  const [openDeleteLabelSnackbar, setOpenDeleteLabelSnackbar] = useState(false);
  const [openDeleteCourierSnackbar, setOpenDeleteCourierSnackbar] =
    useState(false);
  const [openDeleteIntegrationSnackbar, setOpenDeleteIntegrationSnackbar] =
    useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [labelErrorMessage, setLabelErrorMessage] = useState("");
  const [CourierErrorMessage, setCourierErrorMessage] = useState("");
  const [courierDeleteErrorMessage, setCourierDeleteErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isUniqueId, setIsUniqueId] = useState(false);
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [startDate, setStartDate] = useState<any>("");
  const [endDate, setEndDate] = useState<any>("");
  const [drugAvailabilityDelayDefault, setdrugAvailabilityDelayDefault] =
    useState("");
  const [monitoringSampleType, setmonitoringSampleType] = useState("");
  const [modalityType, setmodalityType] = useState("");
  const [modalitySubType, setmodalitySubType] = useState("");
  const [monitoringAfterTreatment, setmonitoringAfterTreatment] = useState("");

  const [orglist, setOrgList] = useState([]);
  const [organizationId, setOrganizationId] = useState<any>(null);

  const [value, setValue] = useState("treatmentStatuses");
  const [IntegrationTab, setIntegrationTab] = useState("CourierManagement");

  const [open, setOpen] = useState(false);
  const [openCourier, setOpenCourier] = useState(false);
  const [openIntegrationCourier, setOpenIntegrationCourier] = useState(false);
  const [openCourierDialog, setOpenCourierDialog] = useState(false);
  const [OpenIntegrationCourierDialog, setOpenIntegrationCourierDialog] =
    useState(false);
  const [sitesWthTherapyFilter, setSiteWithTherapyFilter] = useState<any>([]);
  const [triggerUserListUpdate, setTriggerSiteListUpdate] = useState(false);
  const [countrylist, setCountriesList] = useState<
    { countryCode: string; name: string }[]
  >([]);

  const [usersExcludingOrg, setSitesExcluding] = useState<any>([]);

  const [selectedSites, setSelectedSites] = useState<any>([]);

  const [openAssignedSnackbar, setOpenAssignedSnackbar] = useState(false);
  const [openAssigSnackManufacturer, setOpenAssignedSnackbarManufacturer] =
    useState(false);
  const [openAssignedSnackbarHCP, setOpenAssignedSnackbarHCP] = useState(false);

  const [manufacturerList, setManufacturerList] = useState([]);
  const [labsList, setLabsList] = useState([]);
  const [HCPList, setHCPList] = useState([]);

  const [OpenManufacturer, setOpenManufacturer] = useState(false);
  const [openLabs, setOpenLabs] = useState(false);
  const [OpenHCP, setOpenHCP] = useState(false);

  const [ProductOrgList, setProductOrgList] = useState<any>([]);
  const [labsOrgList, setLabsOrgList] = useState<any>([]);
  const [HCPOrgList, setHCPOrgList] = useState<any>([]);

  const [selectedManufacturer, setSelectedManufacturer] = useState<any>([]);
  const [ManufacturerUpdatelist, setManufacturerUpdate] = useState(false);
  const [labels, setLabels] = useState<any>({});
  const [labelsList, setLabelsList] = useState<any>([]);

  const [courierList, setCourierList] = useState<any>([]);
  const [integrationCourierList, setIntegrationCourierList] = useState<any>([]);
  const [fieldNameList, setFieldNameList] = useState<any>([]);
  const [openLabel, setOpenLabel] = useState(false);
  const [overrideValue, setOverrideValue] = useState("");
  const [language, setLanguage] = useState<any>(languages[0]);
  const [entity, setEntity] = useState<any>("All");
  const [fieldName, setFieldName] = useState<any>("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [labelId, setLabelId] = useState("");
  const [openDialog, setOpenDialog] = useState(false);

  const [courierId, setCourierId] = useState();
  const [courierIdValue, setCourierIdValue] = useState("");
  const [courierNameValue, setcourierNameValue] = useState("");
  const [descriptionValue, setDescriptionValue] = useState("");
  const [defaultType, setDefaultType] = useState("");
  const [courierIntegrationList, setCourierIntegrationList] = useState<any>([]);
  const [courierIntegration, setCourierIntegration] = useState<any>(null);
  const [defaultIntegrationType, setDefaultIntegrationType] =
    useState("Courier");

  const [TreatmentStatusesList, setTreatmentStatusesList] = useState<
    TreatmentStatus[]
  >([]);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [treatmentJourneyList, settreatmentJourneyList] = useState([]);
  const [treatmentJourneyValues, setTreatmentJourneyValues] = useState<
    string[]
  >([]);

  const [th_status, setTh_status] = useState("");
  const [th_site, setTh_site] = useState("");
  const [th_manufacturer, setTh_manufacturer] = useState("");
  const [th_fieldlabels, setTh_fieldlabels] = useState("");
  const [th_couriers, setTh_couriers] = useState("");
  const [th_sample_type, setTh_sampleType] = useState("");

  const [errorMessageSites, setErrorMessageSites] = useState("");
  const [errorMessageManufacturer, setErrorMessageManufacturer] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [countryCode, SetCountryCode] = useState<{
    countryCode: string;
    name: string;
  } | null>(null);
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(
    null
  );
  const [integrationCourierData, setintegrationCourierData] = useState<{
    therapyId: string;
    description: string;
    url: string;
    client_id: string;
    client_secret: string;
    app_key: string;
    courierId: number;
    defaultAccount: string;
  }>({
    therapyId: "",
    description: "",
    url: "",
    client_id: "",
    client_secret: "",
    app_key: "",
    courierId: 0,
    defaultAccount: "",
  });
  const [integrationCourierId, setIntegrationCourierId] = useState();
  // const [additionalFieldCourierId,setAdditionalFieldCourierId] = useState();

  const handlePopClose = () => {
    setAnchorEl(null);
  };

  const popOpen = Boolean(anchorEl);
  const id = open ? "simple-popover" : undefined;

  const defaultTypeList = ["All", "Sample", "Product"];

  const [labelErrors, setLabelErrors] = useState({
    fieldName: "",
    overrideValue: "",
    courierIdValue: "",
    therapyIdValue: "",
    courierNameValue: "",
    defaultType: "",
    countryCode: "",
    descriptionValue: "",
    language: "",
    entity: "",
  });

  const initialCourierErrors = {
    courierIdValue: "",
    therapyIdValue: "",
    courierNameValue: "",
    defaultType: "",
    countryCode: "",
    descriptionValue: "",
    integration: "",
  };
  const [courierErrors, setCourierErrors] = useState(initialCourierErrors);

  const initialIntegrationCourierErrors = {
    therapyId: "",
    description: "",
    url: "",
    client_id: "",
    client_secret: "",
    app_key: "",
    courierId: "",
    defaultAccount: "",
    account_username: "",
    account_password: "",
    billing_center: "",
    project_name: "",
  };
  const [integrationCourierErrors, setIntegrationCourierErrors] = useState(
    initialIntegrationCourierErrors
  );
  const [fields, setFields] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }]);

  const addField = () => {
    setFields([...fields, { key: '', value: '' }]);
  };

  const removeFields = (index: any) => {
    setFields(fields.filter((_, i) => i !== index));
  }

  const handleCheckboxChange = async (
    step: string,
    field: keyof TreatmentStatus,
    rowData: any
  ) => {
    setTreatmentStatusesList((prevStatuses) => {
      const updatedStatuses = [...prevStatuses];

      const statusIndex = updatedStatuses.findIndex(
        (status) => status.step === step
      );

      if (statusIndex !== -1) {
        let newStatus: any;
        if (!rowData[field] as boolean) {
          newStatus = {
            ...updatedStatuses[statusIndex],
            ["used"]:
              (field === "approval" && (!rowData[field] as boolean)) ||
              (field === "signature" && (!rowData[field] as boolean)),
            [field]: !rowData[field] as boolean,
          };
        } else {
          if (field === "used") {
            newStatus = {
              ...updatedStatuses[statusIndex],
              [field]: !rowData[field] as boolean,
              ["approval"]: !rowData[field] as boolean,
              ["signature"]: !rowData[field] as boolean,
            };
          } else {
            newStatus = {
              ...updatedStatuses[statusIndex],
              [field]: !rowData[field] as boolean,
            };
          }
        }

        // if (newStatus.requiredSteps?.length) {
        //   updateDependentStatuses(newStatus, updatedStatuses);
        // }

        updatedStatuses[statusIndex] = newStatus;
      }
      return updatedStatuses;
    });
  };

  const updateDependentStatuses = (
    statusToUpdate: any,
    statuses: TreatmentStatus[]
  ) => {
    const { requiredSteps } = statusToUpdate;

    if (requiredSteps?.length) {
      requiredSteps.forEach((dependentStep: string) => {
        const statusIndex = statuses.findIndex(
          (status) => status.step === dependentStep
        );
        if (statusIndex !== -1) {
          const dependentStatus = statuses[statusIndex];
          statuses[statusIndex] = {
            ...dependentStatus,
            used: true,
          };
          // Recursively update nested dependent statuses
          updateDependentStatuses(statuses[statusIndex], statuses);
        }
      });
    }
  };

  const handleSampleCheckBoxChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    const trimmedName = name.trim();
    if (checked && trimmedName) {
      setCheckedSamples((prevState) => [...prevState, trimmedName]);
    } else if (!checked) {
      setCheckedSamples((prevState) =>
        prevState.filter((item) => item !== trimmedName)
      );
    }
  };

  const handleSelectJourneyStep = (value: string) => {
    if (treatmentJourneyValues.includes(value)) {
      setTreatmentJourneyValues(
        treatmentJourneyValues.filter((prev) => prev !== value)
      );
    } else {
      setTreatmentJourneyValues((prev) => [...prev, value]);
    }
  };

  const handleConfirmDelete = () => {
    if (labelId !== null) {
      handleDelete(labelId);
      setOpenDialog(false);
      setLabelId("");
    }
  };

  const handleConfirmCourierDelete = () => {
    if (courierIdValue !== null) {
      handleCourierDelete();
     
      setCourierIdValue("");
    }
  };

  // const handleConfirmIntegrationDelete = () => {
  //   if (integrationCourierId !== null) {
  //     handleCourierDelete();
  //     setOpenIntegrationCourierDialog(false);
  //     setIntegrationCourierId("");
  //   }
  // }

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setLabelId("");
    setOpenCourierDialog(false);
    setCourierDeleteErrorMessage("")
    setLoading(false)
    setCourierIdValue("");
    setOpenIntegrationCourierDialog(false);
  };

  const handleDelete = async (labelId: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const response = await fetch(`${baseUrl}label/${labelId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });

      if (response.ok) {
        setOpenDeleteLabelSnackbar(true);
        setLoading(false);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await response.json();
        setLabelErrorMessage(errorData.error || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setLoading(false);
      setLabelErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleConfirmIntegrationDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const response = await fetch(
        `${baseUrl}therapy/integration/delete/${integrationCourierId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "DELETE",
        }
      );

      if (response.ok) {
        setOpenDeleteIntegrationSnackbar(true);
        setOpenIntegrationCourierDialog(false);
        setLoading(false);
        setTriggerSiteListUpdate((prev) => !prev);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await response.json();
        setCourierErrorMessage(errorData.error || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setLoading(false);
      setCourierErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleCourierDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const response = await fetch(`${baseUrl}courier/${courierId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });

      if (response.ok) {
        setOpenDeleteCourierSnackbar(true);
        setLoading(false);
        setOpenCourierDialog(false);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        const errorData = await response.json();
        setCourierDeleteErrorMessage(errorData.error || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setCourierDeleteErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={() => { }} hasPreference={false} />;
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

  function fieldLabelToolBar() {
    return (
      <>
        <GridToolbarContainer sx={customToolbarStyles}>
          <GridToolbarColumnsButton />
          <GridToolbarFilterButton />
          <GridToolbarDensitySelector />
          <GridToolbarExport />

          <Box
            sx={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              marginRight: "1%",
              marginBottom: "0.1%",
              marginTop: "0.1%",
            }}
          >
            <IconButton sx={{ p: 0 }}>
              <LanguageSharp sx={{ fontSize: "30px" }} />
            </IconButton>
            <Autocomplete
              id="language"
              options={languages}
              getOptionLabel={(option) => option.name}
              value={language}
              onChange={(event, newValue) =>
                handleLanguageChange(event, newValue)
              }
              renderInput={(params) => (
                <TextField
                  sx={{ "& .MuiInputBase-root": { height: 40 } }}
                  {...params}
                />
              )}
              sx={{ cursor: "pointer", width: 150 }}
            />
          </Box>
        </GridToolbarContainer>
      </>
    );
  }

  const handleLabelChange = (id: any, newValue: any) => {
    setLabelsList(
      labelsList.map((label: any) =>
        label.id === id ? { ...label, newLabel: newValue } : label
      )
    );
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    rowId: any
  ) => {
    if (e.key === "Tab" || e.key === "Enter") {
      saveLabel(rowId);
    }
  };

  const allColumns = [
    {
      field: "defaultLabel",
      headerName: `${t("therapy.additionalFieldsLabels.defaultLabel")}`,
      flex: 0.3,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "newLabel",
      headerName: `${t("therapy.OverrideLabel")}`,
      flex: 0.3,
      headerClassName: "super-app-theme--header",
      editable: true,
      renderEditCell: (params: GridCellParams) => {
        const rowId = params.row.id;
        const currentValue = labelsList.find(
          (label: any) => label.id === rowId
        ).newLabel;
        return (
          <TextField
            sx={{
              width: "100%",
            }}
            value={currentValue}
            onChange={(e) => handleLabelChange(rowId, e.target.value)}
            onBlur={() => saveLabel(rowId)}
            onKeyDown={(e) => handleKeyDown(e, rowId)}
            id="standard-basic"
            variant="standard"
            autoFocus
          />
        );
      },
    },
    {
      field: "screens",
      headerName: `${t("therapy.appearOn")}`,
      flex: 0.15,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const getRowValue = params.value;
        if (getRowValue.includes(", ")) {
          return (
            <>
              {getRowValue.split(", ").map((item: string, index: number) => (
                <span key={index} style={{ display: "block" }}>
                  {item}
                </span>
              ))}
            </>
          );
        } else {
          // If it's a single value, just return the value as is
          return <span>{getRowValue}</span>;
        }
      },
    },
    {
      field: "description",
      headerName: `${t("role.description")}`,
      flex: 0.3,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "dataType",
      headerName: `${t("therapy.additionalFieldsLabels.dataType")}`,
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "key",
      headerName: `${t("therapy.additionalFieldsLabels.key")}`,
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "language",
      headerName: `${t("therapy.language")}`,
      flex: 0.1,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return languages.find((item: any) => item.value === params.value)?.name;
      },
    },
  ];

  const integrationColumns = [
    {
      field: "id",
      headerName: "Id",
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "description",
      headerName: "Description",
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "url",
      headerName: "url",
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "client_id",
      headerName: "Client Id",
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "client_secret",
      headerName: "Client Secret",
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "app_key",
      headerName: "App Key",
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "defaultAccount",
      headerName: "Default Account",
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "Action",
      headerName: t("courierList.action"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (
        <Grid container spacing={0}>
          <Grid item>
            <Tooltip title={t("common.delete")}>
              <IconButton
                onClick={() => {
                  setIntegrationCourierId(params.row.id); //here
                  setDefaultIntegrationType(params.row.type.toString());
                  setintegrationCourierData({
                    therapyId: params.row.therapyId.toString(),
                    description: params.row.description.toString(),
                    url: params.row.url.toString(),
                    client_id: params.row.client_id.toString(),
                    client_secret: params.row.client_secret.toString(),
                    app_key: params.row.app_key.toString(),
                    courierId: params.row.additionalParameters.courier_id,
                    defaultAccount: params.row.defaultAccount.toString(),
                  });
                  const additionalParameters = params.row.additionalParameters;
                  const fieldValues = Object.entries(additionalParameters)
                    .filter(([key]) => key !== "courier_id")
                    .map(([key, value]) => ({
                      key: key,
                      value: String(value),
                    }));
                  setFields(fieldValues);
                  setOpenIntegrationCourier(true);
                  setIsEditMode(true);
                }}
              >
                <EditIcon />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid item>
            <Tooltip title={t("common.delete")}>
              <IconButton
                onClick={() => {
                  setIntegrationCourierId(params.row.id); //here
                  setOpenIntegrationCourierDialog(true);
                }}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      ),
    },
  ];

  const openLabelModal = () => {
    setOpenLabel(true);
    setIsEditMode(false);
  };
  const closeLabel = () => {
    setOpenLabel(false);
    setOverrideValue("");
    setLanguage(null);
    setFieldName(null);
    setIsEditMode(false);
    setLabelErrorMessage("");
  };

  const closeCourier = () => {
    setOpenCourier(false);
    setIsEditMode(false);
    setCourierIdValue("");
    setcourierNameValue("");
    setDescriptionValue("");
    SetCountryCode(null);
    setDefaultType("");
    setCourierErrorMessage("");
    setIsUniqueId(false);
    setIsApiCalled(false);
    setCourierErrors(initialCourierErrors);
    setOpenIntegrationCourier(false);
    setCourierIntegration(null);
  };

  useEffect(() => {
    const getFieldNameList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const url = `${baseUrl}common/fieldNamelist`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            setLoading(false);
            const data = await response.json();

            setFieldNameList(data.fieldNames);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setLoading(false);
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getFieldNameList();
  }, [router]);

  // treatmentStatuses
  useEffect(() => {
    const getTreatmentStatuses = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}therapy/getTreatmentStatus/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            setLoading(false);
            const data = await response.json();
            const formattedData = data?.UpdatedtreatmentStatuses.map(
              (status: any, index: any) => ({
                id: status?.step, // Generate a simple unique id
                ...status,
                used: status?.isRequired || status?.used,
              })
            );
            setTreatmentStatusesList(formattedData);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            console.error("Failed to fetch roles:", response.statusText);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
          }
        }
      } catch (error: any) {
        setLoading(false);
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getTreatmentStatuses();
  }, [router, params.params.id]);

  const getLabelByTherapyId = async (lng:String) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);

        const url = `${baseUrl}label/therapy/${params.params.id}?language=${language.value}`;
        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        });

        if (response.ok) {
          setLoading(false);
          const data = await response.json();          
          const defaultLabels: any = t("Treatment", { returnObjects: true });
          const updatedLabels: any = {};

          data?.labels?.forEach((label: any) => {
            if (!label.defaultLabel) {
              label.defaultLabel = t("therapySpecific."+label.key, {lng: language.value});
            }
            if (label.language === i18n.language) {
              updatedLabels[label.key] = label.newLabel || label.defaultLabel;
            } else {
              updatedLabels["therapy"] = defaultLabels["therapy"];
            }
          });
          setLabels(updatedLabels);
          setLabelsList(data?.labels);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          console.error("Failed to fetch roles:", response.statusText);
          setErrorMessage(errorData.error || "An error occured");
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      setLoading(false);
      console.error("An error occurred:", error);
    }
  };

  useEffect(() => {
    getLabelByTherapyId(language.value);
  }, [
    router,
    i18n.language,
    openLabelSnackbar,
    openDeleteLabelSnackbar,
    params.params.id,
    t,
    language,
  ]);

  useEffect(() => {
    const getTherapyData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}therapy/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            setLoading(false);
            const data = await response.json();
            setName(data.therapy[0]?.name);
            setProductName(data.therapy[0]?.productName);
            setTherapyId(data.therapy[0]?.therapyId);
            setintegrationCourierData((prev) => ({
              ...prev,
              therapyId: data.therapy[0]?.therapyId,
            }));
            setOrganizationId(data.therapy[0]?.ownerOrgId);
            setmodalityType(data.therapy[0]?.modalityType);
            setmodalitySubType(data.therapy[0]?.modalitySubType);
            setTypes(data.therapy[0]?.phase);
            setStatusdetails(data.therapy[0]?.status);
            setdrugAvailabilityDelayDefault(
              data.therapy[0]?.drugAvailabilityDelayDefault
            );
            setStartDate(
              data.therapy[0]?.startDate
                ? dayjs(data.therapy[0]?.startDate)
                : null
            );
            setEndDate(
              data.therapy[0]?.endDate ? dayjs(data.therapy[0]?.endDate) : null
            );
            setsampleType(data.therapy[0]?.sampleTypes.replace(/"/g, ""));
            setmonitoringAfterTreatment(
              data.therapy[0]?.monitoringAfterTreatment
            );
            let sampleTypes = data.therapy[0].sampleTypes;
            let sampleTypesStr = sampleTypes.substring(
              1,
              sampleTypes.length - 1
            );
            const sampleTypesArr = sampleTypesStr.split(",");
            setCheckedSamples(sampleTypesArr);
            // let journeyStepsStr = data.therapy[0].treatmentJourneySteps;
            // let journeySteps = journeyStepsStr.substring(
            //   2,
            //   journeyStepsStr.length - 2
            // );
            // const journeyStepsArr = journeySteps.split(",");
            // setTreatmentJourneyValues(journeyStepsArr);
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
    getTherapyData();
  }, [router, params.params.id]);

  useEffect(() => {
    // alert(checkedSamples)
  }, [checkedSamples]);

  useEffect(() => {
    const getOrgList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}org/list`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setOrgList(data.orglist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            // Handle other HTTP errors
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getOrgList();
  }, [router]);

  // Sites Link With Therapy

  useEffect(() => {
    const getSitesListWiththerapyFilter = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}sites/${params.params.id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setSiteWithTherapyFilter(data.sites);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageSites(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageSites(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getSitesListWiththerapyFilter();
  }, [therapyId, triggerUserListUpdate, router, params.params.id]);

  // All Site List
  useEffect(() => {
    const getSitesListWithExcludingTherapId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}sites/list?therapyId=${therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setSitesExcluding(data.sitelist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageSites(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageSites(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getSitesListWithExcludingTherapId();
  }, [therapyId, triggerUserListUpdate, router]);

  // All Courier List
  useEffect(() => {
    const getCourierListbyTherapId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}courier/list?therapyId=${therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setCourierList(data.Courierlist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageSites(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageSites(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (therapyId) {
      getCourierListbyTherapId();
    }
  }, [
    router,
    therapyId,
    openDeleteCourierSnackbar,
    openCourierSnackbar,
    openCourier,
  ]);

  useEffect(() => {
    const getIntegrationCourierbyTherapId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/get/integrationList?therapyId=${therapyId}&type=${defaultIntegrationType}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            console.log(data);
            setIntegrationCourierList(data.courierIntegrationList);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageSites(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageSites(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (therapyId) {
      getIntegrationCourierbyTherapId();
    }
  }, [
    therapyId,
    openIntegrationCourier,
    openIntegrationCourierSnackbar,
    openDeleteIntegrationSnackbar,
    router,
    defaultIntegrationType,
  ]);

  useEffect(() => {
    const getCourierIntegrationList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/get/integrationList?therapyId=${therapyId}&type=${defaultIntegrationType}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            console.log(data);
            setCourierIntegrationList(data?.courierIntegrationList);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageSites(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageSites(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (therapyId) {
      getCourierIntegrationList();
    }
  }, [therapyId, openCourier]);

  useEffect(() => {
    const getManufacturWithTherapyId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/manufacturer/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setManufacturerList(data.manufacturerList);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageManufacturer(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageManufacturer(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getManufacturWithTherapyId();
  }, [router, params.params.id, therapyId, ManufacturerUpdatelist]);

  useEffect(() => {
    const getLabsWithTherapyId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/labs/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setLabsList(data.labsList);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageManufacturer(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageManufacturer(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getLabsWithTherapyId();
  }, [router, params.params.id, therapyId, ManufacturerUpdatelist]);

  useEffect(() => {
    const getHCPWithTherapyId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/HCP/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setHCPList(data.HCPList);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageManufacturer(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageManufacturer(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getHCPWithTherapyId();
  }, [router, params.params.id, therapyId, ManufacturerUpdatelist]);

  useEffect(() => {
    const getManufacturerListNotPresent = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/productlist?therapyId=${therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setProductOrgList(data.Productlist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageManufacturer(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageManufacturer(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getManufacturerListNotPresent();
  }, [router, therapyId, ManufacturerUpdatelist]);

  useEffect(() => {
    const getLabsListNotPresent = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/labslist?therapyId=${therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setLabsOrgList(data.labslist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageManufacturer(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageManufacturer(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getLabsListNotPresent();
  }, [router, therapyId, ManufacturerUpdatelist]);
  useEffect(() => {
    const getHCP = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/HCPlist?therapyId=${therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setHCPOrgList(data.HCPlist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessageManufacturer(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessageManufacturer(error.message || "An error occurred");
        console.error("An error occurred:", error);
      }
    };
    getHCP();
  }, [router, therapyId, ManufacturerUpdatelist]);

  useEffect(() => {
    setTh_status(checkPermission("th_status", "full"));
    setTh_site(checkPermission("th_sites", "full"));
    setTh_manufacturer(checkPermission("th_manufacturer", "full"));
    setTh_fieldlabels(checkPermission("th_field_labels", "full"));
    setTh_couriers(checkPermission("th_couriers", "full"));
    setTh_sampleType(checkPermission("th_sample_type", "full"));
  }, []);

  useEffect(() => {
    const getCountriesList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}common/countrylist`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setCountriesList(data.countries);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            // Handle other HTTP errors
            console.error("Failed to fetch Countries:", response.statusText);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getCountriesList();
  }, [router]);

  //for sample list
  useEffect(() => {
    const getSamplesList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}therapy/sample/list`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          const data = await response.json();

          if (response.ok) {
            setsampleTypeList(data);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData || "An error occured");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getSamplesList();
  }, [router]);

  //for treatment journey step list
  useEffect(() => {
    const getAllTreatmentJourneySteps = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/treatmentJourneyStep`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );
          const data = await response.json();
          if (response.ok) {
            settreatmentJourneyList(data);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getAllTreatmentJourneySteps();
  }, [router]);

  const handleInputCountry = (event: any, value: any) => {
    const selectedCountry = countrylist.find(
      (country) => country.countryCode === value
    );
    SetCountryCode(selectedCountry || null);
    if (labelErrors.countryCode) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          countryCode: "",
        }));
      }
    }
  };

  const handleInputType = (event: any, value: any) => {
    setDefaultType(value);
    if (labelErrors.defaultType) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          defaultType: "",
        }));
      }
    }
  };

  const handleCourierIntegration = (event: any, getIntegration: any) => {
    console.log("Get Integration Value", getIntegration);
    setCourierIntegration(getIntegration);
  };

  const handleIntegrationCourierId = (event: any, valueObj: any) => {
    // setIntegrationCourierId(valueObj.value);
    setintegrationCourierData((prev) => ({
      ...prev,
      courierId: valueObj.value,
    }));
    if (integrationCourierErrors.courierId) {
      if (valueObj.value) {
        setIntegrationCourierErrors((prevErrors) => ({
          ...prevErrors,
          courierId: "",
        }));
      }
    }
  };

  const [errors, setErrors] = useState({
    therapyId: "",
    name: "",
    productName: "",
    treatmentStatuses: "",
    sampleType: "",
    types: "",
    statusdetail: "",
    startDate: "",
    endDate: "",
    treatmentJourneyStep: "",
    drugAvailabilityDelayDefault: "",
    monitoringSampleType: "",
    modalityType: "",
    modalitySubType: "",
    monitoringAfterTreatment: "",
    organizationId,
  });

  const statusdetails = [
    { value: "Planning", label: "Planning" },
    { value: "InProgress", label: "InProgress" },
    { value: "Close", label: "Close" },
  ];

  const type = [
    { value: "Trial1", label: "Trial1" },
    { value: "Trial2", label: "Trial2" },
    { value: "Trial3", label: "Trial3" },
    { value: "Commercial", label: "Commercial" },
  ];

  const modalityTypes = [
    { value: "Gene", label: "Gene" },
    { value: "Cell", label: "Cell" },
    { value: "Other", label: "Other" },
  ];

  const modalitySubTypes = [
    { value: "Autologous", label: "Autologous" },
    { value: "Allogeneic", label: "Allogeneic" },
    { value: "Other", label: "n/a" },
  ];

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setOpenAssignedSnackbar(false);
    setOpenAssignedSnackbarManufacturer(false);
    setOpenAssignedSnackbarHCP(false);
    setOpenLabelSnackbar(false);
    setOpenCourierSnackbar(false);
    setOpenDeleteCourierSnackbar(false);
    setOpenDeleteLabelSnackbar(false);
    setopenUpdateCourierSnackbar(false);
    setOpenIntegrationCourierSnackbar(false);
    setopenUpdateIntegrationCourierSnackbar(false);
    setOpenDeleteIntegrationSnackbar(false);
  };

  const handleFieldNameChange = (event: any, value: any) => {
    labelErrors.fieldName = "";
    setFieldName(value);
    if (labelErrors.fieldName) {
      if (value.trim()) {
        setLabelErrors((prevErrors) => ({
          ...prevErrors,
          fieldName: "",
        }));
      }
    }
  };
  const handleLanguageChange = (event: any, value: any) => {
    setLanguage(value);
  };

  const handleEntityChange = (event: any, value: any) => {
    labelErrors.entity = "";
    setEntity(value);
    if (labelErrors.entity) {
      if (value.trim()) {
        setLabelErrors((prevErrors) => ({
          ...prevErrors,
          entity: "",
        }));
      }
    }
  };

  // const formatDate = (date: any) => {
  //   const month = String(date.$d.getMonth() + 1).padStart(2, "0");
  //   const day = String(date.$d.getDate()).padStart(2, "0");
  //   const year = date.$d.getFullYear();

  //   return `${year}-${month}-${day}`;
  // };

  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!therapyId.trim()) {
      newErrors.therapyId = "Therapy Id is required";
      isValid = false;
    }
    if (!name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    }

    if (!modalityType.trim()) {
      newErrors.modalityType = "Modality type is required";
      isValid = false;
    }

    if (!modalitySubType.trim()) {
      newErrors.modalitySubType = "Modality sub type is required";
      isValid = false;
    }

    if (!types.trim()) {
      newErrors.types = "Phase is required";
      isValid = false;
    }

    if (!statusdetail.trim()) {
      newErrors.statusdetail = "Status is required";
      isValid = false;
    }

    if (!startDate?.$d) {
      newErrors.startDate = "Start Date is required";
      isValid = false;
    }

    if (startDate && endDate && dayjs(startDate).isAfter(dayjs(endDate))) {
      newErrors.startDate = "Start Date must be before End Date";
      newErrors.endDate = "End Date must be after Start Date";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const validateCourierFields = () => {
    let isValid = true;
    if (!courierIdValue.trim()) {
      setCourierErrors((prevErrors) => ({
        ...prevErrors,
        courierIdValue: "Courier ID is required",
      }));
      isValid = false;
    }
    if (!courierNameValue.trim()) {
      setCourierErrors((prevErrors) => ({
        ...prevErrors,
        courierNameValue: "Courier name is required",
      }));
      isValid = false;
    }
    if (!descriptionValue.trim()) {
      setCourierErrors((prevErrors) => ({
        ...prevErrors,
        descriptionValue: "Description is required",
      }));
      isValid = false;
    }
    if (countryCode == null) {
      setCourierErrors((prevErrors) => ({
        ...prevErrors,
        countryCode: "Country is required",
      }));
      isValid = false;
    }
    if (!defaultType.trim()) {
      setCourierErrors((prevErrors) => ({
        ...prevErrors,
        defaultType: "Type is required",
      }));
      isValid = false;
    }

    return isValid;
  };

  const validateIntegrationCourierFields = () => {
    let isValid = true;
    if (!integrationCourierData.url.trim()) {
      setIntegrationCourierErrors((prevErrors) => ({
        ...prevErrors,
        url: "URL is required",
      }));
      isValid = false;
    }
    if (!integrationCourierData.courierId) {
      setIntegrationCourierErrors((prevErrors) => ({
        ...prevErrors,
        courierId: "Courier Id is required",
      }));
      isValid = false;
    }
    if (!integrationCourierData.client_id.trim()) {
      setIntegrationCourierErrors((prevErrors) => ({
        ...prevErrors,
        client_id: "Client Id is required",
      }));
      isValid = false;
    }
    if (!integrationCourierData.client_secret.trim()) {
      setIntegrationCourierErrors((prevErrors) => ({
        ...prevErrors,
        client_secret: "Client Secret is required",
      }));
      isValid = false;
    }
    if (!integrationCourierData.app_key.trim()) {
      setIntegrationCourierErrors((prevErrors) => ({
        ...prevErrors,
        app_key: "App Key is required",
      }));
      isValid = false;
    }
    if (!integrationCourierData.defaultAccount.trim()) {
      setIntegrationCourierErrors((prevErrors) => ({
        ...prevErrors,
        defaultAccount: "Default Accountant is required",
      }));
      isValid = false;
    }
    return isValid;
  };

  const updateTherapyData = async () => {
    if (!validateFields()) return;

    // Combine modifiedRows and true value records into a single array
    const trueValueRecords = TreatmentStatusesList.filter(
      (status) => status.used || status.approval || status.signature
    );
    // Filter combined statuses based on used, approval, or signature
    const filteredTrueJourneySteps = trueValueRecords
      .filter((status) => status.used || status.approval || status.signature)
      .map(({ step, signature, approval }) => ({ step, signature, approval }));

    //Add AutoMapping Of requiredSteps used approval signature

    const checkedSamplesString = `[${checkedSamples.join(",")}]`;

    const therapyData = {
      therapyId,
      name,
      modalityType,
      modalitySubType,
      productName,
      sampleTypes: checkedSamplesString.replace(/^\[\s*,/, "["),
      phase: types,
      treatmentStatuses: "[]",
      status: statusdetail,
      startDate: startDate ? dateFormat(startDate) : null,
      endDate: endDate ? dateFormat(endDate) : null,
      treatmentJourneySteps: filteredTrueJourneySteps,
      drugAvailabilityDelayDefault,
      monitoringSampleType,
      monitoringAfterTreatment,
      ownerOrgId: organizationId,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      setLoading(true);
      const response = await fetch(`${baseUrl}therapy/edit/${therapyId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(therapyData),
      });

      if (response.ok) {
        setOpenSnackbar(true);
        router.push("/therapy");
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.error || "An error occurred");
        console.error("An error occurred:", errorData);

        if (response.status === 401) {
          router.push("/login");
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateId = async (): Promise<void> => {
    if (!therapyId.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        therapyId: "Therapy Id is required",
      }));
    }

    setIsApiCalled(false);
    if (therapyId !== "") {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}courier/verifyid/${courierIdValue}`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );
          const data = await response.json();
          if (response.ok) {
            setIsApiCalled(true);
            setIsUniqueId(!data.isDuplicate);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            setIsApiCalled(true);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setIsApiCalled(true);
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const handleInputChange = (event: any, value: any) => {
    setOrganizationId(value);
    if (errors.organizationId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          organizationId: "",
        }));
      }
    }
  };

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const handleIntegrationTabChange = (
    event: React.SyntheticEvent,
    newValue: string
  ) => {
    switch (newValue) {
      case "CourierManagement":
        setDefaultIntegrationType("Courier");
        break;
    }
    setIntegrationTab(newValue);
  };

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setOpenIntegrationCourier(false);
  };

  const handleOpenCourier = () => {
    setOpenCourier(true);
  };

  const handleOpenCourierManagement = () => {
    setIsEditMode(false);
    // therapyId: string;
    // description: string;
    // url: string;
    // client_id: string;
    // client_secret: string;
    // app_key: string;
    // courierId: number;
    // defaultAccount: string;
    // account_username: string,
    // account_password: string,
    // project_name: string,
    // billing_center: string
    setintegrationCourierData((prev) => ({
      ...prev,
      description: "",
      url: "",
      client_id: "",
      client_secret: "",
      app_key: "",
      defaultAccount: "",
      courierId: 0,
    }));
    setFields([{ key: "", value: "" }]);
    setOpenIntegrationCourier(true);
  };

  const handleSelectionChange = (newSelection: any) => {
    setSelectedSites(newSelection);
  };

  const assignSites = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}sites/add/${therapyId}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(selectedSites),
        });
        if (response.ok) {
          setLoading(false);
          setOpenAssignedSnackbar(true);
          setTriggerSiteListUpdate((prev) => !prev);
          setOpen(false);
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
      console.error("An error occurred:", error);
    }
  };

  const SiteListColumns = [
    {
      field: "siteId",
      headerName: t("SiteList.siteId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "siteName",
      headerName: t("SiteList.siteName"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "type",
      headerName: t("SiteList.type"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "street1",
      headerName: t("SiteList.street1"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "street2",
      headerName: t("SiteList.street2"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "city",
      headerName: t("SiteList.city"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "state",
      headerName: t("SiteList.state"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "country",
      headerName: t("SiteList.country"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
  ];

  const courierListColumns = [
    {
      field: "courierId",
      headerName: t("courierList.courierId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "therapyId",
      headerName: t("courierList.therapyId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "courierName",
      headerName: t("courierList.courierName"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "description",
      headerName: t("courierList.description"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "defaultForCountry",
      headerName: t("courierList.defaultForCountry"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "defaultForType",
      headerName: t("courierList.defaultForType"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "integrationId",
      headerName: t("courierList.integration"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    th_couriers === "full"
      ? {
          field: "Action",
          headerName: t("courierList.action"),
          flex: 0.1,
          headerClassName: "super-app-theme--header",
          renderCell: (params: any) => (
            <Grid container spacing={0}>
              <Grid item>
                <Tooltip title={t("common.delete")}>
                  <IconButton
                    onClick={() => {
                      setCourierId(params.row.id);
                      setCourierIdValue(params.row.courierId);
                      setOpenCourier(true);
                      setIsEditMode(true);
                      setcourierNameValue(params.row.courierName);
                      setDescriptionValue(params.row.description);
                      const countryObj = countrylist.find(
                        (country) =>
                          country.countryCode === params.row.defaultForCountry
                      );
                      SetCountryCode(countryObj || null);
                      setDefaultType(params.row.defaultForType);
                      if (params.row && params.row.integrationId) {
                        const getCourierIntegration =
                          courierIntegrationList.find(
                            (item: any) => item.id === params.row.integrationId
                          );
                        setCourierIntegration(getCourierIntegration);
                      }
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>
              </Grid>
              <Grid item>
                <Tooltip title={t("common.delete")}>
                  <IconButton
                    onClick={() => {
                      setCourierId(params.row.id);
                      setOpenCourierDialog(true);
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

  const manufacturerColumns = [
    {
      field: "organizationId",
      headerName: t("organization.organizationId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "name",
      headerName: t("organization.name"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "contactName",
      headerName: t("organization.contactName"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "contactEmail",
      headerName: t("organization.contactEmail"),
      flex: 0.2,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "phone",
      headerName: t("organization.phone"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "securityLevel",
      headerName: t("organization.securityLevel"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "alias",
      headerName: t("organization.alias"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    // {
    //   field: 'Action',
    //   headerName: t('users.action'),
    //   flex: 0.10,
    //   headerClassName: 'super-app-theme--header',
    //   hideable: false,
    //   renderCell: (params: any) => (
    //     <Grid container spacing={0}>
    //       <Grid item>
    //         <Tooltip title="Edit">
    //           <IconButton>
    //             <Link href={`/organization/edit/${params.row.organizationId}`}>
    //               <EditIcon />
    //             </Link>
    //           </IconButton>
    //         </Tooltip>
    //       </Grid>
    //       <Grid item>
    //         <Tooltip title="Delete">
    //           <IconButton onClick={() => {
    //             setSelectedOrganizationId(params.row.organizationId);
    //             setOpenDialog(true);
    //           }}>
    //             <DeleteIcon />
    //           </IconButton>
    //         </Tooltip>
    //       </Grid>
    //     </Grid>
    //   ),
    // },
  ];

  const handleOpenmanufacturer = () => {
    setOpenManufacturer(true);
  };

  const handleManufacturerClose = () => {
    setOpenManufacturer(false);
  };

  const handleOpenLabs = () => {
    setOpenLabs(true);
  };

  const handleLabsClose = () => {
    setOpenLabs(false);
  };

  const handleOpenHCP = () => {
    setOpenHCP(true);
  };

  const handleHCPClose = () => {
    setOpenHCP(false);
  };

  const handleSelectionManufacturer = (newSelection: any) => {
    setSelectedManufacturer(newSelection);
  };

  const assignManufacturerOrg = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}therapy/addManufactureOrg/${therapyId}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(selectedManufacturer),
          }
        );
        if (response.ok) {
          setLoading(false);
          setOpenAssignedSnackbarManufacturer(true);
          setManufacturerUpdate((prev) => !prev);
          setOpenManufacturer(false);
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
      console.error("An error occurred:", error);
    }
  };

  const assignLabOrg = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}therapy/addLabOrg/${therapyId}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(selectedManufacturer),
          }
        );
        if (response.ok) {
          setLoading(false);
          setOpenAssignedSnackbarManufacturer(true);
          setManufacturerUpdate((prev) => !prev);
          setOpenLabs(false);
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
      console.error("An error occurred:", error);
    }
  };

  const assignHCPOrg = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}therapy/addHCPOrg/${therapyId}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(selectedManufacturer),
          }
        );
        if (response.ok) {
          setLoading(false);
          setOpenAssignedSnackbarHCP(true);
          setManufacturerUpdate((prev) => !prev);
          setOpenHCP(false);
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
      console.error("An error occurred:", error);
    }
  };

  const validateLabelFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!isEditMode ? !language.trim() : !language?.value.trim()) {
      newErrors.language = "Language is required";
      isValid = false;
    }

    if (!isEditMode ? !fieldName.trim() : !fieldName?.value.trim()) {
      newErrors.fieldName = "Field Name is required";
      isValid = false;
    }

    if (!overrideValue.trim()) {
      newErrors.overrideValue = "OverRide is required";
      isValid = false;
    }
    if (!entity.trim()) {
      newErrors.overrideValue = "Entity is required";
      isValid = false;
    }
    setLabelErrors(newErrors);
    return isValid;
  };

  const saveLabel = async (id: any) => {
    const fieldLabel = labelsList.find((label: any) => label.id === id);

    const payload = {
      therapyId: therapyId,
      language: fieldLabel.language,
      fieldName: fieldLabel.key,
      entity: fieldLabel.screens,
      overrideValue: fieldLabel.newLabel,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}label/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          const data = await response.json();
          // setOpenLabelSnackbar(true);
          // setOpenLabel(false);
          // setOverrideValue("");
          // setLanguage(null);
          // setFieldName(null);
          setLoading(false);
          // setIsEditMode(false);
          setLabelErrorMessage("");
          setRefreshKey((val: any) => (val ? 0 : 1));
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setLabelErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLabelErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const saveCourier = async () => {
    if (!validateCourierFields()) {
      return;
    }

    const payload = {
      courierId: courierIdValue,
      therapyId: therapyId,
      courierName: courierNameValue,
      description: descriptionValue,
      defaultForCountry: countryCode,
      defaultForType: defaultType,
      externalIntegrationId: courierIntegration?.id,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}courier/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setOpenCourierSnackbar(true);
          setOpenCourier(false);
          setLoading(false);
          setIsEditMode(false);
          setCourierIdValue("");
          setcourierNameValue("");
          setDescriptionValue("");
          SetCountryCode(null);
          setDefaultType("");
          setCourierErrorMessage("");
          setIsUniqueId(false);
          setIsApiCalled(false);
          setCourierIntegration(null);
          setCourierErrors(initialCourierErrors);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setCourierErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setCourierErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const saveIntegrationCourier = async () => {
    if (!validateIntegrationCourierFields()) {
      return;
    }
    const additionalParameters = {
      courier_id: integrationCourierData.courierId,
      ...fields.reduce((acc: any, field) => {
        acc[field.key] = field.value;
        return acc;
      }, {}),
    };

    const payload = {
      therapyId: integrationCourierData?.therapyId,
      description: integrationCourierData?.description,
      url: integrationCourierData?.url,
      client_id: integrationCourierData?.client_id,
      client_secret: integrationCourierData?.client_secret,
      app_key: integrationCourierData?.app_key,
      type: defaultIntegrationType,
      defaultAccount: integrationCourierData?.defaultAccount,
      additionalParameters: JSON.stringify(additionalParameters),
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}therapy/addIntegration`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setOpenIntegrationCourierSnackbar(true);
          setOpenIntegrationCourier(false);
          setLoading(false);
          setIsEditMode(false);
          setintegrationCourierData({
            therapyId: therapyId,
            description: "",
            url: "",
            client_id: "",
            client_secret: "",
            app_key: "",
            courierId: 0,
            defaultAccount: "",
          });
          setFields([{ key: "", value: "" }]);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      console.error("An error occurred:", error);
    }
  };

  const updateIntegrationCourier = async () => {
    const additionalParameters = {
      courier_id: integrationCourierData.courierId,
      ...fields.reduce((acc: any, field) => {
        acc[field.key] = field.value;
        return acc;
      }, {}),
    };
    const payload = {
      therapyId: integrationCourierData.therapyId,
      description: integrationCourierData.description,
      url: integrationCourierData.url,
      client_id: integrationCourierData.client_id,
      client_secret: integrationCourierData.client_secret,
      app_key: integrationCourierData.app_key,
      type: defaultIntegrationType,
      defaultAccount: integrationCourierData.defaultAccount,
      id: integrationCourierId, //here
      additionalParameters: JSON.stringify(additionalParameters),
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}therapy/integrationCourier/edit/${integrationCourierId}`, //here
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
          setopenUpdateIntegrationCourierSnackbar(true);
          setOpenIntegrationCourier(false);
          setintegrationCourierData({
            therapyId: therapyId,
            description: "",
            url: "",
            client_id: "",
            client_secret: "",
            app_key: "",
            courierId: 0,
            defaultAccount: "",
          });
          setFields([{ key: "", value: "" }]);
          setLoading(false);
          setIsEditMode(false);
          setIntegrationCourierErrors(initialIntegrationCourierErrors);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setLabelErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLabelErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const updateLabel = async () => {
    if (!validateLabelFields()) {
      return;
    }

    const checkFieldName: any = labelsList.find(
      (label: any) => label.fieldName == fieldName
    );
    if (
      checkFieldName?.fieldName == fieldName &&
      checkFieldName?.language == language
    ) {
      setLabelErrorMessage("Field Name with same Language Already Exists");

      return;
    }
    const payload = {
      therapyId: therapyId,
      language: language.value,
      fieldName: fieldName.value,
      entity,
      overrideValue,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}label/edit/${labelId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setOpenLabelSnackbar(true);
          setOpenLabel(false);
          setOverrideValue("");
          setLanguage(null);
          setFieldName(null);
          setLoading(false);
          setIsEditMode(false);
          setLabelErrorMessage("");
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setLabelErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLabelErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const updateCourier = async () => {
    if (!validateCourierFields()) {
      return;
    }

    const payload = {
      courierId: courierIdValue,
      therapyId: therapyId,
      courierName: courierNameValue,
      description: descriptionValue,
      defaultForCountry: countryCode?.countryCode,
      defaultForType: defaultType,
      externalIntegrationId: courierIntegration?.id,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}courier/edit/${courierId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setopenUpdateCourierSnackbar(true);
          setOpenCourier(false);
          setLoading(false);
          setIsEditMode(false);
          setCourierIdValue("");
          setcourierNameValue("");
          setDescriptionValue("");
          SetCountryCode(null);
          setDefaultType("");
          setCourierErrorMessage("");
          setIsUniqueId(false);
          setIsApiCalled(false);
          setCourierIntegration(null);
          setCourierErrors(initialCourierErrors);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setLabelErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLabelErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const columns = [
    {
      field: "used",
      headerName: t("therapy.treatmentJourney.header.used"),
      width: 100,
      renderCell: (params: any) => (
        <Checkbox
          disabled={params.row.isRequired}
          checked={params.row.isRequired || params.row.used}
          onChange={() => handleCheckboxChange(params.id, "used", params.row)}
        />
      ),
    },
    {
      field: "step",
      headerName: t("therapy.treatmentJourney.header.step"),
      width: 300,
      renderCell: (params: any) => {
        return (
          <div style={{ display: "flex", alignItems: "center", height: "100%" }}>
            {t("common.meta.journeyStep." + params.value)}
          </div>
        );
      }
    },
    {
      field: "approval",
      headerName: t("therapy.treatmentJourney.header.approval"),
      width: 200,
      renderCell: (params: any) => (
        <Checkbox
          checked={params.value}
          onChange={() =>
            handleCheckboxChange(params.id, "approval", params.row)
          }
        />
      ),
    },
    {
      field: "signature",
      headerName: t("therapy.treatmentJourney.header.signature"),
      width: 200,
      renderCell: (params: any) => (
        <Checkbox
          checked={params.value}
          onChange={() =>
            handleCheckboxChange(params.id, "signature", params.row)
          }
        />
      ),
    },
    {
      field: "stage",
      headerName: t("therapy.treatmentJourney.header.stage"),
      width: 300,
      renderCell: (params: any) => { 
        return (
        <div style={{ display: "flex", alignItems: "center", height: "100%" }}
          >
          {t("common.meta.journeyStage." + params.value)}
        </div>
        )}
    },
  ].filter(Boolean) as [];

  const handleRowSelectionModelChange = (newSelection: any) => {
    setSelectedRow(
      newSelection.length > 0 ? (newSelection[0] as number) : null
    );
  };

  const handleAdditionalParameters = (
    index: number,
    type: "key" | "value",
    event: any
  ) => {
    const newFields = [...fields];
    newFields[index][type] = event.target.value;
    setFields(newFields);
  };

  return (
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

      <Grid container spacing={2} className="actionContainer" sx={{ pt: 1 }}>
        {/* <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            {t("therapy.edittherapy")}
          </Typography>
        </Grid> */}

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
            className="readonly"
            id="therapyId"
            size="small"
            label={labels.therapyId || t("therapy.therapyId")}
            fullWidth
            inputProps={{ readOnly: true }}
            value={therapyId}
            error={Boolean(errors.therapyId)}
            helperText={errors.therapyId}
            onChange={(e) => {
              const newtherapyId = e.target.value;
              setTherapyId(newtherapyId);
              if (errors.therapyId) {
                if (newtherapyId.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    therapyId: "",
                  }));
                }
              }
            }}
          />
        </Grid>

        <Grid item xs={4} style={{ marginTop: "8px" }}>
          <Autocomplete
            id="organizationId"
            options={orglist}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.organizationId
            }
            freeSolo={true}
            fullWidth
            autoHighlight
            value={organizationId}
            onChange={(event, newValue) =>
              handleInputChange(event, newValue ? newValue.organizationId : "")
            }
            renderInput={(params) => (
              <TextField
                {...params}
                required
                label={labels.organizationId || t("therapy.organizationId")}
                error={Boolean(errors.organizationId)}
                helperText={errors.organizationId}
              />
            )}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="name"
            size="small"
            label={labels.name || t("therapy.name")}
            fullWidth
            required
            value={name}
            error={Boolean(errors.name)}
            helperText={errors.name}
            onChange={(e) => {
              const newName = e.target.value;
              setName(newName);
              if (errors.name) {
                if (newName.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    name: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!name.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  name: "Name is required",
                }));
              }
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="productName"
            size="small"
            label={labels.productName || t("therapy.productName")}
            fullWidth
            required
            value={productName}
            error={Boolean(errors.productName)}
            helperText={errors.productName}
            onChange={(e) => {
              const newProductName = e.target.value;
              setProductName(newProductName);
              if (errors.productName) {
                if (newProductName.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    productName: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!productName.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  productName: "Product Name is required",
                }));
              }
            }}
          />
        </Grid>

        {/* modalityType */}

        <Grid item xs={4}>
          <FormControl
            fullWidth
            required
            margin="dense"
            size="small"
            error={Boolean(errors.modalityType)}
          >
            <InputLabel id="modalityType-label">
              {labels?.modalityType || t("therapy.modalityType")}
            </InputLabel>
            <Select
              labelId="modalityType-label"
              id="modalityType"
              value={modalityType}
              onChange={(e) => setmodalityType(e.target.value)}
              onBlur={() => {
                if (!modalityType) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    modalityType: "Modality Type is required",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    modalityType: "",
                  }));
                }
              }}
              label={labels.modalityType || t("therapy.modalityType")}
            >
              {modalityTypes.map((level) => (
                <MenuItem key={level.value} value={level.value}>
                  {level.label}
                </MenuItem>
              ))}
            </Select>
            {errors.modalityType && (
              <FormHelperText>{errors.modalityType}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* modalitySubType */}

        <Grid item xs={4}>
          <FormControl
            fullWidth
            required
            margin="dense"
            size="small"
            error={Boolean(errors.modalitySubType)}
          >
            <InputLabel id="modalitySubType-label">
              {labels.modalitySubType || t("therapy.modalitySubType")}
            </InputLabel>
            <Select
              labelId="modalitySubType-label"
              id="modalitySubType"
              value={modalitySubType}
              onChange={(e) => setmodalitySubType(e.target.value)}
              onBlur={() => {
                if (!modalitySubType) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    modalitySubType: "Modality Sub Type is required",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    modalitySubType: "",
                  }));
                }
              }}
              label={labels.modalitySubType || t("therapy.modalitySubType")}
            >
              {modalitySubTypes.map((level) => (
                <MenuItem key={level.value} value={level.value}>
                  {level.label}
                </MenuItem>
              ))}
            </Select>
            {errors.modalitySubType && (
              <FormHelperText>{errors.modalitySubType}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* type */}

        <Grid item xs={4}>
          <FormControl
            fullWidth
            required
            margin="dense"
            size="small"
            error={Boolean(errors.types)}
          >
            <InputLabel id="type-label">
              {labels.type || t("therapy.type")}
            </InputLabel>
            <Select
              labelId="type-label"
              id="types"
              value={types}
              onChange={(e) => setTypes(e.target.value)}
              onBlur={() => {
                if (!type) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    types: "Phase is required",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    types: "",
                  }));
                }
              }}
              label={labels.type || t("therapy.type")}
            >
              {type.map((level) => (
                <MenuItem key={level.value} value={level.value}>
                  {t("common.meta.therapyPhase." + level.label)}
                </MenuItem>
              ))}
            </Select>
            {errors.types && <FormHelperText>{errors.types}</FormHelperText>}
          </FormControl>
        </Grid>

        {/* status */}

        <Grid item xs={4}>
          <FormControl
            fullWidth
            required
            margin="dense"
            size="small"
            error={Boolean(errors.statusdetail)}
          >
            <InputLabel id="status-label">
              {labels.status || t("therapy.status")}
            </InputLabel>
            <Select
              labelId="status-label"
              id="statusdetail"
              value={statusdetail}
              onChange={(e) => setStatusdetails(e.target.value)}
              onBlur={() => {
                if (!statusdetail) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    statusdetail: "status is required",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    statusdetail: "",
                  }));
                }
              }}
              label={labels.status || t("therapy.status")}
            >
              {statusdetails.map((level) => (
                <MenuItem key={level.value} value={level.value}>
                  {level.label}
                </MenuItem>
              ))}
            </Select>
            {errors.statusdetail && (
              <FormHelperText>{errors.statusdetail}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="drugAvailabilityDelayDefault"
            size="small"
            label={
              labels.drugAvailabilityDelayDefault ||
              t("therapy.drugAvailabilityDelayDefault")
            }
            fullWidth
            required
            type="number"
            value={drugAvailabilityDelayDefault}
            error={Boolean(errors.drugAvailabilityDelayDefault)}
            helperText={errors.drugAvailabilityDelayDefault}
            onChange={(e) => {
              const newCity = e.target.value;
              setdrugAvailabilityDelayDefault(newCity);
              if (errors.drugAvailabilityDelayDefault) {
                if (newCity.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    drugAvailabilityDelayDefault: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!drugAvailabilityDelayDefault.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  drugAvailabilityDelayDefault:
                    "Drug Availability Time is required",
                }));
              }
            }}
          />
        </Grid>

        <Grid item xs={4}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                label={labels.startDate || t("therapy.startDate")}
                format={getDateFormat}
                value={dayjs(startDate)}
                sx={{ width: "100%" }}
                onChange={(newValue: any) => setStartDate(newValue)}
                slotProps={{
                  textField: {
                    required: true,
                    error: Boolean(errors.startDate),
                    helperText: errors.startDate,
                  },
                }}
              />
            </DemoContainer>
          </LocalizationProvider>
        </Grid>

        <Grid item xs={4}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                label={labels.endDate || t("therapy.endDate")}
                format={getDateFormat}
                value={dayjs(endDate)}
                onChange={(newValue: any) => setEndDate(newValue)}
                sx={{ width: "100%" }}
                slotProps={{
                  textField: {
                    error: Boolean(errors.endDate),
                    helperText: errors.endDate,
                  },
                }}
              />
            </DemoContainer>
          </LocalizationProvider>
        </Grid>
      </Grid>

      <Box sx={{ width: "100%", typography: "body1", marginTop: "1rem" }}>
        <TabContext value={value}>
          <Box
            sx={{
              backgroundColor: "white",
              borderRadius: "13px",
              padding: "0.2rem 1rem 0 1rem",
              boxShadow: 3,
              borderColor: "divider",
            }}
          >
            <TabList onChange={handleChange} aria-label="lab API tabs example">
              {th_status != "noPermission" && (
                <Tab
                  label={
                    labels.treatmentStatuses ||
                    t("therapy.treatmentJourney.title")
                  }
                  value="treatmentStatuses"
                />
              )}
              <Tab
                label={labels.sampleType || t("therapy.sampleType")}
                value="sampletypes"
              />
              {/* <Tab label={labels.treatmentJourneyStepsTab || t("therapy.treatmentJourneyStepsTab")} value="treatmentJourneySteps" /> */}
              {th_couriers != "noPermission" && (
                <Tab
                  label={labels.couriers || t("therapy.couriers")}
                  value="couriers"
                />
              )}
              {/* {th_site != "noPermission" && <Tab label={labels['locations'] || t("therapy.locations")} value="SitesLocations" />} */}
              {th_manufacturer != "noPermission" && (
                <Tab
                  label={labels.Organizations || t("therapy.clinicalSites")}
                  value="HCP"
                />
              )}
              {th_manufacturer != "noPermission" && (
                <Tab
                  label={labels.Organizations || t("therapy.labs")}
                  value="Labs"
                />
              )}
              {th_manufacturer != "noPermission" && (
                <Tab
                  label={labels.Organizations || t("therapy.manufacturer")}
                  value="Manufacturer"
                />
              )}
              {th_fieldlabels != "noPermission" && (
                <Tab
                  label={labels.fieldLabels || t("therapy.fieldLabels")}
                  value="FieldLabels"
                />
              )}
              <Tab
                label={labels.additionalFields || t("therapy.additionalFields")}
                value="AdditionalFields"
              />
              <Tab
                label={labels.integrations || t("therapy.integrations")}
                value="Integrations"
              />
            </TabList>
          </Box>

          <TabPanel value="sampletypes">
            <div style={{ marginTop: "1rem", padding: "0px" }}>
              <Grid container spacing={2} sx={{ marginTop: "12px" }}>
                {sampleTypeList.map((sample: any) => (
                  <Grid item xs={2} key={sample.sampleTypeId}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          id={sample.sampleTypeId}
                          name={sample.sampleTypeId}
                          disabled={th_sample_type === "readOnly"}
                          checked={checkedSamples.includes(sample.sampleTypeId)}
                          onChange={handleSampleCheckBoxChange}
                        />
                      }
                      label={sample.sampleType}
                    />
                  </Grid>
                ))}
              </Grid>
            </div>
          </TabPanel>

          <TabPanel value="treatmentStatuses">
            {/* <DataGrid
                            rows={TreatmentStatusesList}
                            columns={columns}
                            checkboxSelection={false}
                            disableRowSelectionOnClick={true}
                        // loading={loading}
                        /> */}

            <DataGrid
              rows={TreatmentStatusesList}
              columns={columns}
              checkboxSelection={false}
              disableRowSelectionOnClick={true}
              onRowSelectionModelChange={handleRowSelectionModelChange}
              rowSelectionModel={selectedRow ? [selectedRow] : []}
              hideFooterPagination
              // rowHeight={28}
              getRowHeight={() => "auto"}
            />
          </TabPanel>

          {/* 
                    <TabPanel value="treatmentJourneySteps">
                        <div style={{ marginTop: '1rem', padding: '0px' }}>
                            <Grid container spacing={2} sx={{ marginTop: '12px' }}>
                                {treatmentJourneyList.map((treatmentJourney, index) => (
                                    <Grid item xs={2} key={index}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    id={treatmentJourney[index]}
                                                    name={treatmentJourney[index]}
                                                    checked={
                                                        treatmentJourneyValues.includes(treatmentJourney)
                                                    }
                                                    onChange={() =>
                                                        handleSelectJourneyStep(treatmentJourney)
                                                    }
                                                />
                                            }
                                            label={treatmentJourneyList[index]}
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        </div>
                    </TabPanel> */}

          <TabPanel value="couriers">
            <div style={{ height: 400, width: "100%", marginTop: "0rem" }}>
              {th_couriers === "full" && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleOpenCourier}
                >
                  {t("therapy.couriers")}
                </Button>
              )}
              <div style={{ marginTop: "1rem" }}>
                <DataGrid
                  rows={courierList}
                  columns={courierListColumns}
                  columnHeaderHeight={40}
                  rowHeight={40}
                  getRowId={(row: any) => row.id}
                  slots={{
                    toolbar: () => <CustomToolbar />,
                  }}
                  sx={{
                    "& .super-app-theme--header": {
                      backgroundColor: "#D5D4D4",
                      color: "black",
                    },
                  }}
                />
              </div>
            </div>
          </TabPanel>

          {/* Site Location */}
          <TabPanel value="SitesLocations">
            {errorMessageSites && (
              <Grid item xs={12}>
                <Box bgcolor={"error.light"} display="inline-block" ml={0}>
                  <Alert severity="error">{errorMessageSites}</Alert>
                </Box>
              </Grid>
            )}

            <div style={{ height: 400, width: "100%", marginTop: "0rem" }}>
              {th_site === "full" && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleClickOpen}
                >
                  {t("SiteList.addsiteTotherapy")}
                </Button>
              )}
              <div style={{ marginTop: "1rem" }}>
                <DataGrid
                  rows={sitesWthTherapyFilter}
                  columns={SiteListColumns}
                  columnHeaderHeight={40}
                  rowHeight={40}
                  getRowId={(row: any) => row.siteId}
                  sx={{
                    "& .super-app-theme--header": {
                      backgroundColor: "#D5D4D4",
                      color: "black",
                    },
                  }}
                />
              </div>
            </div>
          </TabPanel>

          <TabPanel value="Labs">
            {errorMessageManufacturer && (
              <Grid item xs={12}>
                <Box bgcolor={"error.light"} display="inline-block" ml={0}>
                  <Alert severity="error">{errorMessageManufacturer}</Alert>
                </Box>
              </Grid>
            )}

            <div style={{ height: 400, width: "100%", marginTop: "0rem" }}>
              {th_manufacturer === "full" && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleOpenLabs}
                >
                  {t("therapy.addLabs")}
                </Button>
              )}
              <div style={{ marginTop: "1rem" }}>
                <DataGrid
                  rows={labsList}
                  columns={manufacturerColumns}
                  columnHeaderHeight={40}
                  rowHeight={40}
                  getRowId={(row: any) => row.organizationId}
                  slots={{
                    toolbar: () => <CustomToolbar />,
                  }}
                  sx={{
                    "& .super-app-theme--header": {
                      backgroundColor: "#D5D4D4",
                      color: "black",
                    },
                  }}
                />
              </div>
            </div>
          </TabPanel>
          <TabPanel value="Manufacturer">
            {errorMessageManufacturer && (
              <Grid item xs={12}>
                <Box bgcolor={"error.light"} display="inline-block" ml={0}>
                  <Alert severity="error">{errorMessageManufacturer}</Alert>
                </Box>
              </Grid>
            )}

            <div style={{ height: 400, width: "100%", marginTop: "0rem" }}>
              {th_manufacturer === "full" && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleOpenmanufacturer}
                >
                  {t("therapy.addmanufacturer")}
                </Button>
              )}
              <div style={{ marginTop: "1rem" }}>
                <DataGrid
                  rows={manufacturerList}
                  columns={manufacturerColumns}
                  columnHeaderHeight={40}
                  rowHeight={40}
                  getRowId={(row: any) => row.organizationId}
                  slots={{
                    toolbar: () => <CustomToolbar />,
                  }}
                  sx={{
                    "& .super-app-theme--header": {
                      backgroundColor: "#D5D4D4",
                      color: "black",
                    },
                  }}
                />
              </div>
            </div>
          </TabPanel>

          <TabPanel value="HCP">
            {errorMessageManufacturer && (
              <Grid item xs={12}>
                <Box bgcolor={"error.light"} display="inline-block" ml={0}>
                  <Alert severity="error">{errorMessageManufacturer}</Alert>
                </Box>
              </Grid>
            )}

            <div style={{ height: 400, width: "100%", marginTop: "0rem" }}>
              {th_manufacturer === "full" && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleOpenHCP}
                >
                  {t("therapy.addHCP")}
                </Button>
              )}
              <div style={{ marginTop: "1rem" }}>
                <DataGrid
                  rows={HCPList}
                  columns={manufacturerColumns}
                  columnHeaderHeight={40}
                  rowHeight={40}
                  getRowId={(row: any) => row.organizationId}
                  slots={{
                    toolbar: () => <CustomToolbar />,
                  }}
                  sx={{
                    "& .super-app-theme--header": {
                      backgroundColor: "#D5D4D4",
                      color: "black",
                    },
                  }}
                />
              </div>
            </div>
          </TabPanel>

          <TabPanel value="FieldLabels">
            <DataGrid
              rows={labelsList}
              columns={allColumns}
              columnHeaderHeight={40}
              getRowHeight={(params: any) => {
                const getScreenValue = params?.model?.screens;
                if (getScreenValue && getScreenValue?.split(", ").length > 1) {
                  return 20 * (getScreenValue?.split(", ").length + 1);
                } else {
                  return 40;
                }
              }}
              key={refreshKey}
              pageSizeOptions={[5, 10, 25, 50, 100]}
              initialState={{
                pagination: { paginationModel: { pageSize: 10, page: 0 } },
                columns: {
                  columnVisibilityModel: {
                    screens: true,
                    description: false,
                    dataType: false,
                    language: false,
                    key: false,
                  },
                },
              }}
              getRowId={(row: any) => row.id}
              slots={{
                toolbar: fieldLabelToolBar,
              }}
              density="compact"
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
                "& .MuiDataGrid-cell": {
                  outline: "none!important",
                  lineHeight: "1.5",
                  pt: 1.1,
                },
              }}
            />
          </TabPanel>
          <TabPanel value="AdditionalFields">
            <AdditionalFields
              therapyId={therapyId}
              getLabelByTherapyId={getLabelByTherapyId}
            />
          </TabPanel>
          <TabPanel value="Integrations">
            <TabContext value={IntegrationTab}>
              <Box
                sx={{
                  backgroundColor: "white",
                  borderRadius: "13px",
                  padding: "0.2rem 1rem 0 1rem",
                  boxShadow: 3,
                  borderColor: "divider",
                }}
              >
                <TabList
                  onChange={handleIntegrationTabChange}
                  aria-label="lab API tabs example"
                >
                  <Tab
                    label={t("therapy.IntegrationTabs.CourierManagement.title")}
                    value="CourierManagement"
                  />
                </TabList>
              </Box>
              <TabPanel value="CourierManagement">
                <div style={{ height: 400, width: "100%", marginTop: "0rem" }}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleOpenCourierManagement}
                  >
                    {t("therapy.Integrations")}
                  </Button>
                  <div style={{ marginTop: "1rem" }}>
                    <DataGrid
                      rows={integrationCourierList}
                      columns={integrationColumns}
                      columnHeaderHeight={40}
                      rowHeight={40}
                      getRowId={(row: any) => row.id}
                      slots={{
                        toolbar: () => <CustomToolbar />,
                      }}
                      sx={{
                        "& .super-app-theme--header": {
                          backgroundColor: "#D5D4D4",
                          color: "black",
                        },
                      }}
                    />
                  </div>
                </div>
              </TabPanel>
            </TabContext>
          </TabPanel>
        </TabContext>
      </Box>
      <Grid xs={12}>
        <DialogActions>
          <Link href={"/therapy"}>
            <Button
              className="cancelButton"
              // variant="outlined" size="large"
            >
              {t("users.cancel")}
            </Button>
          </Link>

          <Button
            className="updateButton"
            // color="primary"
            // variant="contained"
            onClick={updateTherapyData}
          >
            {t("users.update")}
          </Button>
        </DialogActions>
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
          {"Therapy Updated Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openAssignedSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Sites Assigned Successfully"}
        </Alert>
      </Snackbar>

      <Dialog open={open} onClose={handleClose} fullWidth={true} maxWidth="lg">
        <DialogTitle>Select Sites for the Therapy</DialogTitle>
        <DialogContent>
          <div style={{ height: 390, width: "auto" }}>
            <DataGrid
              checkboxSelection
              rows={usersExcludingOrg}
              getRowId={(row: any) => row.siteId}
              columns={SiteListColumns}
              onRowSelectionModelChange={handleSelectionChange}
            />
          </div>
        </DialogContent>
        <DialogActions>
          {selectedSites.length > 0 && (
            <Button
              onClick={assignSites}
              className="assignButton"
              // color="primary" variant="contained"
            >
              {t("buttons.assign")}
            </Button>
          )}
          <Button
            onClick={handleClose}
            className="cancelButton"
            // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={OpenManufacturer}
        onClose={handleManufacturerClose}
        fullWidth={true}
        maxWidth="lg"
      >
        <DialogTitle>
          Select Manufacturer Organization for the Therapy
        </DialogTitle>
        <DialogContent>
          <div style={{ height: 390, width: "auto" }}>
            <DataGrid
              checkboxSelection
              rows={ProductOrgList}
              getRowId={(row: any) => row.organizationId}
              columns={manufacturerColumns}
              onRowSelectionModelChange={handleSelectionManufacturer}
            />
          </div>
        </DialogContent>
        <DialogActions>
          {selectedManufacturer.length > 0 && (
            <Button
              onClick={assignManufacturerOrg}
              // color="primary"
              // variant="contained"
              className="assignButton"
            >
              {t("buttons.assign")}
            </Button>
          )}
          <Button
            onClick={handleManufacturerClose}
            // variant="outlined"
            // size="large"
            className="cancelButton"
          >
            {t("common.cancel")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openLabs}
        onClose={handleLabsClose}
        fullWidth={true}
        maxWidth="lg"
      >
        <DialogTitle>Select Labs Organization for the Therapy</DialogTitle>
        <DialogContent>
          <div style={{ height: 390, width: "auto" }}>
            <DataGrid
              checkboxSelection
              rows={labsOrgList}
              getRowId={(row: any) => row.organizationId}
              columns={manufacturerColumns}
              onRowSelectionModelChange={handleSelectionManufacturer}
            />
          </div>
        </DialogContent>
        <DialogActions>
          {selectedManufacturer.length > 0 && (
            <Button
              onClick={assignLabOrg}
              className="assignButton"
              // color="primary" variant="contained"
            >
              {t("buttons.assign")}
            </Button>
          )}
          <Button
            onClick={handleLabsClose}
            // variant="outlined" size="large"
            className="cancelButton"
          >
            {t("common.cancel")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={OpenHCP}
        onClose={handleHCPClose}
        fullWidth={true}
        maxWidth="lg"
      >
        <DialogTitle>Select HCP Organization</DialogTitle>
        <DialogContent>
          <div style={{ height: 390, width: "auto" }}>
            <DataGrid
              checkboxSelection
              rows={HCPOrgList}
              getRowId={(row: any) => row.organizationId}
              columns={manufacturerColumns}
              onRowSelectionModelChange={handleSelectionManufacturer}
            />
          </div>
        </DialogContent>
        <DialogActions>
          {selectedManufacturer.length > 0 && (
            <Button
              onClick={assignHCPOrg}
              className="assignButton" // color="primary" variant="contained"
            >
              {t("buttons.assign")}
            </Button>
          )}
          <Button
            onClick={handleHCPClose}
            className="cancelButton" // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openLabel}
        onClose={handleClose}
        fullWidth={true}
        maxWidth="md"
      >
        <DialogTitle>{!isEditMode ? "Add Label" : "Update Label"} </DialogTitle>
        {labelErrorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{labelErrorMessage}</Alert>
            </Box>
          </Grid>
        )}
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={4} style={{ marginTop: "8px" }}>
              <Autocomplete
                id="language"
                options={entitiesList}
                getOptionLabel={(option) => option}
                fullWidth
                value={entity}
                onChange={(event, newValue) =>
                  handleEntityChange(event, newValue)
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("therapy.entity")}
                    error={Boolean(labelErrors.entity)}
                    helperText={labelErrors.entity}
                  />
                )}
                onBlur={() => {
                  if (!entity) {
                    setLabelErrors((prevErrors) => ({
                      ...prevErrors,
                      entity: "Entity is required",
                    }));
                  } else {
                    setLabelErrors((prevErrors) => ({
                      ...prevErrors,
                      entity: "",
                    }));
                  }
                }}
              />
            </Grid>

            <Grid item xs={4} style={{ marginTop: "8px" }}>
              <Autocomplete
                id="fieldName"
                options={fieldNameList}
                getOptionLabel={(option) => option.name}
                fullWidth
                value={isEditMode ? fieldName : fieldName?.value}
                onChange={(event, newValue) =>
                  handleFieldNameChange(
                    event,
                    !isEditMode ? (newValue ? newValue.value : "") : newValue
                  )
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("therapy.fieldName")}
                    error={Boolean(labelErrors?.fieldName)}
                    helperText={labelErrors.fieldName}
                  />
                )}
                onBlur={() => {
                  if (!fieldName) {
                    setLabelErrors((prevErrors) => ({
                      ...prevErrors,
                      fieldName: "Field Name is required",
                    }));
                  } else {
                    setLabelErrors((prevErrors) => ({
                      ...prevErrors,
                      fieldName: "",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <Autocomplete
                id="language"
                options={languages}
                getOptionLabel={(option) => option.name}
                fullWidth
                value={isEditMode ? language : language?.value}
                onChange={(event, newValue) =>
                  handleLanguageChange(
                    event,
                    !isEditMode ? (newValue ? newValue.value : "") : newValue
                  )
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("therapy.language")}
                    error={Boolean(labelErrors.language)}
                    helperText={labelErrors.language}
                  />
                )}
                onBlur={() => {
                  if (!fieldName) {
                    setLabelErrors((prevErrors) => ({
                      ...prevErrors,
                      language: "Language is required",
                    }));
                  } else {
                    setLabelErrors((prevErrors) => ({
                      ...prevErrors,
                      language: "",
                    }));
                  }
                }}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="overrideValue"
                size="small"
                label={t("therapy.overrideValue")}
                fullWidth
                value={overrideValue}
                error={Boolean(labelErrors.overrideValue)}
                helperText={labelErrors.overrideValue}
                onChange={(e) => {
                  const newOverrideValue = e.target.value;
                  setOverrideValue(newOverrideValue);
                  if (labelErrors.overrideValue) {
                    if (newOverrideValue.trim()) {
                      setLabelErrors((prevErrors) => ({
                        ...prevErrors,
                        overrideValue: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!overrideValue.trim()) {
                    setLabelErrors((prevErrors) => ({
                      ...prevErrors,
                      overrideValue: "Override Value is required",
                    }));
                  }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={closeLabel}
            className="cancelButton" // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
          {/* {!isEditMode && (
            <Button color="primary" variant="contained" onClick={saveLabel}>
              Save
            </Button>
          )} */}

          {isEditMode && (
            <Button
              className="updateButton" // color="primary" variant="contained"
              onClick={updateLabel}
            >
              {t("common.update")}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={openCourier}
        onClose={handleClose}
        fullWidth={true}
        maxWidth="md"
      >
        <DialogTitle>
          {!isEditMode ? "Add Courier" : "Update Courier"}{" "}
        </DialogTitle>
        {CourierErrorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{CourierErrorMessage}</Alert>
            </Box>
          </Grid>
        )}
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="courierIdValue"
                size="small"
                label={`${t("courierList.courierId")}*`}
                fullWidth
                value={courierIdValue}
                error={Boolean(courierErrors.courierIdValue)}
                helperText={courierErrors.courierIdValue}
                disabled={isEditMode}
                onChange={(e) => {
                  const newCourierIdValue = e.target.value;
                  setCourierIdValue(newCourierIdValue);
                  if (courierErrors.courierIdValue) {
                    if (newCourierIdValue.trim()) {
                      setCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        courierIdValue: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  // handleDuplicateId();
                  if (!courierIdValue.trim()) {
                    setIsUniqueId(false);
                    setIsApiCalled(false);
                    setCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      courierIdValue: "Courier Id is required",
                    }));
                  } else {
                    handleDuplicateId();
                  }
                }}
                InputProps={{
                  endAdornment: isApiCalled ? (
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

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="courierNameValue"
                size="small"
                label={`${t("courierList.courierName")}*`}
                fullWidth
                value={courierNameValue}
                error={Boolean(courierErrors.courierNameValue)}
                helperText={courierErrors.courierNameValue}
                onChange={(e) => {
                  const newcourierNameValue = e.target.value;
                  setcourierNameValue(newcourierNameValue);
                  if (courierErrors.courierNameValue) {
                    if (newcourierNameValue.trim()) {
                      setCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        courierNameValue: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!courierNameValue.trim()) {
                    setCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      courierNameValue: "Courier name is required",
                    }));
                  }
                }}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="descriptionValue"
                size="small"
                label={`${t("courierList.description")}*`}
                fullWidth
                value={descriptionValue}
                error={Boolean(courierErrors.descriptionValue)}
                helperText={courierErrors.descriptionValue}
                onChange={(e) => {
                  const newDescriptionValue = e.target.value;
                  setDescriptionValue(newDescriptionValue);
                  if (courierErrors.descriptionValue) {
                    if (newDescriptionValue.trim()) {
                      setCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        descriptionValue: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!descriptionValue.trim()) {
                    setCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      descriptionValue: "Description is required",
                    }));
                  }
                }}
              />
            </Grid>

            <Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="countryCode"
                options={countrylist}
                getOptionLabel={(country) => country.name}
                fullWidth
                autoHighlight
                value={countryCode}
                onChange={(event, newValue) =>
                  handleInputCountry(
                    event,
                    newValue ? newValue.countryCode : ""
                  )
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`${t("users.countryName")}*`}
                    error={Boolean(courierErrors.countryCode)}
                    helperText={courierErrors.countryCode}
                  />
                )}
                onBlur={() => {
                  if (!countryCode) {
                    setCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      countryCode: "Country is required",
                    }));
                  } else {
                    setCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      countryCode: "",
                    }));
                  }
                }}
              />
            </Grid>

            <Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="defaultType"
                options={defaultTypeList}
                getOptionLabel={(option) => option}
                fullWidth
                autoHighlight
                value={defaultType}
                onChange={(event, newValue) =>
                  handleInputType(event, newValue ?? "")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`${t("courierList.defaultForType")}*`}
                    error={Boolean(courierErrors.defaultType)}
                    helperText={courierErrors.defaultType}
                  />
                )}
                onBlur={() => {
                  if (!defaultType) {
                    setCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      defaultType: "Type is required",
                    }));
                  } else {
                    setCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      defaultType: "",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="courier-integration"
                options={courierIntegrationList}
                getOptionLabel={(option: any) => option.id}
                fullWidth
                autoHighlight
                value={courierIntegration}
                onChange={(event, newValue) =>
                  handleCourierIntegration(event, newValue)
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`${t("courierList.integration")}`}
                    error={Boolean(courierErrors.integration)}
                    helperText={courierErrors.integration}
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={closeCourier}
            className="cancelButton" // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
          {!isEditMode && (
            <Button
              className="saveButton" // color="primary" variant="contained"
              onClick={saveCourier}
            >
              {t("common.save")}
            </Button>
          )}

          {isEditMode && (
            <Button
              className="updateButton" // color="primary" variant="contained"
              onClick={updateCourier}
            >
              {t("common.update")}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={openIntegrationCourier}
        onClose={handleClose}
        fullWidth={true}
        maxWidth="md"
      >
        <DialogTitle>
          {!isEditMode ? "Add Integration" : "Update Integration"}{" "}
        </DialogTitle>
        {/* {CourierErrorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{CourierErrorMessage}</Alert>
            </Box>
          </Grid>
        )} */}
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="integrationCourierDescription"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.description"
                )}*`}
                fullWidth
                value={integrationCourierData?.description}
                onChange={(e) => {
                  const newDescriptionValue = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    description: newDescriptionValue,
                  }));
                }}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="integrationCourierUrl"
                size="small"
                label={`${t("therapy.IntegrationTabs.CourierManagement.url")}*`}
                fullWidth
                value={integrationCourierData?.url}
                error={Boolean(integrationCourierErrors.url)}
                helperText={integrationCourierErrors.url}
                onChange={(e) => {
                  const newUrlValue = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    url: newUrlValue,
                  }));
                  if (integrationCourierErrors.url) {
                    if (newUrlValue.trim()) {
                      setIntegrationCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        url: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!integrationCourierData.url.trim()) {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      url: "URL is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="integrationCourierClientId"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.clientId"
                )}*`}
                fullWidth
                value={integrationCourierData?.client_id}
                error={Boolean(integrationCourierErrors.client_id)}
                helperText={integrationCourierErrors.client_id}
                onChange={(e) => {
                  const newClientIdValue = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    client_id: newClientIdValue,
                  }));
                  if (integrationCourierErrors.client_id) {
                    if (newClientIdValue.trim()) {
                      setIntegrationCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        client_id: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!integrationCourierData.client_id.trim()) {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      client_id: "Client Id is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="integrationCourierClientSecret"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.clientSecret"
                )}*`}
                fullWidth
                value={integrationCourierData?.client_secret}
                error={Boolean(integrationCourierErrors.client_secret)}
                helperText={integrationCourierErrors.client_secret}
                onChange={(e) => {
                  const newClientSecretValue = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    client_secret: newClientSecretValue,
                  }));
                  if (integrationCourierErrors.client_secret) {
                    if (newClientSecretValue.trim()) {
                      setIntegrationCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        client_secret: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!integrationCourierData.client_secret.trim()) {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      client_secret: "Client Secret is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="integrationCourierAppKey"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.appKey"
                )}*`}
                fullWidth
                value={integrationCourierData?.app_key}
                error={Boolean(integrationCourierErrors.app_key)}
                helperText={integrationCourierErrors.app_key}
                onChange={(e) => {
                  const newAppKeyValue = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    app_key: newAppKeyValue,
                  }));
                  if (integrationCourierErrors.app_key) {
                    if (newAppKeyValue.trim()) {
                      setIntegrationCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        app_key: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!integrationCourierData.app_key.trim()) {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      app_key: "App Key is required",
                    }));
                  }
                }}
              />
            </Grid>
            {/*<Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="integrationCourierType"
                options={integrationTypeList}
                getOptionLabel={(option) => option}
                fullWidth
                autoHighlight
                value={defaultIntegrationType}
                onChange={(event, newValue) =>
                  handleIntegrationInputType(event, newValue ?? "")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`${t(
                      "therapy.IntegrationTabs.CourierManagement.type"
                    )}*`}
                    error={Boolean(integrationCourierErrors.type)}
                    helperText={integrationCourierErrors.type}
                  />
                )}
                onBlur={() => {
                  if (!defaultIntegrationType) {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      type: "Type is required",
                    }));
                  } else {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      type: "",
                    }));
                  }
                }}
              />
            </Grid>*/}
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="integrationCourierDefaultAccount"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.defaultAccount"
                )}*`}
                fullWidth
                value={integrationCourierData?.defaultAccount}
                error={Boolean(integrationCourierErrors.defaultAccount)}
                helperText={integrationCourierErrors.defaultAccount}
                onChange={(e) => {
                  const newDefaultAccountValue = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    defaultAccount: newDefaultAccountValue,
                  }));
                  if (integrationCourierErrors.defaultAccount) {
                    if (newDefaultAccountValue.trim()) {
                      setIntegrationCourierErrors((prevErrors) => ({
                        ...prevErrors,
                        defaultAccount: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!integrationCourierData.defaultAccount.trim()) {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      defaultAccount: "Default Account is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="courierId"
                options={integrationCourierDropdown}
                getOptionLabel={(option) => option.label}
                fullWidth
                autoHighlight
                value={integrationCourierDropdown.find(
                  (option) => option.value === integrationCourierData.courierId
                )}
                onChange={(event, newValue) =>
                  handleIntegrationCourierId(event, newValue ?? "")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`${t(
                      "therapy.IntegrationTabs.CourierManagement.courierId"
                    )}*`}
                    error={Boolean(integrationCourierErrors.courierId)}
                    helperText={integrationCourierErrors.courierId}
                  />
                )}
                onBlur={() => {
                  if (!integrationCourierData.courierId) {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      courierId: "Courier Id is required",
                    }));
                  } else {
                    setIntegrationCourierErrors((prevErrors) => ({
                      ...prevErrors,
                      courierId: "",
                    }));
                  }
                }}
              />
            </Grid>

            {/*<Grid item xs={4}>
              <TextField
                margin="dense"
                id="accountNumber"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.accountUserName"
                )}*`}
                fullWidth
                value={integrationCourierData?.account_username}
                onChange={(e) => {
                  const newAccountNumber = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    account_username: newAccountNumber,
                  }));
                }}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="accountPassword"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.accountPassword"
                )}*`}
                fullWidth
                value={integrationCourierData?.account_password}
                onChange={(e) => {
                  const newAccountPassword = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    account_password: newAccountPassword,
                  }));
                }}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="projectName"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.projectName"
                )}*`}
                fullWidth
                value={integrationCourierData?.project_name}
                onChange={(e) => {
                  const newProjectName = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    project_name: newProjectName,
                  }));
                }}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="billingCenter"
                size="small"
                label={`${t(
                  "therapy.IntegrationTabs.CourierManagement.billingCenter"
                )}*`}
                fullWidth
                value={integrationCourierData?.billing_center}
                onChange={(e) => {
                  const newBillingCenter = e.target.value;
                  setintegrationCourierData((prev) => ({
                    ...prev,
                    billing_center: newBillingCenter,
                  }));
                }}
              />
            </Grid>*/}
          </Grid>
          <Box mt={2}>
            <Typography
              style={{ marginBottom: "1%", marginTop: "3%" }}
              variant="h6"
            >
              Additional Parameters
            </Typography>
            {fields.map((field, index) => (
              <Box key={index} display="flex" alignItems="center" mb={2}>
                <TextField
                  label="Key"
                  value={field.key}
                  onChange={(event) =>
                    handleAdditionalParameters(index, "key", event)
                  }
                  style={{ marginRight: 8 }}
                />
                <span style={{ marginRight: "1%" }}>-</span>
                <TextField
                  label="Value"
                  value={field.value}
                  onChange={(event) =>
                    handleAdditionalParameters(index, "value", event)
                  }
                />
                <Button
                  color="primary"
                  onClick={() => removeFields(index)}
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    minWidth: 0,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    "&:hover": {
                      backgroundColor: "transparent",
                    },
                  }}
                >
                  <CancelOutlined />
                </Button>
              </Box>
            ))}
            <Grid style={{ marginTop: "1%" }} item xs={4}>
              <Button
                startIcon={<AddIcon />}
                color="primary"
                variant="contained"
                onClick={addField}
              >
                {t(
                  "therapy.IntegrationTabs.CourierManagement.additionalParameters"
                )}
              </Button>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={closeCourier}
            className="cancelButton" // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
          {!isEditMode && (
            <Button
              // color="primary"
              // variant="contained"
              className="saveButton"
              onClick={saveIntegrationCourier}
            >
              {t("common.save")}
            </Button>
          )}

          {isEditMode && (
            <Button
              // color="primary"
              // variant="contained"
              className="updateButton"
              onClick={updateIntegrationCourier}
            >
              {t("common.update")}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={openDialog}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this Label?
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
            // color="primary"
            className="deleteButton"
            autoFocus
          >
            {t("buttons.confirm")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openCourierDialog}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this Courier?
          </DialogContentText>
        </DialogContent>
        {courierDeleteErrorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{courierDeleteErrorMessage}</Alert>
            </Box>
          </Grid>
        )}
        <DialogActions>
          <Button
            onClick={handleCancelDelete}
            className="cancelButton"
            // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirmCourierDelete}
            // color="primary"
            className="deleteButton"
            autoFocus
          >
            {t("buttons.confirm")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={OpenIntegrationCourierDialog}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this Integration Courier?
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
            onClick={handleConfirmIntegrationDelete}
            // color="primary"
            className="deleteButton"
            autoFocus
          >
            {t("buttons.confirm")}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={openAssigSnackManufacturer}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Manufacturer Assigned Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openAssignedSnackbarHCP}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"HCP Assigned Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openLabelSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Label Saved Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openUpdateCourierSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Courier updated Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openCourierSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Courier Saved Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openIntegrationCourierSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Integration Courier Saved Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openDeleteLabelSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Label Deleted Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openDeleteCourierSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Courier Deleted Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openUpdateIntegrationCourierSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Integration Courier Updated Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={openDeleteIntegrationSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Integration deleted Successfully"}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default EditTherapy;
