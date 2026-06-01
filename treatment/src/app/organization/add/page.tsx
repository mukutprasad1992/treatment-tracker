"use client";
import React, { useEffect, useState } from "react";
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
  Snackbar,
  Tooltip,
} from "@mui/material";
import { CheckCircleOutline, HighlightOff } from "@mui/icons-material";
import { validatePhoneNumber, validateEmail } from "@/app/utils/utils";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

interface OrganizationType {
  organizationType: string;
  securityLevel: string;
  isEditable: boolean;
}

const AddOrganization = () => {
  const [organizationId, setOrganizationId] = useState("");
  const [name, setName] = useState("");
  const [alias, setAlias] = useState("");
  const [securityLevel, setSecurityLevel] = useState("");
  const [organizationType, setOrganizationType] = useState("");
  const [organizationTypeList, setOrganizationTypeList] = useState<
    OrganizationType[]
  >([]);
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactName, setContactName] = useState("");
  const { t } = useTranslation();
  const router = useRouter();
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isUniqueId, setIsUniqueId] = useState(false);
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [errors, setErrors] = useState({
    organizationId: "",
    name: "",
    alias: "",
    organizationType: "",
    securityLevel: "",
    phone: "",
    city: "",
    state: "",
    country: "",
    description: "",
    website: "",
    contactEmail: "",
    contactName: "",
  });
  const securityLevels = [
    {
      value: "Therapy",
      label: "Therapy - full visibility of associated therapies",
    },
    {
      value: "Treatment",
      label: "Treatment - full visibility of associated treatments",
    },
    {
      value: "Product",
      label: "Product - visibility restricted of to the own product",
    },
  ];

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };
  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!organizationId.trim()) {
      newErrors.organizationId = "Organization Id is required";
      isValid = false;
    }
    if (!name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    }
    if (!organizationType.trim()) {
      newErrors.organizationType = "Organization Type is required";
      isValid = false;
    }
    if (!securityLevel.trim()) {
      newErrors.securityLevel = "Security Level is required";
      isValid = false;
    }
    if (phone.trim()) {
      if (!validatePhoneNumber(phone)) {
        newErrors.phone = "Invalid phone number format (e.g., +1 415 555 1234)";
        isValid = false;
      }
    }
    if (website.trim()) {
      const websiteRegex = /^(https?:\/\/)?([\w-]+\.){1,2}[a-z]{2,}(\/.*)?$/i;
      if (!websiteRegex.test(website)) {
        newErrors.website = "Invalid website format";
        isValid = false;
      }
    }
    if (contactEmail.trim()) {
      if (!validateEmail(contactEmail)) {
        newErrors.contactEmail = "Invalid email format";
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateFields()) {
      return;
    }

    const isUniqueId = await handleDuplicateId();
    if (!isUniqueId) {
      return;
    }

    const organizationData = {
      organizationId,
      name,
      alias,
      organizationType,
      securityLevel,
      city,
      state,
      country,
      phone,
      contactEmail,
      contactName,
      website,
      description,
      parentOrganizationId: null,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}org/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(organizationData),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          router.push("/organization");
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

  const handleDuplicateId = async (): Promise<boolean> => {
    if (!organizationId.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        organizationId: "Organization Id is required",
      }));
    }

    setIsApiCalled(false);
    if (organizationId !== "") {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}org/verifyid/${organizationId}`,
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
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
        return false;
      }
    }
    return false;
  };

  useEffect(() => {
    const getOrganizationTypes = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}org/orgTypes/list`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          const data = await response.json();
          if (response.ok) {
            const filteredOrgTypes = data.orgTypes.filter((org: any) => {
              return (
                org.organizationType !== "Security Group" &&
                org.organizationType !== "built-in"
              );
            });
            setOrganizationTypeList(filteredOrgTypes);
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
    getOrganizationTypes();
  }, [router]);

  return (
    <div>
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
        <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            {t("organization.addOrganization")}
          </Typography>
        </Grid>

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
            id="organizationId"
            size="small"
            label={`${t("organization.organizationId")}*`}
            fullWidth
            value={organizationId}
            error={Boolean(errors.organizationId)}
            helperText={errors.organizationId}
            onBlur={handleDuplicateId}
            onChange={(e) => {
              const newOrganizationId = e.target.value;
              setOrganizationId(newOrganizationId);
              if (errors.organizationId) {
                if (newOrganizationId.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    organizationId: "",
                  }));
                }
              }
            }}
            InputProps={{
              endAdornment:
                organizationId && isApiCalled ? (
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
            id="name"
            size="small"
            label={`${t("organization.name")}*`}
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
            id="alias"
            size="small"
            label={t("organization.alias")}
            fullWidth
            value={alias}
            error={Boolean(errors.alias)}
            helperText={errors.alias}
            onChange={(e) => {
              const newAlias = e.target.value;
              setAlias(newAlias);
              if (errors.alias) {
                if (newAlias.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    alias: "",
                  }));
                }
              }
            }}
          />
        </Grid>
        {/*  organization Type */}
        <Grid item xs={4}>
          <FormControl
            fullWidth
            margin="dense"
            size="small"
            error={Boolean(errors.organizationType)}
          >
            <InputLabel id="organizationType-label">
              {`${t("organization.organizationType")}*`}
            </InputLabel>
            <Select
              labelId="organizationType-label"
              id="organizationType"
              value={organizationType}
              onChange={(e) => {
                setOrganizationType(e.target.value);
                const orgObj = organizationTypeList.find(
                  (org) => org.organizationType === e.target.value
                );
                if (orgObj) {
                  setSecurityLevel(orgObj.securityLevel);
                }
              }}
              onBlur={() => {
                if (!organizationType) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    organizationType: "organizationType is required",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    organizationType: "",
                  }));
                }
              }}
              label={`${t("organization.organizationType")}*`}
            >
              {organizationTypeList.map((orgType) => (
                <MenuItem
                  key={orgType.organizationType}
                  value={orgType.organizationType}
                >
                  {orgType.organizationType}
                </MenuItem>
              ))}
            </Select>
            {errors.organizationType && (
              <FormHelperText>{errors.organizationType}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        <Grid item xs={4}>
          <FormControl
            fullWidth
            margin="dense"
            size="small"
            error={Boolean(errors.securityLevel)}
          >
            <InputLabel id="securityLevel-label">
              {`${t("organization.securityLevel")}*`}
            </InputLabel>
            <Select
              labelId="securityLevel-label"
              id="securityLevel"
              value={securityLevel}
              onChange={(e) => setSecurityLevel(e.target.value)}
              onBlur={() => {
                if (!securityLevel) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    securityLevel: "Security Level is required",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    securityLevel: "",
                  }));
                }
              }}
              label={t("organization.securityLevel")}
            >
              {securityLevels.map((level) => (
                <MenuItem key={level.value} value={level.value}>
                  {level.label}
                </MenuItem>
              ))}
            </Select>
            {errors.securityLevel && (
              <FormHelperText>{errors.securityLevel}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="city"
            size="small"
            label={t("organization.city")}
            fullWidth
            value={city}
            error={Boolean(errors.city)}
            helperText={errors.city}
            onChange={(e) => {
              const newCity = e.target.value;
              setCity(newCity);
              if (errors.city) {
                if (newCity.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    city: "",
                  }));
                }
              }
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="state"
            size="small"
            label={t("organization.state")}
            fullWidth
            value={state}
            error={Boolean(errors.state)}
            helperText={errors.state}
            onChange={(e) => {
              const newState = e.target.value;
              setState(newState);
              if (errors.state) {
                if (newState.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    state: "",
                  }));
                }
              }
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="country"
            size="small"
            label={t("organization.country")}
            fullWidth
            value={country}
            error={Boolean(errors.country)}
            helperText={errors.country}
            onChange={(e) => {
              const newCountry = e.target.value;
              setCountry(newCountry);
              if (errors.country) {
                if (newCountry.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    country: "",
                  }));
                }
              }
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="phone"
            size="small"
            label={t("organization.phone")}
            fullWidth
            value={phone}
            error={Boolean(errors.phone)}
            helperText={errors.phone}
            onChange={(e) => {
              const newPhone = e.target.value;
              setPhone(newPhone);
              if (errors.phone) {
                if (newPhone.trim() && validatePhoneNumber(newPhone)) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    phone: "",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    phone:
                      "Invalid phone number format (e.g., +1 415 555 1234)",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!validatePhoneNumber(phone) && phone.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  phone: "Invalid phone number format (e.g., +1 415 555 1234)",
                }));
              }
            }}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            size="small"
            id="contactEmail"
            label={t("organization.contactEmail")}
            fullWidth
            value={contactEmail}
            error={Boolean(errors.contactEmail)}
            helperText={errors.contactEmail}
            onChange={(e) => {
              const newContactEmail = e.target.value;
              setContactEmail(newContactEmail);
              if (errors.contactEmail) {
                if (newContactEmail.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    contactEmail: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (contactEmail.trim()) {
                if (!validateEmail(contactEmail)) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    contactEmail: "Invalid email format",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    contactEmail: "",
                  }));
                }
              }
            }}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            size="small"
            id="contactName"
            label={t("organization.contactName")}
            fullWidth
            value={contactName}
            error={Boolean(errors.contactName)}
            helperText={errors.contactName}
            onChange={(e) => {
              const newContactName = e.target.value;
              setContactName(newContactName);
              if (errors.contactName) {
                if (newContactName.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    contactName: "",
                  }));
                }
              }
            }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            size="small"
            id="website"
            label={t("organization.website")}
            fullWidth
            value={website}
            error={Boolean(errors.website)}
            helperText={errors.website}
            onChange={(e) => {
              const newWebsite = e.target.value;
              setWebsite(newWebsite);
              if (errors.website) {
                if (newWebsite.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    website: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (website.trim()) {
                const websiteRegex =
                  /^(https?:\/\/)?([\w-]+\.){1,2}[a-z]{2,}(\/.*)?$/i;

                if (!websiteRegex.test(website.trim())) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    website: "Invalid website format",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    website: "",
                  }));
                }
              }
            }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            margin="dense"
            size="small"
            id="Description"
            label={t("organization.description")}
            fullWidth
            value={description}
            error={Boolean(errors.description)}
            helperText={errors.description}
            onChange={(e) => {
              const newDesc = e.target.value;
              setDescription(newDesc);
              if (errors.description) {
                if (newDesc.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    description: "",
                  }));
                }
              }
            }}
          />
        </Grid>
      </Grid>

      <div style={{ marginTop: "2rem" }}>
        <DialogActions>
          <Link href={"/organization"}>
            <Button 
              className="cancelButton"
              // variant="outlined" size="large"
            >
              {t("users.cancel")}
            </Button>
          </Link>

          <Button 
            className="saveButton" // variant="contained" color="primary" 
            onClick={handleSave}>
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
          {"Organization added Successfully"}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default AddOrganization;
