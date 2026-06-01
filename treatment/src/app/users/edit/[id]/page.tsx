"use client";

import React, { ChangeEvent, useEffect, useState } from "react";
import Button from "@mui/material/Button";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Link from "next/link";
import {
  Autocomplete,
  Box,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tooltip,
  DialogContentText,
} from "@mui/material";
import Typography from "@mui/material/Typography";
import { useTranslation } from "next-i18next";
import { useRouter } from "next/navigation";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import dayjs from "dayjs";
import { TabPanel } from "@mui/lab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import i18n from "../../../components/i18n";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { DATE_FORMAT, dateFormat, DATETIME_FORMAT, dateTimezoneFormat } from "../../../utils/utils";


const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
// const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;

import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  checkPermission,
  validateEmail,
  validatePhoneNumber,
} from "@/app/utils/utils";
import { useDataGridLocale } from "../../../utils/dataGridLocale";
import {
  CheckCircleOutline,
  HighlightOff,
  SettingsBackupRestoreOutlined,
} from "@mui/icons-material";
interface Role {
  roleId: string;
  roleName: string;
}

interface Roles {
  [key: string]: boolean;
}

const Editpage = (params: any) => {
  const [orgList, setOrgList] = useState([]);
  const { t, i18n } = useTranslation();
  const localeText = useDataGridLocale();
  const [userId, setUserId] = useState("");
  const [organizationId, setOrganizationId] = useState<any>(null);
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const router = useRouter();
  const [checkboxRoles, setCheckboxRoles] = useState<Roles>({});
  const [roles, setRoles] = useState<Role[]>([]);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openDeleteSnackbar, setOpenDeleteSnackbar] = useState(false);

  const [openTherapySnackbar, setOpenTherapySnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [therapyErrorMessage, setTherapyErrorMessage] = useState("");
  const [accessTherapyErrorMessage, setAccessTherapyErrorMessage] =
    useState("");
  const [rolesErrorMessage, setRolesErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordChangeDate, setPasswordChangeDate] = useState<any>("");
  const [countryCode, setCountryCode] = useState<any>(null);
  const [countrylist, setCountrylist] = useState([]);
  const [permission, setPermission] = useState("");
  const [openRevert, setOpenRevert] = useState(false);
  const [therapytorevert, setTherapyToRevert] = useState("");
  const [openRevertSnackbar, setOpenRevertSnackbar] = useState(false);
  const [getUserParsed, setGetUserParsed] = useState<any>(null);
  const [isEmailApiCalled, setIsEmailApiCalled] = useState(false);
  const [isUniqueEmailId, setIsUniqueEmailId] = useState(false);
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
  const [resourceList, setResourceList] = useState([]);
  const [language, setLanguage] = useState("en");
  const [selectResource, setSelectResource] = useState("");
  const [value, setValue] = useState("roles");
  const [therapyList, setTherapyList] = useState([]);
  const [selectTherapy, setSelectTherapy] = useState("");
  const [therapyByOrgId, setTherapyByOrgId] = useState<any>([]);
  const [therapyByUserList, setTherapyByUserList] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [therapyId, setTherapyId] = useState<any>("");
  const [justification, setJustification] = useState("");
  const [countryCodeNew, setCountryCodeNew] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);

  let CountriesData: any[] = [];

  const columns = [
    {
      field: "therapyId",
      headerName: t("therapy.ID"),
      flex: 0.133,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "name",
      headerName: t("therapy.name"),
      flex: 0.133,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "status",
      headerName: t("therapy.accessRequestStatus"),
      flex: 0.153,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "phase",
      headerName: t("therapy.Phase"),
      flex: 0.143,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return params.value
          ? t(`common.meta.therapyPhase.${params.value}`)
          : "-";
      },
    },
    {
      field: "startDate",
      headerName: t("therapy.startDate"),
      flex: 0.133,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return params.value ? dateFormat(new Date(params.value)) : "";
        // const date = new Date(params.value);
        // const day = String(date.getDate()).padStart(2, "0");
        // const month = String(date.getMonth() + 1).padStart(2, "0");
        // const year = date.getFullYear();
        // const formattedDate = `${day}/${month}/${year}`;
        // return formattedDate;
      },
    },
    {
      field: "endDate",
      headerName: t("therapy.endDate"),
      flex: 0.143,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        return params.value ? dateFormat(new Date(params.value)) : "";
        // const date = new Date(params.value);
        // const day = String(date.getDate()).padStart(2, "0");
        // const month = String(date.getMonth() + 1).padStart(2, "0");
        // const year = date.getFullYear();
        // const formattedDate = `${day}/${month}/${year}`;
        // return formattedDate;
      },
    },
    {
      field: "approver",
      headerName: t("users.approver"),
      flex: 0.143,
      headerClassName: "super-app-theme--header",
    },
    permission === "full"
      ? {
          field: "Revoke",
          headerName: t("users.action"),
          flex: 0.143,
          headerClassName: "super-app-theme--header",
          renderCell: (params: any) => (
            <Grid container spacing={0}>
              <Grid item>
                {params.row.status !== "revoked" &&
                  params.row.status !== "rejected" && (
                    <Tooltip title={t("common.revoke")}>
                      <IconButton
                        onClick={() => {
                          setOpenRevert(true);
                          setTherapyToRevert(params.row.therapyId);
                        }}
                      >
                        <SettingsBackupRestoreOutlined />
                      </IconButton>
                    </Tooltip>
                  )}
              </Grid>
            </Grid>
          ),
        }
      : undefined,
  ].filter(Boolean) as [];
  const handleActiveChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsActive(event.target.checked);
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
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            // Handle other HTTP errors
            console.error("Failed to fetch roles:", response.statusText);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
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
            const rolesData = data.roles as Role[];
            setRoles(rolesData);
            setLoading(false);
            // Initialize checkboxRoles state with rolesData
            const initialCheckboxState = rolesData.reduce(
              (acc: Roles, role) => {
                acc[role.roleId] = false;
                return acc;
              },
              {}
            );
            setCheckboxRoles(initialCheckboxState);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            console.error("An error occurred:", errorData);
            setRolesErrorMessage(errorData.error || "An error occurred");
          }
        }
      } catch (error: any) {
        setRolesErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getRolesList();
  }, [router]);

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
            CountriesData = data.countries;
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getCountriesList();
  }, [router]);

  useEffect(() => {
    const getUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}user/${params.params.id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setUserId(data.user.userId);
            setOrganizationId(data.user.organizationId);
            setFirstName(data.user.firstName);
            setLastName(data.user.lastName);
            setEmail(data.user.email);
            setPhone(data.user.phone);
            //setPassword(data.user.password);
            setIsActive(data.user.isActive);
            setLanguage(data.user?.preferences?.language);
            setSelectResource(data.user?.preferences?.landingPage);
            setPasswordChangeDate(
              data.user.passwordNextChange
                ? dayjs(data.user.passwordNextChange)
                : null
            );
            let contrycode = data.user.countryCode;
            const foundCountry = CountriesData.find(
              (country) => country.countryCode === contrycode
            );

            setCountryCode(foundCountry?.name);
            setCountryCodeNew(foundCountry?.countryCode);

            // Update checkboxRoles state based on user roles
            const userRoleIds = data?.user?.roles.map(
              (role: { roleId: string }) => role.roleId
            );
            setCheckboxRoles((prevState) => {
              const updatedState = { ...prevState };
              userRoleIds.forEach((roleId: any) => {
                if (roleId in updatedState) {
                  updatedState[roleId] = true;
                }
              });
              return updatedState;
            });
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
    getUserData();
  }, [router, params.params.id]);

  useEffect(() => {
    const getTherapyList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}access-requests`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setTherapyList(data?.therapylist);
            setSelectTherapy(data?.therapylist[0].therapyId);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getTherapyList();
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

  const getApprovedTherapyForUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}access-requests`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        });

        if (response.ok) {
          const data = await response.json();
          setTherapyByOrgId(data.therapylist);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setAccessTherapyErrorMessage(
            errorData.message || "An error occurred"
          );
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setAccessTherapyErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };
  useEffect(() => {
    if (organizationId) {
      getApprovedTherapyForUser();
    }
  }, [router, organizationId]);

  useEffect(() => {
    setPermission(checkPermission("therapy_access_request", "full"));
  }, []);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const handleCloseRevoke = () => {
    setOpenRevert(false);
  };
  useEffect(() => {
    const getTherapyByUserId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}access-requests/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setTherapyByUserList(data.user);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setTherapyErrorMessage(errorData.message || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setTherapyErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getTherapyByUserId();
  }, [router, params.params.id, open]);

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
  // const handleCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
  //   const { name, checked } = event.target;
  //   setCheckboxRoles((prevState) => ({
  //     ...prevState,
  //     [name]: checked,
  //   }));
  // };

  const handleDeleteUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const response = await fetch(
        `${baseUrl}user/${params.params.id.trim()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "DELETE",
        }
      );

      if (response.ok) {
        setLoading(false);
        setOpenDeleteSnackbar(true);
        // const updatedUsersList = usersList.filter(
        //   (user: any) => user.userid !== userId
        // );
        // setUsersList(updatedUsersList);
        router.push("/users");
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await response.json();
        console.log("<--errorData-->", errorData);
        setErrorMessage(errorData.error || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setOpenRevertSnackbar(false);
  };
  const handleTherapyCloseSnackbar = () => {
    setOpenTherapySnackbar(false);
  };
  const handleCloseDeleteSnackbar = () => {
    setOpenDeleteSnackbar(false);
  };

  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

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

    // if (!password.trim()) {
    //   newErrors.password = "Password is required";
    //   isValid = false;
    // }

    if (countryCode?.trim()) {
      // Perform your logic when countryCode is not null/undefined and is a non-empty string
    } else {
      newErrors.countryCode = t("common.fieldsRequired.countryNameIsRequired");
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };
  const updateUser = async () => {
    if (!validateFields()) {
      return;
    }
    const isUniqueEmailId = await handleDuplicateEmailId();
    if (!isUniqueEmailId) {
      return;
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
    const selectedRoles = Object.keys(checkboxRoles).filter(
      (roleId) => checkboxRoles[roleId]
    );

    const userData = {
      userId,
      organizationId,
      firstName,
      lastName,
      email,
      phone,
      password,
      isActive,
      roles: selectedRoles,
      passwordNextChange: formattedDate,
      // preferences: filteredPreferences,
      countryCode: countryCodeNew,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}user/edit/${userId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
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
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const handleLanguageChange = (event: any) => {
    const selectedLanguage = event.target.value;
    setLanguage(selectedLanguage);
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedLanguage", selectedLanguage);
    }
    i18n.changeLanguage(selectedLanguage);
  };

  const saveTherapy = async () => {
    const therapy = {
      userId: params.params.id,
      therapyId: therapyId,
      justification,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        // setLoading(true)
        const response = await fetch(`${baseUrl}access-requests`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(therapy),
        });

        if (response.ok) {
          setOpenTherapySnackbar(true);
          setOpen(false);
          setTherapyId("");
          setJustification("");
          // setLoading(false)
          router.push(`/users/accessRequest/${params.params.id}`);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          // setLoading(false)
          const errorData = await response.json();
          setAccessTherapyErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      // setLoading(false)
      setAccessTherapyErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleInputCountry = async (event: any, value: any) => {
    setCountryCode(value);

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
          CountriesData = data.countries;
          const FindCode = CountriesData.find(
            (country: any) => country.name === value
          );
          setCountryCodeNew(FindCode.countryCode);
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

    if (errors.countryCode) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          countryCode: "",
        }));
      }
    }
  };

  const handleCancelDelete = () => {
    setOpenDialog(false);
    setTherapyId(null);
  };

  const handleConfirmDelete = () => {
    if (therapyId !== null) {
      handleDelete(therapyId);
      setOpenDialog(false);
      setTherapyId(null);
    }
  };

  const handleDelete = async (therapyId: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      setLoading(true);
      const response = await fetch(
        `${baseUrl}/access-requests/deleteaccess/${therapyId}/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "DELETE",
        }
      );

      if (response.ok) {
        setLoading(false);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await response.json();
        setErrorMessage(errorData.message || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const revokeTherapy = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const payload = {
          therapyId: therapytorevert,
          userId: userId,
        };
        const response = await fetch(
          `${baseUrl}access-requests/revokeTherapy`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            method: "POST",
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          setOpenRevertSnackbar(true);
          setOpenRevert(false);
          getApprovedTherapyForUser();
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occured");
        }
      }
    } catch (error) {
      setErrorMessage("Failed to fetch");
      console.log(error);
    }
  };

  useEffect(() => {
    const getUser = localStorage.getItem("user") ?? "{}";
    const parsedUser = JSON.parse(getUser);
    setGetUserParsed(parsedUser);
  }, []);

  const rows = roles.map((role: any, index: any) => ({
    id: index, // Unique identifier for each row
    roleId: role.roleId,
    description: role.description,
    disabled: role.disabled,
  }));

  const handleCheckboxChange = (roleId: any) => (event: any) => {
    setCheckboxRoles((prev) => ({
      ...prev,
      [roleId]: event.target.checked,
    }));
  };

  const roleColumns = [
    {
      field: "checkbox",
      headerName: t("role.assign"),
      flex: 0.2,
      renderCell: (params: any) => (
        <Checkbox
          checked={checkboxRoles[params.row.roleId] || false}
          onChange={handleCheckboxChange(params.row.roleId)}
          disabled={params.row.disabled}
        />
      ),
      sortable: false,
    },
    {
      field: "roleId",
      headerName: t("role.roleId"),
      flex: 0.5,
    },
    {
      field: "description",
      headerName: t("role.description"),
      flex: 1,
    },
  ];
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
          const response = await fetch(
            `${baseUrl}user/verify/email?isEdit=true&userId=${userId}`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              method: "POST",
              body: JSON.stringify(payloads),
            }
          );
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
            {t("users.editUser")}
          </Typography>
        </Grid> */}
        {errorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{errorMessage}</Alert>
            </Box>
          </Grid>
        )}

        <Grid item xs={6} style={{ marginTop: "-4px" }}>
          <TextField
            margin="dense"
            id="userId"
            label={t("users.userId")}
            className="readonly"
            fullWidth
            value={userId}
            required
            onChange={(e) => setUserId(e.target.value)}
            inputProps={{ readOnly: true }}
            error={Boolean(errors.userId)}
            helperText={errors.userId}
          />
        </Grid>

        {getUserParsed?.superuser === 1 && (
          <Grid item xs={6} style={{ marginTop: "-4px" }}>
            <Autocomplete
              id="organizationId"
              options={orgList}
              getOptionLabel={(option) =>
                typeof option === "string" ? option : option.organizationId
              }
              freeSolo={true}
              fullWidth
              autoHighlight
              value={organizationId}
              onChange={(event, newValue) =>
                handleInputChange(
                  event,
                  newValue ? newValue.organizationId : ""
                )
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
        )}

        {getUserParsed?.superuser === 0 && (
          <Grid item xs={6} style={{ marginTop: "-4px" }}>
            <TextField
              margin="dense"
              id="organizationId"
              label={t("organization.organizationId")}
              className="readonly"
              fullWidth
              value={organizationId}
              required
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Grid>
        )}
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="name"
            label={t("users.firstName")}
            size="small"
            fullWidth
            value={firstName}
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
            required
            error={Boolean(errors.firstName)}
            helperText={errors.firstName}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="lastName"
            label={t("users.lastName")}
            size="small"
            fullWidth
            value={lastName}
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
            required
            error={Boolean(errors.lastName)}
            helperText={errors.lastName}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="email"
            label={t("users.email")}
            size="small"
            fullWidth
            value={email}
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
            onBlur={handleDuplicateEmailId}
            InputProps={{
              endAdornment: renderEndAdornmentForEmail(),
            }}
            required
            error={Boolean(errors.email)}
            helperText={errors.email}
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="phone"
            label={t("users.phone")}
            size="small"
            fullWidth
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
            value={password}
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
            error={Boolean(errors.password)}
            helperText={errors.password}
          />
        </Grid>

        <Grid item xs={3} style={{ marginTop: "6px" }}>
          <Autocomplete
            id="countryCode"
            options={countrylist}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name
            }
            freeSolo={true}
            fullWidth
            autoHighlight
            value={countryCode}
            onChange={(event, newValue) =>
              handleInputCountry(event, newValue ? newValue.name : "")
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("users.countryName")}
                error={Boolean(errors.countryCode)}
                helperText={errors.countryCode}
              />
            )}
          />
        </Grid>

        <Grid item xs={3}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                format={DATE_FORMAT}
                label={t("users.passwordChangeDate")}
                value={passwordChangeDate ? dayjs(passwordChangeDate) : null}
                onChange={(newValue: any) => setPasswordChangeDate(newValue)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    "&.Mui-error .MuiOutlinedInput-notchedOutline": {
                      borderColor: "rgba(0, 0, 0, 0.23)", // Set the border color when there is an error
                    },
                  },
                  "& .MuiFormLabel-root.Mui-error": {
                    color: "rgba(0, 0, 0, 0.6)", // Match the error label color
                  },
                }}
              />
            </DemoContainer>
          </LocalizationProvider>
        </Grid>

        <Grid item xs={3} sx={{ marginTop: "2px" }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={isActive}
                id="active"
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
              <Tab label={t("users.roles")} value="roles" />
              <Tab label={t("users.userPreference")} value="preferences" />
              {permission != "noPermission" && (
                <Tab
                  label={t("users.accessibleTherapiesTabLabel")}
                  value="therapies"
                />
              )}
            </TabList>
          </Box>

          {/* Roles */}
          <TabPanel value="roles">
            <div style={{ marginTop: "0.3rem", padding: "0px" }}>
              <Typography variant="h6">{t("users.roles")}</Typography>
              <Grid container spacing={2} sx={{ marginTop: "0.7rem" }}>
                {rolesErrorMessage && (
                  <Grid item xs={12}>
                    <Box bgcolor={"error.light"} display="inline-block">
                      <Alert severity="error">{rolesErrorMessage}</Alert>
                    </Box>
                  </Grid>
                )}

                {/* {roles.map((role: any) => (
                  <Grid item xs={3} key={role.roleId}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          id={role.roleId}
                          name={role.roleId}
                          disabled={role.disabled}
                          checked={checkboxRoles[role.roleId] || false}
                          onChange={handleCheckboxChange}
                        />
                      }
                      label={role.description}
                    />
                  </Grid>
                ))} */}
                <div style={{ height: "calc(80vh - 12rem)", width: "100%" }}>
                  <DataGrid
                    rows={rows}
                    columns={roleColumns}
                    density="compact"
                    hideFooterPagination
                  />
                </div>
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
                    {t("userPreference.defaultLanguage")}{" "}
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
                    <MenuItem value="es">Español</MenuItem>
                    <MenuItem value="pt">Português</MenuItem>
                    <MenuItem value="zh-CN">中文</MenuItem>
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
                    id="therapyList"
                    value={selectTherapy}
                    onChange={(e: any) => setSelectTherapy(e.target.value)}
                    label={t("userPreference.defaultTherapy")}
                  >
                    {therapyList.map((list: any) => (
                      <MenuItem key={list.therapyId} value={list.therapyId}>
                        {list.name}
                      </MenuItem>
                    ))}
                  </Select>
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
          <TabPanel value="therapies">
            <div style={{ width: "100%", marginTop: "3px" }}>
              {permission === "full" && (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  onClick={handleClickOpen}
                >
                  {t("users.requestAccess")}
                </Button>
              )}

              {therapyErrorMessage && (
                <Grid item xs={12}>
                  <Box bgcolor={"error.light"} display="inline-block">
                    <Alert severity="error">{therapyErrorMessage}</Alert>
                  </Box>
                </Grid>
              )}

              <div style={{ marginTop: "1rem" }}>
                <DataGrid
                  rows={therapyByUserList}
                  columns={columns}
                  columnHeaderHeight={40}
                  rowHeight={40}
                  slots={{
                    toolbar: GridToolbar,
                  }}
                  localeText={localeText}
                  getRowId={(row: any) => row.ROWID}
                  sx={{
                    "& .super-app-theme--header": {
                      backgroundColor: "#D5D4D4",
                      color: "black",
                    },
                  }}
                />
              </div>
            </div>

            <Dialog
              open={open}
              onClose={handleClose}
              fullWidth={true}
              maxWidth="sm"
            >
              <DialogTitle>Request Access to Therapies</DialogTitle>
              <DialogContent>
                {(therapyErrorMessage || accessTherapyErrorMessage) && (
                  <Grid item xs={12}>
                    <Box bgcolor={"error.light"} display="inline-block">
                      <Alert severity="error">
                        {therapyErrorMessage || accessTherapyErrorMessage}
                      </Alert>
                    </Box>
                  </Grid>
                )}
                <Grid container spacing={2}>
                  <Grid item xs={9}>
                    <FormControl fullWidth margin="dense" size="small">
                      <InputLabel id="therapyId">
                        {t("therapy.therapyId")}
                      </InputLabel>
                      <Select
                        labelId="therapyId"
                        id="therapyId"
                        value={therapyId}
                        onChange={(e) => setTherapyId(e.target.value)}
                        label={t("therapy.therapyId")}
                      >
                        {therapyByOrgId
                          .filter(
                            (therapy: any) =>
                              !therapyByUserList.some(
                                (userTherapy: any) =>
                                  userTherapy.therapyId === therapy.therapyId &&
                                  (userTherapy.status === "approved" ||
                                    userTherapy.status === "pending")
                              )
                          )
                          .map((therapy: any) => (
                            <MenuItem
                              key={therapy.therapyId}
                              value={therapy.therapyId}
                            >
                              {therapy.therapyId}
                            </MenuItem>
                          ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={9}>
                    <TextField
                      margin="dense"
                      id="justification"
                      size="small"
                      label={t("therapy.justification")}
                      fullWidth
                      value={justification}
                      onChange={(e) => {
                        setJustification(e.target.value);
                      }}
                    />
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={handleClose}
                  // variant="outlined" size="large"
                  className="cancelButton"
                >
                  {t("common.cancel")}
                </Button>

                <Button
                  onClick={saveTherapy}
                  // color="primary"
                  // variant="contained"
                  className="saveButton"
                >
                  {t("common.save")}
                </Button>
              </DialogActions>
            </Dialog>
          </TabPanel>
        </TabContext>
      </Box>
      <DialogActions>
        <Link href={"/users"}>
          <Button
            // variant="outlined" size="large"
            className="cancelButton"
          >
            {t("users.cancel")}
          </Button>
        </Link>
        <Button
          // variant="contained" color="primary"
          className="saveButton"
          onClick={updateUser}
        >
          {t("users.update")}
        </Button>
        <Button
          variant="contained"
          color="error"
          // className="deleteButton"
          onClick={handleDeleteUser}
        >
          {t("common.delete")}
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
          {"User updated Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openTherapySnackbar}
        autoHideDuration={3000}
        onClose={handleTherapyCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleTherapyCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Therapy Added Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openRevertSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"The therapy has been revoked successfully..!"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openDeleteSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseDeleteSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseDeleteSnackbar}
          severity="success"
          variant="filled"
        >
          {"The User has been deleted successfully..!"}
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
            Are you sure you want to delete this access?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCancelDelete}
            className="cancelButton"
            // color="primary"
          >
            {t("common.cancel")}
          </Button>
          <Button
            onClick={handleConfirmDelete}
            className="saveButton"
            // color="primary"
            autoFocus
          >
            {t("common.confirm")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openRevert}
        onClose={handleCloseRevoke}
        fullWidth={true}
        maxWidth="sm"
      >
        <DialogTitle>Revoke the therapy access</DialogTitle>
        <DialogContent>
          Are you sure want to revoke the therapy <b>{therapytorevert}</b> for
          the user <b>{userId}?</b>.
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseRevoke}
            className="cancelButton"
            // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>

          <Button
            onClick={revokeTherapy}
            className="saveButton"
            // color="primary" variant="contained"
          >
            {t("common.revoke")}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Editpage;
