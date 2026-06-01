"use client"
import React, { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Link from 'next/link';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/navigation';
import { Alert, Box, CircularProgress, FormControl, FormHelperText, Autocomplete, InputLabel, MenuItem, Select, Snackbar, Tooltip } from '@mui/material';
import { CheckCircleOutline, HighlightOff } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import dayjs from 'dayjs';
import { dateFormat } from "@/app/utils/utils";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

const AddTherapy = () => {
  const [therapyId, setTherapyId] = useState("");
  const [name, setName] = useState("");
  const [productName, setProductName] = useState("");
  const [sampleType, setsampleType] = useState("");
  const [types, setTypes] = useState("");
  const [statusdetail, setStatusdetails] = useState("");
  const { t } = useTranslation();
  const router = useRouter();
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isUniqueId, setIsUniqueId] = useState(false);
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [startDate, setStartDate] = useState<any>("");
  const [endDate, setEndDate] = useState<any>("");
  const [treatmentJourneyStep, settreatmentJourneySteps] = useState<any>("");
  const [drugAvailabilityDelayDefault, setdrugAvailabilityDelayDefault] =
    useState("");
  const [monitoringSampleType, setmonitoringSampleType] = useState("");
  const [modalityType, setmodalityType] = useState("");
  const [modalitySubType, setmodalitySubType] = useState("");
  const [monitoringAfterTreatment, setmonitoringAfterTreatment] = useState("");

  const [orglist, setOrgList] = useState([]);
  const [organizationId, setOrganizationId] = useState<any>(null);

  const [errors, setErrors] = useState({
    therapyId: "",
    name: "",
    sampleType: "",
    types: "",
    productName: "",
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
    { value: "Other", label: "n/a" }
  ];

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
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            // Handle other HTTP errors
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getOrgList();
  }, [router]);

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!therapyId.trim()) {
      newErrors.therapyId = "therapy Id is required";
      isValid = false;
    }
    if (!name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    }
    if (!productName.trim()) {
      newErrors.productName = "Product Name is required";
      isValid = false;
    }

    if (!modalityType.trim()) {
      newErrors.modalityType = "Modality Type is required";
      isValid = false;
    }

    if (!modalitySubType.trim()) {
      newErrors.modalitySubType = "Modality Sub Type is required";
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

    if (!drugAvailabilityDelayDefault.trim()) {
      newErrors.drugAvailabilityDelayDefault =
        "Drug Availability Time is required";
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

  const formatDate = (date: any) => {
    return dateFormat(date);
  };

  const handleSave = async () => {
    if (!validateFields()) {
      return;
    }

    const isUniqueId = await handleDuplicateId();
    if (!isUniqueId) {
      return;
    }

    const therapyData = {
      therapyId,
      name,
      modalityType,
      modalitySubType,
      sampleType,
      types,
      productName,
      // treatmentStatuses,
      statusdetail,
      startDate: startDate ? formatDate(startDate) : null,
      endDate: endDate ? formatDate(endDate) : null,
      treatmentJourneyStep: [],
      drugAvailabilityDelayDefault,
      monitoringSampleType,
      monitoringAfterTreatment,
      organizationId,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}therapy/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(therapyData),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          router.push("/therapy");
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

  const handleDuplicateId = async (): Promise<boolean> => {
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
            `${baseUrl}therapy/verifyid/${therapyId}`,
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
            return !data.isDuplicate;
          } else if (response.status === 401) {
            router.push("/login");
            return false;
          } else {
            setLoading(false);
            setIsApiCalled(true);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
            return false;
          }
        }
      } catch (error: any) {
        setLoading(false);
        setIsApiCalled(true);
        setErrorMessage(error.error || "Failed to fettch");
        console.error("An error occurred:", error);
        return false;
      }
    }
    return false;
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

      <Grid container spacing={2} className="actionContainer">
        {/* <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            {t("therapy.addtherapy")}
          </Typography>
        </Grid> */}

        {errorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{errorMessage}</Alert>
            </Box>
          </Grid>
        )}

        {/* Therapy */}

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="therapyId"
            size="small"
            label={t("therapy.therapyId") + " *"}
            fullWidth
            value={therapyId}
            error={Boolean(errors.therapyId)}
            helperText={errors.therapyId}
            onBlur={handleDuplicateId}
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
            InputProps={{
              endAdornment:
                therapyId && isApiCalled ? (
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

        {/* Org */}

        <Grid item xs={4} style={{ paddingTop: "24px" }}>
          <Autocomplete
            id="organizationId"
            options={orglist}
            getOptionLabel={(option) => option.organizationId}
            fullWidth
            autoHighlight
            value={organizationId?.organizationId}
            onChange={(event, newValue) =>
              handleInputChange(event, newValue ? newValue.organizationId : "")
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("organization.organizationId") + " *"}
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
            label={t("therapy.name") + " *"}
            fullWidth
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
            label={t("therapy.productName") + " *"}
            fullWidth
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
                  productName: "Produtct Name is required",
                }));
              }
            }}
          />
        </Grid>

        {/* modalityType */}

        <Grid item xs={4}>
          <FormControl
            fullWidth
            margin="dense"
            size="small"
            error={Boolean(errors.modalityType)}
          >
            <InputLabel id="modalityType-label">
              {t("therapy.modalityType") + " *"}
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
              label={t("therapy.modalityType") + " *"}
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
            margin="dense"
            size="small"
            error={Boolean(errors.modalitySubType)}
          >
            <InputLabel id="modalitySubType-label">
              {t("therapy.modalitySubType") + " *"}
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
              label={t("therapy.modalitySubType") + " *"}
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
            margin="dense"
            size="small"
            error={Boolean(errors.types)}
          >
            <InputLabel id="type-label">{t("therapy.type") + " *"}</InputLabel>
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
              label={t("therapy.type") + " *"}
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
            margin="dense"
            size="small"
            error={Boolean(errors.statusdetail)}
          >
            <InputLabel id="status-label">
              {t("therapy.status") + " *"}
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
              label={t("therapy.statusdetail")}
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
            label={t("therapy.drugAvailabilityDelayDefault") + " *"}
            fullWidth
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
                label={t("therapy.startDate") + " *"}
                value={dayjs(startDate)}
                format={getDateFormat}
                sx={{ width: "100%" }}
                onChange={(newValue: any) => setStartDate(newValue)}
                slotProps={{
                  textField: {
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
                label={t("therapy.endDate")}
                value={dayjs(endDate)}
                format={getDateFormat}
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

        {/* <Grid item xs={4}>
                    <FormControl fullWidth margin="dense" size="small" error={Boolean(errors.monitoringSampleType)}>
                        <InputLabel id="monitoringSampleType-label">{t("therapy.monitoringSampleType")}</InputLabel>
                        <Select
                            labelId="monitoringSampleType-label"
                            id="monitoringSampleType"
                            value={monitoringSampleType}
                            onChange={(e) => setmonitoringSampleType(e.target.value)}
                            onBlur={() => {
                                if (!monitoringSampleType) {
                                    setErrors((prevErrors) => ({
                                        ...prevErrors,
                                        monitoringSampleType: 'Security Level is required',
                                    }));
                                } else {
                                    setErrors((prevErrors) => ({
                                        ...prevErrors,
                                        monitoringSampleType: '',
                                    }));
                                }
                            }}
                            label={t("therapy.monitoringSampleType")}
                        >
                            {monitoringSampleTypes.map(level => (
                                <MenuItem key={level.value} value={level.value}>
                                    {level.label}
                                </MenuItem>
                            ))}
                        </Select>
                        {errors.monitoringSampleType && <FormHelperText>{errors.monitoringSampleType}</FormHelperText>}
                    </FormControl>
                </Grid>


                <Grid item xs={4}>
                    <TextField
                        margin="dense"
                        id="monitoringAfterTreatment"
                        size='small'
                        label={t("name.monitoringAfterTreatment")}
                        fullWidth
                        value={monitoringAfterTreatment}
                        error={Boolean(errors.monitoringAfterTreatment)}
                        helperText={errors.monitoringAfterTreatment}
                        onChange={(e) => {
                            const newsetmonitoringAfterTreatment = e.target.value;
                            setmonitoringAfterTreatment(newsetmonitoringAfterTreatment);
                            if (errors.monitoringAfterTreatment) {
                                if (newsetmonitoringAfterTreatment.trim()) {
                                    setErrors((prevErrors) => ({
                                        ...prevErrors,
                                        monitoringAfterTreatment: '',
                                    }));
                                }
                            }
                        }}
                        onBlur={() => {
                            if (!monitoringAfterTreatment.trim()) {
                                setErrors((prevErrors) => ({
                                    ...prevErrors,
                                    monitoringAfterTreatment: 'Monitoring After Treatment is required',
                                }));
                            }
                        }}
                    />
                </Grid> */}
      </Grid>

      <div style={{ marginTop: "2rem" }}>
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
            className="saveButton"
            // variant="contained" color="primary"
            onClick={handleSave}
          >
            {t("users.save")}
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
          {"therapy added Successfully"}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default AddTherapy;
