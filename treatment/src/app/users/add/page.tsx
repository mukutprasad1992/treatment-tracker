"use client";
import React, { useEffect, useState, ChangeEvent } from "react";
import Button from "@mui/material/Button";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Link from "next/link";
import {
  Box,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Tooltip,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import Typography from "@mui/material/Typography";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/navigation";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { CheckCircleOutline, HighlightOff } from "@mui/icons-material";
import dayjs from "dayjs";
import i18n from "../../components/i18n";
import { validateEmail, validatePhoneNumber } from "@/app/utils/utils";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

interface Roles {
  [key: string]: boolean;
}

const Page = () => {
  const [orgList, setOrgList] = useState([]);
  const [userId, setUserId] = useState("");
  const [organizationId, setOrganizationId] = useState<any>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordChangeDate, setPasswordChangeDate] = useState<any>("");
  const [roles, setRoles] = useState<string[]>([]);
  const { t } = useTranslation();
  const [isActive, setIsActive] = useState(true);

  const router = useRouter();
  const [checkboxRoles, setCheckboxRoles] = useState<Roles>({});
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [isEmailApiCalled, setIsEmailApiCalled] = useState(false);
  const [resourceList, setResourceList] = useState([]);
  const [countrylist, setCountrylist] = useState([]);

  const [countryCode, setCountryCode] = useState({
    countryCode: "US",
    name: "United States",
  });

  const [errors, setErrors] = useState({
    userId: "",
    organizationId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    countryCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [isUniqueId, setIsUniqueId] = useState(false);
  const [isUniqueEmailId, setIsUniqueEmailId] = useState(false);
  const [selectResource, setSelectResource] = useState("");

  const [value, setValue] = useState("roles");
  const [language, setLanguage] = useState("en");
  const [getUserParsed, setGetUserParsed] = useState<any>(null);

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  useEffect(() => {
    const updatedErrors = { ...errors };
    if (updatedErrors.userId) {
      updatedErrors.userId = t("common.fieldsRequired.userIdIsRequired"); // Update with the translated message
    } else {
      updatedErrors.userId = ""; // Clear the error if there's no issue
    }
    if (updatedErrors.firstName) {
      updatedErrors.firstName = t("common.fieldsRequired.firstNameIsRequired"); // Update with the translated message
    } else {
      updatedErrors.firstName = ""; // Clear the error if there's no issue
    }
    if (updatedErrors.lastName) {
      updatedErrors.lastName = t("common.fieldsRequired.lastNameIsRequired"); // Update with the translated message
    } else {
      updatedErrors.lastName = ""; // Clear the error if there's no issue
    }
    if (updatedErrors.email) {
      updatedErrors.email = t("common.fieldsRequired.emailIsRequired");
    } else {
      updatedErrors.email = ""; // Clear the error if there's no issue
    }
    if (updatedErrors.phone) {
      updatedErrors.phone = t("common.fieldsRequired.invalidPhoneFormat"); // Update with the translated message
    } else {
      updatedErrors.phone = ""; // Clear the error if there's no issue
    }
    if (updatedErrors.password) {
      updatedErrors.password = t("common.fieldsRequired.passwordIsRequired"); // Update with the translated message
    } else {
      updatedErrors.password = ""; // Clear the error if there's no issue
    }
    if (updatedErrors.countryCode) {
      updatedErrors.countryCode = t(
        "common.fieldsRequired.countryNameIsRequired"
      ); // Update with the translated message
    } else {
      updatedErrors.countryCode = ""; // Clear the error if there's no issue
    }
    setErrors(updatedErrors);
  }, [t]);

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
            if (data.orglist && data.orglist.length) {
              setOrganizationId(
                data.orglist[data.orglist.length - 1].organizationId
              );
            }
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

  useEffect(() => {
    const getRolesList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}roles/getrolelist`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          const data = await response.json();
          if (response.ok) {
            const rolesData = data.roles as string[];

            setRoles(rolesData);
            setLoading(false);
            // Initialize checkboxRoles state with rolesData
            const initialCheckboxState = rolesData.reduce(
              (acc: Roles, role) => {
                acc[role] = false;
                return acc;
              },
              {}
            );
            setCheckboxRoles(initialCheckboxState);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getRolesList();
  }, [router]);

  useEffect(() => {
    const getResourceList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}resource/getresourcelist`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          const data = await response.json();
          if (response.ok) {
            setResourceList(data.resourcelist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getResourceList();
  }, [router]);

  useEffect(() => {
    const getUser = localStorage.getItem("user") ?? "{}";
    const parsedUser = JSON.parse(getUser);
    setGetUserParsed(parsedUser);
  }, []);

  // Countries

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
            setCountrylist(data.countries);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            // Handle other HTTP errors
            console.error("Failed to fetch Countries:", response.statusText);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getCountriesList();
  }, [router]);
  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!userId.trim()) {
      newErrors.userId = t("common.fieldsRequired.userIdIsRequired");
      isValid = false;
    }

    if (!firstName.trim()) {
      newErrors.firstName = t("common.fieldsRequired.firstNameIsRequired");
      isValid = false;
    }
    if (!lastName.trim()) {
      newErrors.lastName = t("common.fieldsRequired.lastNameIsRequired");
      isValid = false;
    }
    if (!email.trim()) {
      newErrors.email = t("common.fieldsRequired.emailIsRequired");
      isValid = false;
    } else {
      if (!validateEmail(email)) {
        newErrors.email = t("common.fieldsRequired.invalidEmailFormat");
        isValid = false;
      }
    }

    if (phone.trim()) {
      if (!validatePhoneNumber(phone)) {
        newErrors.phone = t("common.fieldsRequired.invalidPhoneFormat");
        isValid = false;
      }
    }
    if (!password.trim()) {
      newErrors.password = t("common.fieldsRequired.passwordIsRequired");
      isValid = false;
    }

    if (countryCode) {
      // Perform your logic when countryCode is not null/undefined and is a non-empty string
    } else {
      newErrors.countryCode = t("common.fieldsRequired.countryNameIsRequired");
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const addUser = async () => {
    if (!validateFields()) {
      return;
    }

    const isUniqueId = await handleDuplicateUserId();
    if (!isUniqueId) {
      return;
    }
    const isUniqueEmailId = await handleDuplicateEmailId();
    if (!isUniqueEmailId) {
      return;
    }

    let formattedDate = null;
    if (passwordChangeDate) {
      const month = String(passwordChangeDate.$d.getMonth() + 1).padStart(
        2,
        "0"
      );
      const day = String(passwordChangeDate.$d.getDate()).padStart(2, "0");
      const year = passwordChangeDate.$d.getFullYear();
      formattedDate = `${year}-${month}-${day}`;
    }

    const preferences = {
      language,
      landingPage: selectResource,
      therapy: null,
    };

    const filteredPreferences = Object.fromEntries(
      Object.entries(preferences).filter(
        ([key, value]) => value !== null && value !== ""
      )
    );
    filteredPreferences["landingPage"] = filteredPreferences?.landingPage
      ? filteredPreferences?.landingPage
      : "dashboard";

    const userData = {
      userId,
      organizationId,
      firstName,
      lastName,
      email,
      phone,
      password,
      isActive,
      passwordNextChange: formattedDate,
      roles: Object.keys(checkboxRoles).filter((role) => checkboxRoles[role]),
      preferences: filteredPreferences,
      countryCode: countryCode.countryCode,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}user/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(userData),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          router.push("/users");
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

  const handleActiveChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsActive(event.target.checked);
  };

  const handleCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    setCheckboxRoles((prevState) => ({
      ...prevState,
      [name]: checked,
    }));
  };
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  const handleDuplicateUserId = async (): Promise<boolean> => {
    if (!userId.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        userId: t("common.fieldsRequired.userIdIsRequired"),
      }));
    }
    if (userId != "") {
      setIsApiCalled(false);

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}user/verifyid/${userId}`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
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
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
        return false;
      }
    }
    return false;
  };

  const handleDuplicateEmailId = async (): Promise<boolean> => {
    if (!email.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        email: t("common.fieldsRequired.emailIsRequired"),
      }));
    }
    if (email != "") {
      setIsEmailApiCalled(false);
      const payloads = {
        emailId: email,
      };
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}user/verify/email`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "POST",
            body: JSON.stringify(payloads),
          });
          const data = await response.json();
          if (response.ok) {
            setIsEmailApiCalled(true);
            setIsUniqueEmailId(!data.isDuplicate);
            setLoading(false);
            return !data.isDuplicate;
          } else if (response.status === 401) {
            router.push("/login");
            return false;
          } else {
            setLoading(false);
            setIsEmailApiCalled(true);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
            return false;
          }
        }
      } catch (error: any) {
        setLoading(false);
        setIsEmailApiCalled(true);
        setErrorMessage(error.error || "Failed to fetch");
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

  const handleLanguageChange = (event: any) => {
    const selectedLanguage = event.target.value;
    setLanguage(selectedLanguage);
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedLanguage", selectedLanguage);
    }
    i18n.changeLanguage(selectedLanguage);
  };

  const handleInputCountry = (event: any, newValue: any) => {
    setCountryCode(newValue);
    if (newValue) {
      setErrors((prevErrors) => ({ ...prevErrors, countryCode: "" }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        countryCode: t("common.fieldsRequired.countryNameIsRequired"),
      }));
    }
  };
  const renderEndAdornment = () => {
    if (!userId || !isApiCalled) return null;
    return isUniqueId ? (
      <CheckCircleOutline color="success" />
    ) : (
      <Tooltip title={t("common.idalreadyexists")}>
        <HighlightOff color="error" />
      </Tooltip>
    );
  };
  const renderEndAdornmentForEmail = () => {
    if (!email || !isEmailApiCalled) return null;
    return isUniqueEmailId ? (
      <CheckCircleOutline color="success" />
    ) : (
      <Tooltip title={t("common.idalreadyexists")}>
        <HighlightOff color="error" />
      </Tooltip>
    );
  };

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
            {t("users.addUsers")}
          </Typography>
        </Grid>
        {errorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{errorMessage}</Alert>
            </Box>
          </Grid>
        )}
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="userId"
            label={t("users.userId")}
            fullWidth
            value={userId}
            required
            onChange={(e) => {
              const newUserId = e.target.value;
              setUserId(newUserId);
              if (errors.userId) {
                if (newUserId.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    userId: "",
                  }));
                }
              }
            }}
            error={Boolean(errors.userId)}
            helperText={errors.userId}
            onBlur={handleDuplicateUserId}
            InputProps={{
              endAdornment: renderEndAdornment(),
            }}
          />
        </Grid>
        <Grid item xs={6} style={{ paddingTop: "24px" }}>
          <Autocomplete
            id="organizationId"
            options={orgList}
            getOptionLabel={(option: any) => option.organizationId || ""}
            fullWidth
            autoHighlight
            disabled={getUserParsed?.superuser === 1 ? false : true}
            value={
              orgList.find(
                (org: any) => org.organizationId === organizationId
              ) || null
            }
            onChange={(event, newValue: any) =>
              handleInputChange(event, newValue ? newValue.organizationId : "")
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("organization.organizationId")}
                error={Boolean(errors.organizationId)}
                helperText={errors.organizationId}
              />
            )}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="firstName"
            label={t("users.firstName")}
            fullWidth
            value={firstName}
            required
            onChange={(e) => {
              const newFirstName = e.target.value;
              setFirstName(newFirstName);
              if (errors.firstName) {
                if (newFirstName.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    firstName: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!firstName.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  firstName: t("common.fieldsRequired.firstNameIsRequired"),
                }));
              }
            }}
            error={Boolean(errors.firstName)}
            helperText={errors.firstName}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="lastName"
            label={t("users.lastName")}
            fullWidth
            value={lastName}
            required
            onChange={(e) => {
              const newLastName = e.target.value;
              setLastName(newLastName);
              if (errors.lastName) {
                if (newLastName.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    lastName: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!lastName.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  lastName: t("common.fieldsRequired.lastNameIsRequired"),
                }));
              }
            }}
            error={Boolean(errors.lastName)}
            helperText={errors.lastName}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="email"
            label={t("users.email")}
            fullWidth
            value={email}
            required
            onChange={(e) => {
              const newEmail = e.target.value;
              setEmail(newEmail);
              if (errors.email) {
                if (newEmail.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    email: "",
                  }));
                }
              }
            }}
            error={Boolean(errors.email)}
            onBlur={handleDuplicateEmailId}
            InputProps={{
              endAdornment: renderEndAdornmentForEmail(),
            }}
            // onBlur={() => {
            //   if (!email.trim()) {
            //     setErrors((prevErrors) => ({
            //       ...prevErrors,
            //       email: t("common.fieldsRequired.emailIsRequired"),
            //     }));
            //   } else {
            //     if (!validateEmail(email)) {
            //       setErrors((prevErrors) => ({
            //         ...prevErrors,
            //         email: t("common.fieldsRequired.invalidEmailFormat"),
            //       }));
            //     } else {
            //       setErrors((prevErrors) => ({
            //         ...prevErrors,
            //         email: "",
            //       }));
            //     }
            //   }
            // }}
            helperText={errors.email}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="phone"
            label={t("users.phone")}
            fullWidth
            autoComplete="new-phone"
            value={phone}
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
                    phone: t("common.fieldsRequired.invalidPhoneFormat"),
                  }));
                }
              }
            }}
            onBlur={() => {
              if (phone.trim()) {
                if (!validatePhoneNumber(phone)) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    phone: t("common.fieldsRequired.invalidPhoneFormat"),
                  }));
                }
              }
            }}
            error={Boolean(errors.phone)}
            helperText={errors.phone}
          />
        </Grid>
        <Grid item xs={3}>
          <TextField
            margin="dense"
            id="password"
            label={t("users.password")}
            fullWidth
            type="password"
            autoComplete="new-password"
            name="password"
            value={password}
            required
            onChange={(e) => {
              const newPassword = e.target.value;
              setPassword(newPassword);
              if (errors.password) {
                if (newPassword.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    password: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!password.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  password: t("common.fieldsRequired.passwordIsRequired"),
                }));
              }
            }}
            error={Boolean(errors.password)}
            helperText={errors.password}
          />
        </Grid>
        {/* Countryname */}
        <Grid item xs={3} style={{ paddingTop: "24px" }}>
          <Autocomplete
            id="countryCode"
            options={countrylist}
            getOptionLabel={(option) => option.name}
            fullWidth
            autoHighlight
            value={countryCode}
            defaultValue={countryCode}
            onChange={handleInputCountry}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("users.countryName")}
                error={Boolean(errors.countryCode)}
                helperText={errors.countryCode}
              />
            )}
            onBlur={() => {
              if (!countryCode) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  countryCode: t("common.fieldsRequired.countryNameIsRequired"),
                }));
              } else {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  countryCode: "",
                }));
              }
            }}
          />
        </Grid>

        <Grid item xs={3}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                label={t("users.passwordChangeDate")}
                value={passwordChangeDate ? dayjs(passwordChangeDate) : null}
                format={getDateFormat}
                onChange={(newValue) => setPasswordChangeDate(newValue)}
              />
            </DemoContainer>
          </LocalizationProvider>
        </Grid>

        <Grid item xs={3}>
          <FormControlLabel
            control={
              <Checkbox
                checked={isActive}
                onChange={handleActiveChange}
                name="active"
              />
            }
            label={t("users.active")}
          />
        </Grid>
      </Grid>

      <Box sx={{ width: "100%", typography: "body1", marginTop: "1rem" }}>
        <TabContext value={value}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <TabList onChange={handleChange} aria-label="lab API tabs example">
              <Tab label="Roles" value="roles" />
              <Tab label="Preferences" value="preferences" />
            </TabList>
          </Box>

          {/* Roles */}
          <TabPanel value="roles">
            <div style={{ marginTop: "0.3rem", padding: "0px" }}>
              <Typography variant="h6">{t("users.roles")}</Typography>
              <Grid container spacing={2} sx={{ marginTop: "0.7rem" }}>
                {roles.map((role: any) => (
                  <Grid item xs={2} key={role.roleId}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          onChange={handleCheckboxChange}
                          disabled={role.disabled}
                          name={role.roleId}
                        />
                      }
                      label={role.roleId}
                    />
                  </Grid>
                ))}
              </Grid>
            </div>
          </TabPanel>

          <TabPanel value="preferences">
            <Grid
              container
              spacing={2}
              style={{ paddingLeft: "0px", marginLeft: "-2.5rem" }}
            >
              <Grid item xs={4}>
                <FormControl fullWidth margin="dense" size="small">
                  <InputLabel id="language-select-label">
                    {t("userPreference.defaultLanguage")}
                  </InputLabel>
                  <Select
                    labelId="language-select-label"
                    id="language-select"
                    value={language}
                    onChange={handleLanguageChange}
                    label={t("userPreference.defaultLanguage")}
                  >
                    <MenuItem value="en">English</MenuItem>
                    <MenuItem value="de">Deutsch</MenuItem>
                    <MenuItem value="fr">Français</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth margin="dense" size="small">
                  <InputLabel id="securityLevel-label">
                    {t("userPreference.landingPage")}
                  </InputLabel>
                  <Select
                    labelId="resourceList"
                    id="resourceList"
                    value={selectResource}
                    onChange={(e: any) => setSelectResource(e.target.value)}
                    label={t("userPreference.landingPage")}
                  >
                    {resourceList
                      .filter((list: any) => list.type === "page")
                      .map((list: any) => (
                        <MenuItem key={list.resourceId} value={list.resourceId}>
                          {list.description}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth margin="dense" size="small">
                  <InputLabel id="therapy">
                    {t("userPreference.defaultTherapy")}
                  </InputLabel>
                  <Select
                    labelId="resourceList"
                    id="resourceList"
                    value={selectResource}
                    onChange={(e: any) => setSelectResource(e.target.value)}
                    label={t("userPreference.defaultTherapy")}
                  ></Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  {t("users.gridSetting")} :
                </Typography>
                <Typography variant="body1">
                  {t("userPreference.gridPreferenceMessage")}
                </Typography>
              </Grid>
            </Grid>
          </TabPanel>
        </TabContext>
      </Box>

      <DialogActions>
        <Link href={"/users"}>
          <Button 
            className="cancelButton"
            // variant="outlined" size="large"
          >
            {t("users.cancel")}
          </Button>
        </Link>
        <Button
          className="saveButton" 
          // variant="contained" size="large" 
          onClick={addUser}>
          {t("users.save")}
        </Button>
      </DialogActions>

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
          {"User added Successfully"}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Page;
