"use client"
import React, { useEffect, useState } from "react";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import CircleIcon from '@mui/icons-material/Circle';

import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  Snackbar,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import AddIcon from "@mui/icons-material/Add";
import { DataGrid } from "@mui/x-data-grid";
import { CustomToolbarBase } from "./CustomToolbarBase";
import { useDataGridLocale } from "../utils/dataGridLocale";
import { useTranslation } from "react-i18next";
import EditTwoToneIcon from "@mui/icons-material/EditTwoTone";
import { DATE_FORMAT, dateFormat, DATETIME_FORMAT, dateTimezoneFormat } from "../utils/utils";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, DateTimePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { CancelOutlined } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { AnyCnameRecord } from "dns";
import dayjs from "dayjs";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
const getDateTimeFormat = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT;
const initialAttributeType = [
  "TREATMENT",
  "ORDER",
  "PRODUCT",
  "SAMPLE",
  "SHIPMENT",
];

const dataTypes = ["Boolean", "DateTime", "String", "Number", "Date"];
const constraintTypes = [
  "Screen Passed",
  " Screen Failed",
  "Approached",
  "Eligible",
  "Screened",
  "Enrolled",
  "Randomized",
];
const defaultHeaderList = {
  attributeDefId: false,
  name: true,
  entityType: false,
  defaultLabel: true,
  dataType: true,
  defaultValue: true,
  required: true,
  constraints: true,
  lastUpdateAt: false,
  actions: true,
};
const AdditionalFields = (props: any) => {
  const theme = useTheme();
  const router = useRouter();
  const [therapyId, setTherapyId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [dataMoved, setDataMoved] = useState(false);
  const [openErrorSnackbar, setOpenErrorSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [columnVisibilityModel, setColumnVisibilityModel] =
    useState<any>(defaultHeaderList);
  const [fetchAttributeExtensionList, setAttributeExtensionList] =
    useState<any>([]);
  const [selectedIdForDelete, setSelectedIdForDelete] = useState(null);
  useEffect(() => {
    setTherapyId(props.therapyId);
  }, [props]);

  const [value, setValue] = useState("all");
  const localeText = useDataGridLocale();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [attributeName, setAttributeName] = useState("");
  const [attributeTypeList, setAttributeTypeList] =
    useState<any>(initialAttributeType);
  const [selectedAttributeTypeList, setSelectedAttributeTypeList] =
    useState<any>([]);
  const [type, setType] = useState("TREATMENT");
  const [dataType, setDataType] = useState("String");
  const [defaultValue, setDefaultValue] = useState<any>("");
  const [isRequired, setIsRequired] = useState(false);
  const [constraints, setConstraints] = useState([]);
  const [defaultLabel, setDefaultLabel] = useState("");
  const [attributeExtentionId, setAttributeExtentionId] = useState("");
  const [selection, setSelection] = useState("");
  const [minRange, setMinRange] = useState<any>(null);
  const [maxRange, setMaxRange] = useState<any>(null);
  const [minDateRange, setMinDateRange] = useState<any>(null);
  const [maxDateRange, setMaxDateRange] = useState<any>(null);
  const [minDateTimeRange, setMinDateTimeRange] = useState<any>(null);
  const [maxDateTimeRange, setMaxDateTimeRange] = useState<any>(null);
  const [fields, setFields] = useState<string[]>([""]);

  const [errors, setErrors] = useState<any>({
    attributeName: "",
    type: "",
    dataType: "",
    defaultValue: "",
    defaultLabel: "",
  });

  const addField = () => {
    setFields([...fields, ""]);
  };
const removeFields = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };
  const handleMoveDown = async (row: any) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}therapy/updateAttributeOrdinal/${row}/down`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "PUT",

          }
        );

        if (response.ok) {
          const data = await response.json();
          setLoading(false);
          setDataMoved(!dataMoved)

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
  const handleMoveUp = async (row: any) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}therapy/updateAttributeOrdinal/${row}/up`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "PUT",

          }
        );

        if (response.ok) {
          const data = await response.json();
          setDataMoved(!dataMoved)
          setLoading(false);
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

  const columns = [
    { field: "attributeDefId", headerName: `${t("therapy.id")}`, flex: 1, sortable: false },
    {
      field: "entityType",
      headerName: `${t("therapy.additionalFieldsLabels.entityType")}`,
      flex: 1, sortable: false
    },
    {
      field: "name",
      headerName: `${t("therapy.additionalFieldsLabels.name")}`,
      flex: 1, sortable: false
    },
    {
      field: "defaultLabel",
      headerName: `${t("therapy.additionalFieldsLabels.defaultLabel")}`,
      flex: 1, sortable: false
    },
    {
      field: "dataType",
      headerName: `${t("therapy.additionalFieldsLabels.dataType")}`,
      flex: 0.5, sortable: false
    },
    {
      field: "defaultValue",
      headerName: `${t("therapy.additionalFieldsLabels.defaultValue")}`,
      flex: 1, sortable: false,
      renderCell: (params: any) => {
        if (params.row.dataType === 'Date') {
          return dateFormat(params.row.defaultValue);
        }
        if (params.row.dataType === 'DateTime') {
          return dateTimezoneFormat(params.row.defaultValue);
        }
        return params.row.defaultValue;
      },
    },
    {
      field: "required",
      headerName: "Required",
      flex: 0.5, sortable: false,
      renderCell: (params: any) => {
        return params.row.required === 1 ? "true" : "false";
      },
    },
    {
      field: "constraints",
      headerName: `${t("therapy.additionalFieldsLabels.constraints")}`,
      flex: 1, sortable: false,
      renderCell: (params: any) => {
        const constraints = params.row.constraints;
        if (constraints && constraints !== "[]") {
          return constraints;
        }
        return "";
      },
    },
    {
      field: "lastUpdateAt",
      headerName: `${t("therapy.additionalFieldsLabels.lastUpdatesAt")}`,
      flex: 1, sortable: false,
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
      field: "actions",
      headerName: `${t("therapy.additionalFieldsLabels.actions")}`,
      flex: 0.8, sortable: false,
      renderCell: (params: any) => {
        const rowIndex = fetchAttributeExtensionList.findIndex(
          (ele: any) => ele.attributeDefId == params.row.attributeDefId
        );
        const isFirstRow = rowIndex === 0;
        const isLastRow = rowIndex === params.api.getRowsCount() - 1;

        return (
          <Grid container spacing={0}>
            <Grid item>
              <Tooltip title={t("common.edit")}>
                <IconButton
                  size="small"
                  className="icon-button"
                  onClick={() => {
                    handleAttributeExtensionEdit(params.row.attributeDefId);
                  }}
                >
                  <EditTwoToneIcon className="action-icon" />
                </IconButton>
              </Tooltip>
            </Grid>
            <Grid item>
              <Tooltip title={t("common.delete")}>
                <IconButton
                  size="small"
                  onClick={() => {
                    handleDeleteAttributeExtension(params.row.attributeDefId);
                  }}
                >
                  <DeleteIcon className="action-icon" />
                </IconButton>
              </Tooltip>
            </Grid>
            {value !== 'all' && (
              <>
                <Grid item >
                  {isFirstRow ? <IconButton
                    size="small"
                    disabled={true}
                    className="icon-button"
                    onClick={() => { }}
                    sx={{ color: "white", ":hover": "none" }}
                  ><CircleIcon sx={{ color: "white", ":hover": "none" }} /></IconButton> :
                    <IconButton
                      size="small"
                      onClick={() => {
                        handleMoveUp(params.row.attributeDefId);
                      }}
                    >
                      <ArrowUpwardIcon className="action-icon" />
                    </IconButton>
                  }
                </Grid>
                <Grid item >
                  {isLastRow ? <IconButton
                    size="small"
                    disabled={true}
                    className="icon-button"
                    onClick={() => { }}
                    sx={{ color: "white", ":hover": "none" }}
                  ><CircleIcon sx={{ color: "white", ":hover": "none" }} /></IconButton> :
                    <IconButton
                      size="small"
                      onClick={() => {
                        handleMoveDown(params.row.attributeDefId);
                      }}
                    >
                      <ArrowDownwardIcon className="action-icon" />
                    </IconButton>
                  }
                </Grid>
              </>
            )}
          </Grid>
        );
      },
    },
  ].filter(Boolean);


  const handleChange = (event: any, newValue: any) => {
    setValue(newValue);
  };

  const handleClickOpen = (getTab: any) => {
    setIsEditMode(false);
    if (getTab === "ALL") {
      setType("TREATMENT");
      setSelectedAttributeTypeList([...initialAttributeType]);
    } else {
      setType(getTab);
      const getFilteredList = attributeTypeList.filter(
        (item: any) => item === getTab
      );
      setSelectedAttributeTypeList([...getFilteredList]);
    }
    setOpen(true);
  };

  const handleClose = () => {
    setAttributeName("");
    setDefaultLabel("");
    setDefaultValue("");
    setMaxRange("");
    setMinRange("")
    setDataType("String");
    setIsRequired(false);
    setMinDateRange(null);
    setMaxDateRange(null);
    setMinDateTimeRange(null);
    setMaxDateTimeRange(null)
    setFields([""]);
    setErrors({
      attributeName: "",
      type: "",
      dataType: "",
      defaultValue: "",
      defaultLabel: "",
    });
    setOpen(false);
  };

  const handleAttributeExtensionEdit = async (id: any) => {
    try {
      setAttributeExtentionId(id);
      setLoading(true);
      setIsEditMode(true);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}attributeExtenstion/getAttributeExtenstionById/${id}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          }
        );
        if (response.ok) {
          const data = await response.json();
          setAttributeName(data?.getAttributeExtenstion[0]?.name);
          setType(data?.getAttributeExtenstion[0]?.entityType);
          setDataType(data?.getAttributeExtenstion[0]?.dataType);
          setDefaultLabel(data?.getAttributeExtenstion[0]?.defaultLabel);
          setDefaultValue(data?.getAttributeExtenstion[0]?.defaultValue);
          if (data?.getAttributeExtenstion[0]?.required) {
            setIsRequired(true);
          } else {
            setIsRequired(false);
          }
          console.log(data?.getAttributeExtenstion[0]?.constraints);

          setFields(data?.getAttributeExtenstion[0]?.constraints.selection);


          const minDateTimeRange = data?.getAttributeExtenstion[0]?.constraints?.dateTimeRange?.min;
          const maxDateTimeRange = data?.getAttributeExtenstion[0]?.constraints?.dateTimeRange?.max;
          const minDateRange = data?.getAttributeExtenstion[0]?.constraints?.dateRange?.min;
          const maxDateRange = data?.getAttributeExtenstion[0]?.constraints?.dateRange?.max;
          const numberMinRange = data?.getAttributeExtenstion[0]?.constraints?.range?.min;
          const numberMaxRange = data?.getAttributeExtenstion[0]?.constraints?.range?.max;

          // Ensure values are valid before setting
          if (minDateTimeRange) {
            setMinDateTimeRange(dayjs(minDateTimeRange));
          }
          if (maxDateTimeRange) {
            setMaxDateTimeRange(dayjs(maxDateTimeRange));
          }
          if (minDateRange) {
            setMinDateRange(dayjs(minDateRange));
          }
          if (maxDateRange) {
            setMaxDateRange(dayjs(maxDateRange));
          }
          if (numberMinRange) {
            setMinRange(numberMinRange);
          }
          if (numberMaxRange) {
            setMaxRange(numberMaxRange);
          }

          setOpen(true);
          setLoading(false);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
        }
      }
    } catch (error: any) {
      setLoading(false);
    }
  };

  const handleDeleteAttributeExtension = async (id: any) => {
    setSelectedIdForDelete(id);
    setOpenDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}attributeExtenstion/deleteAttributeExtenstionById/${selectedIdForDelete}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "DELETE",
          }
        );

        if (response.ok) {
          const data = await response.json();
          setSnackbarMessage(data?.message);
          setLoading(false);
          setOpenDeleteDialog(false);
          setOpenSnackbar(true);
          handleGetAttributeExtensionData(value);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const data = await response.json();
          setLoading(false);
          setOpenDeleteDialog(false);
          setSnackbarMessage(data?.message);
          setOpenErrorSnackbar(true);
          const errorData = await response.json();
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      console.error("An error occurred:", error);
    }
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setOpenErrorSnackbar(false);
  };

  const handleDataTypeChange = (event: React.ChangeEvent<{}>, newValue: any) => {
    setDefaultValue(null);  // Reset default value to null
    setErrors({});          // Reset errors
    setDataType(newValue);
    setMinDateRange(null);
    setMaxRange(null);
    setMinRange(null);
    setMaxDateRange(null);
    setMinDateTimeRange(null);
    setMaxDateTimeRange(null);
  };

  const validateFieldsForAttributeExtension = () => {
    const newErrors: any = {};
    let isValid = true;

    // Validate required fields
    const requiredFields = [
      { field: attributeName, name: "attributeName", message: "Name is required" },
      { field: defaultLabel, name: "defaultLabel", message: "Label is required" },
      { field: dataType, name: "dataType", message: "Data type is required" },
    ];

    requiredFields.forEach(({ field, name, message }) => {
      if (!field.trim()) {
        newErrors[name] = message;
        isValid = false;
      }
    });

    // Validate defaultValue based on dataType
    if (dataType === "String" || dataType === "Number") {
      if (dataType === "Number") {
        const value = Number(defaultValue);
        if (isNaN(value)) {
          newErrors.defaultValue = "Value must be a valid number";
          isValid = false;
        } else {
          // Add min and max checks for Number
          const minValue = minRange; // Use the actual minimum range
          const maxValue = maxRange; // Use the actual maximum range
          if (maxValue && minValue) {
            if (maxValue <= minValue) {
              newErrors.maxRange = "Maximum value must be greater than minimum value.";
              isValid = false;
            }
          }
          if (value) {
            if (value < minValue) {
              newErrors.defaultValue = `Value must be greater than or equal to ${minValue}`;
              isValid = false;
            } else if (value > maxValue) {
              newErrors.defaultValue = `Value must be less than or equal to ${maxValue}`;
              isValid = false;
            }
          }
        }
      }
    } else if (dataType === "DateTime") {
      if (defaultValue) {
        const dateValue = new Date(defaultValue);
        const minDate = new Date(minDateTimeRange); // Actual minimum date
        const maxDate = new Date(maxDateTimeRange); // Actual maximum date

        // Check if maxDate is greater than minDate
        if (maxDate <= minDate) {
          newErrors.maxDateTimeRange = "Maximum date must be greater than minimum date.";
          isValid = false;
        }

        // Add min and max checks for DateTime
        if (dateValue < minDate) {
          newErrors.defaultValue = `Date must be on or after ${dayjs(minDate).format(getDateTimeFormat)}`;
          isValid = false;
        } else if (dateValue > maxDate) {
          newErrors.defaultValue = `Date must be on or before ${dayjs(maxDate).format(getDateTimeFormat)}`;
          isValid = false;
        }
      }
    } else if (dataType === "Date") {
      if (defaultValue) {
        const dateValue = new Date(defaultValue);
        const minDate = new Date(minDateRange); // Actual minimum date
        const maxDate = new Date(maxDateRange); // Actual maximum date

        // Check if maxDate is greater than minDate
        if (maxDate <= minDate) {
          newErrors.maxDateRange = "Maximum date must be greater than minimum date.";
          isValid = false;
        }

        // Add min and max checks for Date
        if (dateValue < minDate) {
          newErrors.defaultValue = `Date must be on or after ${dayjs(minDate).format(getDateFormat)}`;
          isValid = false;
        } else if (dateValue > maxDate) {
          newErrors.defaultValue = `Date must be on or before ${dayjs(maxDate).format(getDateFormat)}`;
          isValid = false;
        }
      }
    }

    // No validation for Boolean data type
    if (dataType === "Boolean") {
      // Skipping validation for Boolean
    }

    setErrors(newErrors);
    console.log(newErrors);

    return isValid;
  };



  const formatDate = (date: any) => {
    if (dayjs(date).isValid()) {
      const month = String(date?.$d.getMonth() + 1).padStart(2, "0");
      const day = String(date?.$d.getDate()).padStart(2, "0");
      const year = date?.$d.getFullYear();

      return `${year}-${month}-${day}`;
    }


  };

  const formatDateTime = (date: any) => {
    if (dayjs(date).isValid()) {
      const month = String(date?.$d.getMonth() + 1).padStart(2, "0");
      const day = String(date?.$d.getDate()).padStart(2, "0");
      const year = date?.$d.getFullYear();

      const hours = String(date?.$d.getHours()).padStart(2, "0");
      const minutes = String(date?.$d.getMinutes()).padStart(2, "0");
      const seconds = String(date?.$d.getSeconds()).padStart(2, "0");

      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }
  };

  const getConstraints = (updatedFields: any) => {
    if (dataType === "String") {
      if (updatedFields.length > 0) {
        return { selection: updatedFields };
      } else {
        return {};
      }
    }
    if (dataType === "Number") {
      return (minRange === null || minRange === "") && (maxRange === null || maxRange === "")
        ? {}
        : { range: { min: minRange ? minRange : null, max: maxRange ? maxRange : null } };
    }
    if (dataType === "Date") {
      return minDateRange === null && maxDateRange === null
        ? {}
        : { dateRange: { min: formatDate(minDateRange) || null, max: formatDate(maxDateRange) || null } };
    }
    if (dataType === "DateTime") {
      return minDateTimeRange === null && maxDateTimeRange === null
        ? {}
        : { dateTimeRange: { min: formatDateTime(minDateTimeRange) || null, max: formatDateTime(maxDateTimeRange) || null } };
    }
    return {};
  };

  const handleSubmit = async () => {
    if (!validateFieldsForAttributeExtension()) {
      return;
    }

    const updatedFields = fields?.filter((field) => {
      return field.trim() !== "";
    });





    const payload = {
      therapyId: therapyId,
      name: attributeName,
      entityType: type,
      dataType: dataType,
      defaultValue: defaultValue,
      defaultLabel: defaultLabel,
      constraints: JSON.stringify(getConstraints(updatedFields)),
      required: isRequired,
    };




    console.log(payload);


    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}attributeExtenstion/addAttributeExtenstion`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "POST",
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          const data = await response.json();

          setSnackbarMessage(data?.message);
          setOpenSnackbar(true);
          setLoading(false);
          setValue(value);
          handleGetAttributeExtensionData(value);
          props.getLabelByTherapyId();
          handleClose();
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

  const handleUpdateSubmit = async () => {
    if (!validateFieldsForAttributeExtension()) {
      return;
    }

    const updatedFields = fields?.filter((field) => {
      return field.trim() !== "";
    });

    const payload = {
      therapyId: therapyId,
      name: attributeName,
      entityType: type,
      dataType: dataType,
      defaultValue: defaultValue,
      defaultLabel: defaultLabel,
      constraints: JSON.stringify(getConstraints(updatedFields)),
      required: isRequired,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}attributeExtenstion/updateAttributeExtenstion/${attributeExtentionId}`,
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
          const data = await response.json();
          setSnackbarMessage(data?.message);
          setOpenSnackbar(true);
          setLoading(false);
          setValue(value);
          handleGetAttributeExtensionData(value);
          props.getLabelByTherapyId();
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
    handleClose();
  };

  const handleAdditionalConstraints = (index: number, event: any) => {
    const newFields = [...fields];
    newFields[index] = event.target.value;
    setFields(newFields);
  };

  const handleGetAttributeExtensionData = async (entityType: any) => {
    if (therapyId) {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}attributeExtenstion/getAttributeExtenstion/${therapyId}?type=${entityType}`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setLoading(false);
            setAttributeExtensionList(data?.allAttributeExtenstion);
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
    }
  };

  useEffect(() => {
    if (value && therapyId) {
      handleGetAttributeExtensionData(value);
    }
  }, [value, therapyId, openSnackbar, dataMoved]);

  useEffect(() => {
    if (isEditMode) {
      setIsEditMode(isEditMode);
    }
  }, [isEditMode]);

  // const handleIsRequiredChange = (e: any) => {
  //   const getStatusOfRequired = e.target.value === "true";
  //   setIsRequired(getStatusOfRequired);
  // };

  return (
    <>
      {loading && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "57%",
            transform: "translate(-50%, -50%)",
            zIndex: 1000,
          }}
        >
          <CircularProgress />
        </div>
      )}
      <Box sx={{ width: "100%", typography: "body1", marginTop: "1rem" }}>
        <TabContext value={value}>
          <Box
            sx={{
              backgroundColor: "white",
              borderRadius: "13px",
              padding: "0.2rem 1rem 0 1rem",
              boxShadow: 3,
              borderColor: "divider",
              marginBottom: "1rem", // Add space below the tab header
            }}
          >
            <TabList onChange={handleChange} aria-label="tabs example">
              <Tab label={t("therapy.all")} value="all" />
              <Tab label={t("therapy.treatment")} value="treatment" />
              <Tab label={t("therapy.order")} value="order" />
              <Tab label={t("therapy.product")} value="product" />
              <Tab label={t("therapy.sample")} value="sample" />
              <Tab label={t("therapy.shipment")} value="shipment" />
            </TabList>
          </Box>

          {/* Tab Panels (Content for each tab) */}
          <TabPanel value="all">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => handleClickOpen("ALL")}
            >
              {t("therapy.additionalFieldsLabels.attributeExtension")}
            </Button>
            <div
              style={{
                marginTop: "1rem",
              }}
            >
              <DataGrid
                rows={fetchAttributeExtensionList}
                columns={columns}
                getRowId={(row) => row.attributeDefId}
                columnHeaderHeight={40}
                rowHeight={40}
                rowSelection={false}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                columnVisibilityModel={columnVisibilityModel}
                onColumnVisibilityModelChange={(newModel) => {
                  setColumnVisibilityModel(newModel);
                }}
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbarBase
                //       hasPreference={true}
                //       localeText={localeText}
                //       slotProps={{
                //         pagination: {
                //           labelRowsPerPage: t("common.rowsPerPage"),
                //           labelDisplayedRows: ({ from, to, count }: any) =>
                //             `${from}-${to} ${t("common.of")} ${count}`,
                //         },
                //       }}
                //     />
                //   ),
                // }}
              />
            </div>
          </TabPanel>
          <TabPanel value="treatment">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => handleClickOpen("TREATMENT")}
            >
              {t("therapy.additionalFieldsLabels.attributeExtension")}
            </Button>

            <div
              style={{
                marginTop: "1rem",
              }}
            >
              <DataGrid
                rows={fetchAttributeExtensionList}
                columns={columns}
                getRowId={(row) => row.attributeDefId}
                columnHeaderHeight={40}
                rowHeight={40}
                rowSelection={false}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                columnVisibilityModel={columnVisibilityModel}
                onColumnVisibilityModelChange={(newModel) => {
                  setColumnVisibilityModel(newModel);
                }}
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbarBase
                //       hasPreference={true}
                //       localeText={localeText}
                //       slotProps={{
                //         pagination: {
                //           labelRowsPerPage: t("common.rowsPerPage"),
                //           labelDisplayedRows: ({ from, to, count }: any) =>
                //             `${from}-${to} ${t("common.of")} ${count}`,
                //         },
                //       }}
                //     />
                //   ),
                // }}
              />
            </div>
          </TabPanel>
          <TabPanel value="order">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => handleClickOpen("ORDER")}
            >
              {t("therapy.additionalFieldsLabels.attributeExtension")}
            </Button>

            <div
              style={{
                marginTop: "1rem",
              }}
            >
              <DataGrid
                rows={fetchAttributeExtensionList}
                columns={columns}
                getRowId={(row) => row.attributeDefId}
                columnHeaderHeight={40}
                rowHeight={40}
                rowSelection={false}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                columnVisibilityModel={columnVisibilityModel}
                onColumnVisibilityModelChange={(newModel) => {
                  setColumnVisibilityModel(newModel);
                }}
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbarBase
                //       hasPreference={true}
                //       localeText={localeText}
                //       slotProps={{
                //         pagination: {
                //           labelRowsPerPage: t("common.rowsPerPage"),
                //           labelDisplayedRows: ({ from, to, count }: any) =>
                //             `${from}-${to} ${t("common.of")} ${count}`,
                //         },
                //       }}
                //     />
                //   ),
                // }}
              />
            </div>
          </TabPanel>
          <TabPanel value="product">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => handleClickOpen("PRODUCT")}
            >
              {t("therapy.additionalFieldsLabels.attributeExtension")}
            </Button>

            <div
              style={{
                marginTop: "1rem",
              }}
            >
              <DataGrid
                rows={fetchAttributeExtensionList}
                columns={columns}
                getRowId={(row) => row.attributeDefId}
                columnHeaderHeight={40}
                rowHeight={40}
                rowSelection={false}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                columnVisibilityModel={columnVisibilityModel}
                onColumnVisibilityModelChange={(newModel) => {
                  setColumnVisibilityModel(newModel);
                }}
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbarBase
                //       hasPreference={true}
                //       localeText={localeText}
                //       slotProps={{
                //         pagination: {
                //           labelRowsPerPage: t("common.rowsPerPage"),
                //           labelDisplayedRows: ({ from, to, count }: any) =>
                //             `${from}-${to} ${t("common.of")} ${count}`,
                //         },
                //       }}
                //     />
                //   ),
                // }}
              />
            </div>
          </TabPanel>
          <TabPanel value="sample">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => handleClickOpen("SAMPLE")}
            >
              {t("therapy.additionalFieldsLabels.attributeExtension")}
            </Button>

            <div
              style={{
                marginTop: "1rem",
              }}
            >
              <DataGrid
                rows={fetchAttributeExtensionList}
                columns={columns}
                getRowId={(row) => row.attributeDefId}
                columnHeaderHeight={40}
                rowHeight={40}
                rowSelection={false}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                columnVisibilityModel={columnVisibilityModel}
                onColumnVisibilityModelChange={(newModel) => {
                  setColumnVisibilityModel(newModel);
                }}
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbarBase
                //       hasPreference={true}
                //       localeText={localeText}
                //       slotProps={{
                //         pagination: {
                //           labelRowsPerPage: t("common.rowsPerPage"),
                //           labelDisplayedRows: ({ from, to, count }: any) =>
                //             `${from}-${to} ${t("common.of")} ${count}`,
                //         },
                //       }}
                //     />
                //   ),
                // }}
              />
            </div>
          </TabPanel>
          <TabPanel value="shipment">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => handleClickOpen("SHIPMENT")}
            >
              {t("therapy.additionalFieldsLabels.attributeExtension")}
            </Button>

            <div
              style={{
                marginTop: "1rem",
              }}
            >
              <DataGrid
                rows={fetchAttributeExtensionList}
                columns={columns}
                getRowId={(row) => row.attributeDefId}
                columnHeaderHeight={40}
                rowHeight={40}
                rowSelection={false}
                pageSizeOptions={[5, 10, 25, 50, 100]}
                columnVisibilityModel={columnVisibilityModel}
                onColumnVisibilityModelChange={(newModel) => {
                  setColumnVisibilityModel(newModel);
                }}
                // slots={{
                //   toolbar: () => (
                //     <CustomToolbarBase
                //       hasPreference={true}
                //       localeText={localeText}
                //       slotProps={{
                //         pagination: {
                //           labelRowsPerPage: t("common.rowsPerPage"),
                //           labelDisplayedRows: ({ from, to, count }: any) =>
                //             `${from}-${to} ${t("common.of")} ${count}`,
                //         },
                //       }}
                //     />
                //   ),
                // }}
              />
            </div>
          </TabPanel>
        </TabContext>
      </Box>

      <Dialog open={open} onClose={handleClose} fullWidth>
        <DialogTitle>
          {isEditMode ? `${t("therapy.update")}` : `${t("buttons.add")}`}{" "}
          {t("therapy.additionalFieldsLabels.attributeExtensionsmall")}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            {/* Type Autocomplete */}
            <Grid item xs={12} sm={6} style={{ paddingTop: "24px" }}>
              <Autocomplete
                id="type"
                options={
                  type === "ALL" ? attributeTypeList : selectedAttributeTypeList
                }
                getOptionLabel={(option) => option}
                fullWidth
                autoHighlight
                value={type}
                disabled={value.toUpperCase() === "ALL" ? false : true}
                onChange={(event, newValue: any) => setType(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("therapy.additionalFieldsLabels.type")}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}></Grid>
            {/* Attribute Name */}
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                id="Name"
                size="small"
                label={t("therapy.additionalFieldsLabels.name")}
                fullWidth
                required
                value={attributeName}
                error={Boolean(errors.attributeName)}
                helperText={errors.attributeName}
                onChange={(e) => {
                  const newName = e.target.value;
                  setAttributeName(newName);
                  if (errors.attributeName) {
                    if (newName.trim()) {
                      setErrors((prevErrors: any) => ({
                        ...prevErrors,
                        attributeName: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!attributeName.trim()) {
                    setErrors((prevErrors: any) => ({
                      ...prevErrors,
                      attributeName: "Name is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                id="defaultLabel"
                size="small"
                label={t("therapy.additionalFieldsLabels.defaultLabel")}
                fullWidth
                required
                value={defaultLabel}
                error={Boolean(errors.defaultLabel)}
                helperText={errors.defaultLabel}
                onChange={(e) => {
                  const newName = e.target.value;
                  setDefaultLabel(newName);
                  if (errors.defaultLabel) {
                    if (newName.trim()) {
                      setErrors((prevErrors: any) => ({
                        ...prevErrors,
                        defaultLabel: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!defaultLabel.trim()) {
                    setErrors((prevErrors: any) => ({
                      ...prevErrors,
                      defaultLabel: "Label is required",
                    }));
                  }
                }}
              />
            </Grid>
            {/* Data Type Autocomplete */}
            <Grid item xs={12} sm={4} style={{ paddingTop: "24px" }}>
              <Autocomplete
                id="dataType"
                options={dataTypes}
                getOptionLabel={(option) => option}
                fullWidth
                autoHighlight
                value={dataType}
                onChange={handleDataTypeChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("therapy.additionalFieldsLabels.dataType")}
                    error={Boolean(errors.dataType)}
                    helperText={errors.dataType}
                  />
                )}
              />
            </Grid>

            {/* Conditional Default Value Field for Boolean */}
            {dataType === "Boolean" && (
              <Grid item xs={12} sm={4} style={{ paddingTop: "24px" }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={defaultValue === "true"}
                      onChange={(e) =>
                        setDefaultValue(e.target.checked ? "true" : "false")
                      }
                    />
                  }
                  label={t("therapy.additionalFieldsLabels.defaultValue")}
                />
              </Grid>
            )}

            {/* Conditional Default Value Field for Date */}
            {dataType === "Date" && (
              <Grid item xs={12} sm={5}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DatePicker"]}>
                    <DatePicker
                      label={t("therapy.defaultDate")}
                      sx={{ width: "100%" }}
                      format={DATE_FORMAT}
                      value={defaultValue ? dayjs(defaultValue) : null}
                      onChange={(newValue: any) => setDefaultValue(newValue)}
                      slotProps={{
                        textField: {
                          error: Boolean(errors.defaultValue),
                          helperText: errors.defaultValue,
                        },
                      }}
                    />
                  </DemoContainer>
                </LocalizationProvider>
              </Grid>
            )}

            {dataType === "DateTime" && (
              <Grid item xs={12} sm={7}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      label={t("therapy.defaultDateTime")}
                      format={DATETIME_FORMAT}
                      value={defaultValue ? dayjs(defaultValue) : null}
                      onChange={(newValue: any) => setDefaultValue(newValue)}
                      slotProps={{
                        textField: {
                          error: Boolean(errors.defaultValue),
                          helperText: errors.defaultValue,
                        },
                      }}
                    />
                  </DemoContainer>
                </LocalizationProvider>
              </Grid>
            )}

            {/* Conditional Default Value Field for String */}
            {dataType === "String" && (
              <Grid item xs={12} sm={4} style={{ paddingTop: "8px" }}>
                <TextField
                  label={t("therapy.additionalFieldsLabels.defaultValue")}
                  fullWidth
                  margin="normal"
                  value={defaultValue}
                  // error={Boolean(errors.defaultValue)}
                  // helperText={errors.defaultValue}
                  // onChange={(e) => setDefaultValue(e.target.value)}
                  onChange={(e) => {
                    const newName = e.target.value;
                    setDefaultValue(newName);
                    // if (errors.defaultValue) {
                    //   if (newName.trim()) {
                    //     setErrors((prevErrors: any) => ({
                    //       ...prevErrors,
                    //       defaultValue: "",
                    //     }));
                    //   }
                    // }
                  }}
                  // onBlur={() => {
                  //   if (!defaultValue.trim()) {
                  //     setErrors((prevErrors: any) => ({
                  //       ...prevErrors,
                  //       defaultValue: "Value is required",
                  //     }));
                  //   }
                  // }}
                />
              </Grid>
            )}

            {/* Conditional Default Value Field for Number */}
            {dataType === "Number" && (
              <Grid item xs={12} sm={4} style={{ paddingTop: "8px" }}>
                <TextField
                  label={t("therapy.additionalFieldsLabels.defaultValue")}
                  fullWidth
                  margin="normal"
                  value={defaultValue}
                  type="number"
                  error={Boolean(errors.defaultValue)}
                  helperText={errors.defaultValue}
                  // onChange={(e) => setDefaultValue(e.target.value)}
                  onChange={(e) => {
                    const newName = e.target.value;
                    setDefaultValue(newName);
                    if (errors.defaultValue) {
                      if (newName.trim()) {
                        setErrors((prevErrors: any) => ({
                          ...prevErrors,
                          defaultValue: "",
                        }));
                      }
                    }
                  }}
                />
              </Grid>
            )}

            <Grid item xs={12} sm={5} style={{ paddingTop: "24px" }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isRequired}
                    onChange={(e) =>
                      setIsRequired(e.target.checked ? true : false)
                    }
                  />
                }
                label={t("therapy.additionalFieldsLabels.isRequired")}
              />
            </Grid>

            {dataType === "Number" && (
              <>
                <Grid item xs={12} sm={4} style={{ paddingTop: "8px" }}>
                  <TextField
                    label={t("therapy.additionalFieldsLabels.min")}
                    fullWidth
                    margin="normal"
                    value={minRange}
                    type="number"
                    onChange={(e) => setMinRange(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4} style={{ paddingTop: "8px" }}>
                  <TextField
                    label={t("therapy.additionalFieldsLabels.max")}
                    fullWidth
                    margin="normal"
                    value={maxRange}
                    type="number"
                    onChange={(e) => setMaxRange(e.target.value)}
                  />
                </Grid>
              </>
            )}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              {dataType === "Date" && (
                <>
                  <Grid item xs={12} sm={4} style={{ paddingTop: "20px" }}>
                    <DatePicker
                      label={t("therapy.additionalFieldsLabels.min")}
                      value={minDateRange}
                      onChange={(newValue) => setMinDateRange(newValue)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4} style={{ paddingTop: "20px" }}>
                    <DatePicker
                      label={t("therapy.additionalFieldsLabels.max")}
                      value={maxDateRange}
                      onChange={(newValue) => setMaxDateRange(newValue)}
                      slotProps={{
                        textField: {
                          error: Boolean(errors.maxDateRange),
                          helperText: errors.maxDateRange,
                        },
                      }}
                    />
                  </Grid>
                </>
              )}

              {dataType === "DateTime" && (
                <>
                  <Grid item xs={12} sm={5} style={{ paddingTop: "20px" }}>
                    <DateTimePicker
                      label={t("therapy.additionalFieldsLabels.min")}
                      value={minDateTimeRange}
                      onChange={(newValue) => setMinDateTimeRange(newValue)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={5} style={{ paddingTop: "20px" }}>
                    <DateTimePicker
                      label={t("therapy.additionalFieldsLabels.max")}
                      value={maxDateTimeRange}
                      onChange={(newValue) => setMaxDateTimeRange(newValue)}
                      slotProps={{
                        textField: {
                          error: Boolean(errors.maxDateTimeRange),
                          helperText: errors.maxDateTimeRange,
                        },
                      }}
                    />
                  </Grid>
                </>
              )}
            </LocalizationProvider>

            {/* Constraints Field */}

            {dataType === "String" ? (
              <Grid item xs={12}>
                <Box>
                  <Grid item xs={12}>
                    <Typography variant="h6">
                      {t("therapy.additionalFieldsLabels.constraints")}
                    </Typography>
                  </Grid>

                  {fields?.map((field, index) => (
                    <Box key={index} display="flex" alignItems="center" mb={2}>
                      <TextField
                        label={t("therapy.additionalFieldsLabels.value")}
                        value={field}
                        onChange={(event) =>
                          handleAdditionalConstraints(index, event)
                        }
                        error={!!errors[`field_${index}_value`]}
                        helperText={errors[`field_${index}_value`]}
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
                      {t("therapy.additionalFieldsLabels.constraint")}
                    </Button>
                  </Grid>
                </Box>
              </Grid>
            ) : (
              ""
            )}
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleClose}
            className="cancelButton"
            // variant="contained"
            // color="secondary"
          >
            {t("therapy.cancel")}
          </Button>
          {isEditMode ? (
            <Button
              onClick={handleUpdateSubmit}
              className="saveButton"
              // variant="contained"
              // color="primary"
            >
              {t("common.update")}
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              className="saveButton"
              // variant="contained" color="primary"
            >
              {t("buttons.submit")}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Dialog
        open={openDeleteDialog}
        onClose={handleCloseDeleteDialog}
        fullWidth
      >
        <DialogTitle>
          {t("therapy.additionalFieldsLabels.deleteAttributeExtension")}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {t("therapy.additionalFieldsLabels.areYouSureWantToDelete")}
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleCloseDeleteDialog}
            // variant="contained"
            // color="secondary"
            className="cancelButton"
          >
            {t("therapy.cancel")}
          </Button>
          <Button
            onClick={handleConfirmDelete}
            // variant="contained"
            // color="primary"
            className="deleteButton"
          >
            {t("buttons.confirm")}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={openSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openErrorSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={handleCloseSnackbar} severity="error" variant="filled">
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AdditionalFields;
function handleMoveUp(attributeDefId: any) {
  throw new Error("Function not implemented.");
}

