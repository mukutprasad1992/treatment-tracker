"use client";
import React, { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Link from "next/link";
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import Typography from "@mui/material/Typography";
import { useTranslation } from "next-i18next";
import {
  Alert,
  Box,
  CircularProgress,
  DialogContentText,
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Tab,
  Tooltip,
} from "@mui/material";
import { useRouter } from "next/navigation";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { checkPermission } from "@/app/utils/utils";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import AddIcon from "@mui/icons-material/Add";
import { CheckCircleOutline, HighlightOff } from "@mui/icons-material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { validatePhoneNumber, validateEmail } from "@/app/utils/utils";
import {CustomToolbarBase} from "../../../components/CustomToolbarBase";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
interface OrganizationType {
  organizationType: string;
  securityLevel: string;
  isEditable: boolean;
}
const EditOrganization = (params: any) => {
  const [organizationId, setOrganizationId] = useState("");
  const [name, setName] = useState("");
  const [alias, setAlias] = useState("");
  const [securityLevel, setSecurityLevel] = useState("");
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
  const [errorMessage, setErrorMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openAssignedSnackbar, setOpenAssignedSnackbar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [usersExcludingOrg, setUsersExcludingOrg] = useState<any>([]);
  const [usersWithOrganizationFilter, setUsersWithOrganizationFilter] =
    useState<any>([]);
  const [open, setOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<any>([]);
  const [triggerUserListUpdate, setTriggerUserListUpdate] = useState(false);
  const [permission, setPermission] = useState("");
  const [organizationType, setOrganizationType] = useState("");
  const [organizationTypeList, setOrganizationTypeList] = useState<
    OrganizationType[]
  >([]);
  const [isEditable, setIsEditable] = useState(false);
  const [value, setValue] = React.useState("Sites/Location");

  const [siteOpen, setSiteOpen] = useState(false);
  const [siteSnackBar, setSiteSnackbar] = useState(false);
  const [siteUpdateSnackBar, setSiteUpdateSnackbar] = useState(false);
  const [defaultType, setDefaultType] = useState("");
  const [siteId, setSiteId] = useState("");
  const [siteName, setSiteName] = useState("");
  const [siteCity, setSiteCity] = useState("");
  const [siteStreet1, setSiteStreet1] = useState("");
  const [siteStreet2, setSiteStreet2] = useState("");
  const [siteCountry, setSiteCountry] = useState("");
  const [siteState, setSiteState] = useState("");
  const [sitelist, setSitesList] = useState<any>([]);
  const [siteContactName, setSiteContactName] = useState("");
  const [siteContactPhone, setSiteContactPhone] = useState("");
  const [siteContactEmail, setSiteContactEmail] = useState("");
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [isUniqueId, setIsUniqueId] = useState(false);
  const [siteDescription, setSiteDescription] = useState("");
  const [siteZipCode, setSiteZipCode] = useState("");
  const [isUpdate, setIsUpdate] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openDeleteSnackbar, setOpenDeleteSnackbar] = useState(false);

  const handleSelectionChange = (newSelection: any) => {
    setSelectedUsers(newSelection);
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setOpenAssignedSnackbar(false);
    setSiteSnackbar(false);
    setSiteUpdateSnackbar(false);
    setOpenDeleteSnackbar(false);
  };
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

  const [errors, setErrors] = useState({
    organizationId: "",
    organizationType: "",
    name: "",
    alias: "",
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

  const [siteErrors, setSiteErrors] = useState({
    siteName: "",
    siteStreet1: "",
    siteStreet2: "",
    siteCity: "",
    siteState: "",
    siteCountry: "",
    siteId: "",
    siteDescription: "",
    siteZipCode: "",
    siteContactName: "",
    siteContactPhone: "",
    siteContactEmail: "",
  });

  const userListColumns = [
    {
      field: "userid",
      headerName: t("users.userId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "firstName",
      headerName: t("users.firstName"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "lastName",
      headerName: t("users.lastName"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "email",
      headerName: t("users.email"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "phone",
      headerName: t("users.phone"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "isActive",
      headerName: t("users.isActive"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (params.value ? "Active" : "InActive"),
    },
  ];

  const siteListColumns = [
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
    // {
    //   field: "type",
    //   headerName: t("SiteList.type"),
    //   flex: 0.15,
    //   headerClassName: "super-app-theme--header",
    // },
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
    {
      field: "description",
      headerName: t("SiteList.description"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "zip",
      headerName: t("SiteList.zipCode"),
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
            <Tooltip title={t("common.edit")}>
              <IconButton>
                <EditIcon
                  onClick={() => {
                    setSiteOpen(true);
                    setSiteId(params.row.siteId);
                    setSiteName(params.row.siteName);
                    setSiteStreet1(params.row.street1);
                    setSiteStreet2(params.row.street2);
                    setSiteCity(params.row.city);
                    setSiteCountry(params.row.country);
                    setSiteState(params.row.state);
                    setSiteZipCode(params.row.zip);
                    setSiteDescription(params.row.description);
                    setSiteContactEmail(params.row.contactEmail);
                    setSiteContactPhone(params.row.contactPhone);
                    setSiteContactName(params.row.contactName);
                    setDefaultType(params.row.type);
                    setIsUpdate(true);
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteCity: "",
                      siteId: "",
                      siteCountry: "",
                      siteDescription: "",
                      siteName: "",
                      siteState: "",
                      siteStreet1: "",
                      siteStreet2: "",
                      // siteType: "",
                      siteZipCode: "",
                      siteContactEmail: "",
                      siteContactName: "",
                      siteContactPhone: "",
                    }));
                  }}
                />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid item>
            <Tooltip title={t("common.delete")}>
              <IconButton
                onClick={() => {
                  setSiteId(params.row.siteId);
                  setOpenDeleteDialog(true);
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
  useEffect(() => {
    const getOrganizationData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}org/${params.params.id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setName(data.organization[0].name);
            setOrganizationId(data.organization[0].organizationId);
            setAlias(data.organization[0].alias);
            setSecurityLevel(data.organization[0].securityLevel);
            setCity(data.organization[0].city);
            setState(data.organization[0].state);
            setCountry(data.organization[0].country);
            setPhone(data.organization[0].phone || "");
            setContactEmail(data.organization[0].contactEmail);
            setContactName(data.organization[0].contactName);
            setWebsite(data.organization[0].website);
            setDescription(data.organization[0].description);
            setOrganizationType(data.organization[0].type);
            data.organization[0].type == "built-in" ||
              data.organization[0].type == "Security Group"
              ? setIsEditable(true)
              : setIsEditable(false);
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
    getOrganizationData();
  }, [router, params.params.id]);

  const handleAddSite = async () => {
    if (!validateSiteFields()) {
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}sites/addsitewithorgid`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({
            siteId: siteId,
            siteName: siteName,
            street1: siteStreet1,
            street2: siteStreet2,
            city: siteCity,
            state: siteState,
            country: siteCountry,
            type: defaultType,
            ownerOrgId: organizationId,
            description: siteDescription,
            zip: siteZipCode,
            contactName: siteContactName,
            contactEmail: siteContactEmail,
            contactPhone: siteContactPhone,
          }),
        });
        if (response.ok) {
          setSiteOpen(false);
          setSiteSnackbar(true);
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occured");
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
    }
  };

  const handleUpdateSite = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}sites/edit/${siteId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          method: "PUT",
          body: JSON.stringify({
            siteName: siteName,
            street1: siteStreet1,
            street2: siteStreet2,
            city: siteCity,
            state: siteState,
            country: siteCountry,
            type: defaultType,
            ownerOrgId: organizationId,
            description: siteDescription,
            zip: siteZipCode,
            contactName: siteContactName,
            contactPhone: siteContactPhone,
            contactEmail: siteContactEmail,
          }),
        });
        if (response.ok) {
          setSiteOpen(false);
          setIsUpdate(false);
          setSiteSnackbar(true);
          setSiteUpdateSnackbar(true);
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occured");
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
    }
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

  const validateSiteFields = () => {
    const newErrors: any = {};
    let isValid = true;
    if (!siteId.trim()) {
      newErrors.siteId = "siteId is required";
      isValid = false;
    }
    if (!siteName.trim()) {
      newErrors.siteName = "Site name is required";
      isValid = false;
    }
    if (!siteCity.trim()) {
      newErrors.siteCity = "Site city is required";
      isValid = false;
    }
    if (!siteState.trim()) {
      newErrors.siteState = "Site state is required";
      isValid = false;
    }
    if (!siteCountry.trim()) {
      newErrors.siteCountry = "Site country is required";
      isValid = false;
    }
    if (!siteContactName.trim()) {
      newErrors.siteContactName = "Site contact phone is required";
      isValid = false;
    }
    if (!siteContactEmail.trim()) {
      newErrors.siteContactEmail = "Site contact email is required";
      isValid = false;
    }
    if (!siteContactPhone.trim()) {
      newErrors.siteContactPhone = "Site contact phone is required";
      isValid = false;
    }
    setSiteErrors(newErrors);
    return isValid;
  };

  const handleDuplicateId = async (): Promise<void> => {
    if (!siteId.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        siteId: "Site Id is required",
      }));
    }

    setIsApiCalled(false);
    if (siteId !== "") {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}sites/verifyid/${siteId}`, {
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

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={()=>{}} hasPreference={false}/>;
  }; 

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

  const updateOrganizationData = async () => {
    if (!validateFields()) {
      return;
    }
    const organizationData = {
      organizationId,
      name,
      alias,
      organizationType: organizationType,
      securityLevel,
      city,
      state,
      country,
      phone,
      description,
      website,
      contactEmail,
      contactName,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}org/edit/${organizationId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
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
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleSitesInputType = (event: any, value: any) => {
    setDefaultType(value);
  };

  const handleConfirmDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      const response = await fetch(`${baseUrl}sites/${siteId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "DELETE",
      });
      if (response.ok) {
        setOpenDeleteDialog(false);
        setOpenDeleteSnackbar(true);
        setSiteId("");
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await response.json();
        setErrorMessage(errorData.error || "An error occured");
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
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
            setOrganizationTypeList(data.orgTypes);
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

  useEffect(() => {
    const getUsersListWithOrganizationFilter = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}user/list?organizationid=${organizationId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setUsersWithOrganizationFilter(data.alluserlist);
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
    getUsersListWithOrganizationFilter();
  }, [router, organizationId, triggerUserListUpdate]);

  useEffect(() => {
    const getUsersListWithExcludingOrganization = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}user/list?excludeorgid=${organizationId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setUsersExcludingOrg(data.alluserlist);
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
    getUsersListWithExcludingOrganization();
  }, [router, organizationId]);

  useEffect(() => {
    setPermission(checkPermission("users", "full"));
  }, []);

  useEffect(() => {
    const getSitesByOrgId = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        } else {
          const response = await fetch(
            `${baseUrl}sites/org/${organizationId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );
          if (response.ok) {
            const data = await response.json();
            setSitesList(data.sites);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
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
    if (!siteOpen || !openDeleteDialog) {
      if (organizationId) {
        getSitesByOrgId();
      }
    }
  }, [organizationId, siteOpen, openDeleteDialog, router]);

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const assignUser = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}org/users/${organizationId}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(selectedUsers),
        });
        if (response.ok) {
          setLoading(false);
          setOpenAssignedSnackbar(true);
          setTriggerUserListUpdate((prev) => !prev);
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

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleSiteOpen = () => {
    setSiteId("");
    setSiteCity("");
    setSiteCountry("");
    setSiteDescription("");
    setSiteState("");
    setSiteStreet1("");
    setSiteStreet2("");
    setSiteZipCode("");
    setDefaultType("");
    setSiteName("");
    setSiteContactName("");
    setSiteContactEmail("");
    setSiteContactPhone("");
    setSiteOpen(true);
    setIsUpdate(false);
    setIsApiCalled(false);
  };

  

  const handleClose = () => {
    setOpen(false);
    setSiteOpen(false);
    setSiteErrors({
      siteName: "",
      siteStreet1: "",
      siteStreet2: "",
      siteCity: "",
      siteState: "",
      siteCountry: "",
      siteId: "",
      siteDescription: "",
      siteZipCode: "",
      siteContactName: "",
      siteContactPhone: "",
      siteContactEmail: "",
    });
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
            {t("organization.editOrganization")}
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
            id="organizationId"
            size="small"
            className="readonly"
            label={`${t("organization.organizationId")}*`}
            fullWidth
            inputProps={{ readOnly: true }}
            value={organizationId}
            onChange={(e) => setOrganizationId(e.target.value)}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            className={isEditable ? "readonly" : ""}
            id="name"
            size="small"
            label={`${t("organization.name")}*`}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            className={isEditable ? "readonly" : ""}
            label={t("organization.alias")}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            // onBlur={() => {
            //   if (!alias.trim()) {
            //     setErrors((prevErrors) => ({
            //       ...prevErrors,
            //       alias: "Alias is required",
            //     }));
            //   }
            // }}
          />
        </Grid>
        <Grid item xs={4}>
          <FormControl
            fullWidth
            margin="dense"
            size="small"
            error={Boolean(errors.organizationType)}
          >
            <InputLabel id="securityLevel-label">
              {`${t("organization.organizationType")}*`}
            </InputLabel>
            <Select
              labelId="organizationType-label"
              id="organizationType"
              value={organizationType}
              className={isEditable ? "readonly" : ""}
              inputProps={{ readOnly: isEditable }}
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
              {isEditable
                ? organizationTypeList.map((orgType) => (
                    <MenuItem
                      key={orgType.organizationType}
                      value={orgType.organizationType}
                    >
                      {orgType.organizationType}
                    </MenuItem>
                  ))
                : organizationTypeList
                    .filter(
                      (org) =>
                        org.organizationType !== "Security Group" &&
                        org.organizationType !== "built-in"
                    )
                    .map((orgType) => (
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
              className={isEditable ? "readonly" : ""}
              onChange={(e) => setSecurityLevel(e.target.value)}
              label={t("organization.securityLevel")}
              inputProps={{ readOnly: isEditable }}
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
            className={isEditable ? "readonly" : ""}
            inputProps={{ readOnly: isEditable }}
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
            // onBlur={() => {
            //   if (!city.trim()) {
            //     setErrors((prevErrors) => ({
            //       ...prevErrors,
            //       city: "City is required",
            //     }));
            //   }
            // }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="state"
            size="small"
            label={t("organization.state")}
            fullWidth
            className={isEditable ? "readonly" : ""}
            inputProps={{ readOnly: isEditable }}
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
            // onBlur={() => {
            //   if (!state.trim()) {
            //     setErrors((prevErrors) => ({
            //       ...prevErrors,
            //       state: "State is required",
            //     }));
            //   }
            // }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="country"
            size="small"
            className={isEditable ? "readonly" : ""}
            label={t("organization.country")}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            // onBlur={() => {
            //   if (!country.trim()) {
            //     setErrors((prevErrors) => ({
            //       ...prevErrors,
            //       country: "Country is required",
            //     }));
            //   }
            // }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="phone"
            className={isEditable ? "readonly" : ""}
            size="small"
            label={t("organization.phone")}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            className={isEditable ? "readonly" : ""}
            label={t("organization.contactEmail")}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            className={isEditable ? "readonly" : ""}
            label={t("organization.contactName")}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            // onBlur={() => {
            //   if (!contactName.trim()) {
            //     setErrors((prevErrors) => ({
            //       ...prevErrors,
            //       contactName: "Contact Name is required",
            //     }));
            //   }
            // }}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            margin="dense"
            size="small"
            id="website"
            className={isEditable ? "readonly" : ""}
            label={t("organization.website")}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            className={isEditable ? "readonly" : ""}
            label={t("organization.description")}
            fullWidth
            inputProps={{ readOnly: isEditable }}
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
            // onBlur={() => {
            //   if (!description.trim()) {
            //     setErrors((prevErrors) => ({
            //       ...prevErrors,
            //       description: "Description is required",
            //     }));
            //   }
            // }}
          />
        </Grid>
      </Grid>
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
          // color="primary"
          // variant="contained"
          className="updateButton"
          onClick={updateOrganizationData}
        >
          {t("users.update")}
        </Button>
      </DialogActions>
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
              <Tab
                label={t("organization.SitesLocations")}
                value="Sites/Location"
              />
              <Tab label={t("organization.users")} value="Users" />
            </TabList>
          </Box>
          <TabPanel value="Users">
            <div style={{ height: 400, width: "100%", marginTop: "1rem" }}>
              <div style={{ marginTop: "1rem" }}>
                <Typography variant="h4" gutterBottom>
                  User Details
                </Typography>
                <DataGrid
                  rows={usersWithOrganizationFilter}
                  columns={userListColumns}
                  columnHeaderHeight={40}
                  rowHeight={40}
                  getRowId={(row: any) => row.userid}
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
          <TabPanel value="Sites/Location">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={handleSiteOpen}
            >
              {t("SiteList.addsiteToOrganization")}
            </Button>
            <div style={{ height: 400, width: "100%", marginTop: "1rem" }}>
              <div style={{ marginTop: "1rem" }}>
                {/* <Typography variant="h4" gutterBottom>User Details</Typography> */}
                <DataGrid
                  rows={sitelist}
                  columns={siteListColumns}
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
        </TabContext>
      </Box>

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
          {"Organization updated Successfully"}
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
          {"User Assigned Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={siteSnackBar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Site Added Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={siteUpdateSnackBar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Site Updated Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openDeleteSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Site Deleted Successfully"}
        </Alert>
      </Snackbar>

      <Dialog open={open} onClose={handleClose} fullWidth={true} maxWidth="lg">
        <DialogTitle>Select User for the Organization</DialogTitle>
        <DialogContent>
          <div style={{ height: 390, width: "auto" }}>
            <DataGrid
              checkboxSelection
              rows={usersExcludingOrg}
              getRowId={(row: any) => row.userid}
              columns={userListColumns}
              onRowSelectionModelChange={handleSelectionChange}
            />
          </div>
        </DialogContent>
        <DialogActions>
          {selectedUsers.length > 0 && (
            <Button
              onClick={assignUser}
              className="assignButton"
              // color="primary" variant="contained"
            >
              {t("buttons.assign")}
            </Button>
          )}
          <Button
            onClick={handleClose}
            className="cancelButton" // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={siteOpen}
        onClose={handleClose}
        fullWidth={true}
        maxWidth="lg"
      >
        <DialogTitle>
          {isUpdate
            ? "Update site of organization"
            : "Add site to organization"}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} className="actionContainer">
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
                id="siteId"
                size="small"
                label={t("SiteList.siteId")}
                value={siteId}
                fullWidth
                required
                className={isUpdate ? "readonly" : ""}
                error={Boolean(siteErrors.siteId)}
                helperText={siteErrors.siteId}
                onChange={(e) => {
                  const newSiteId = e.target.value;
                  setSiteId(newSiteId);
                  if (siteErrors.siteId) {
                    if (newSiteId.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteId: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!isUpdate) {
                    handleDuplicateId();
                  }
                  if (!siteId.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteId: "siteId is required",
                    }));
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
                  readOnly: isUpdate,
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteName"
                size="small"
                label={t("SiteList.siteName")}
                fullWidth
                required
                value={siteName}
                error={Boolean(siteErrors.siteName)}
                helperText={siteErrors.siteName}
                onChange={(e) => {
                  const newSiteName = e.target.value;
                  setSiteName(newSiteName);
                  if (siteErrors.siteName) {
                    if (newSiteName.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteName: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!siteName.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteName: "siteName is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteStreet1"
                size="small"
                label={t("SiteList.street1")}
                fullWidth
                value={siteStreet1}
                onChange={(e) => {
                  const newStreetName = e.target.value;
                  setSiteStreet1(newStreetName);
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteStreet2"
                size="small"
                label={t("SiteList.street2")}
                fullWidth
                value={siteStreet2}
                onChange={(e) => {
                  const newStreetName = e.target.value;
                  setSiteStreet2(newStreetName);
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteCity"
                size="small"
                label={t("SiteList.city")}
                fullWidth
                required
                value={siteCity}
                error={Boolean(siteErrors.siteCity)}
                helperText={siteErrors.siteCity}
                onChange={(e) => {
                  const newSiteCity = e.target.value;
                  setSiteCity(newSiteCity);
                  if (siteErrors.siteCity) {
                    if (newSiteCity.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteCity: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!siteCity.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteCity: "Site City is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteState"
                size="small"
                label={t("SiteList.state")}
                fullWidth
                required
                value={siteState}
                error={Boolean(siteErrors.siteState)}
                helperText={siteErrors.siteState}
                onChange={(e) => {
                  const newSiteState = e.target.value;
                  setSiteState(newSiteState);
                  if (siteErrors.siteState) {
                    if (newSiteState.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteState: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!siteState.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteState: "Site State is required",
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
                label={t("SiteList.country")}
                fullWidth
                required
                value={siteCountry}
                error={Boolean(siteErrors.siteCountry)}
                helperText={siteErrors.siteCountry}
                onChange={(e) => {
                  const newsiteCountry = e.target.value;
                  setSiteCountry(newsiteCountry);
                  if (siteErrors.siteCountry) {
                    if (newsiteCountry.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteCountry: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!siteCountry.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteCountry: "Site Country is required",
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
                label={t("SiteList.description")}
                fullWidth
                value={siteDescription}
                error={Boolean(siteErrors.siteDescription)}
                helperText={siteErrors.siteDescription}
                onChange={(e) => {
                  const newsiteDescription = e.target.value;
                  setSiteDescription(newsiteDescription);
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="alias"
                size="small"
                label={t("SiteList.zipCode")}
                fullWidth
                value={siteZipCode}
                error={Boolean(siteErrors.siteZipCode)}
                helperText={siteErrors.siteZipCode}
                onChange={(e) => {
                  const newzipCode = e.target.value;
                  setSiteZipCode(newzipCode);
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteContactName"
                size="small"
                label={t("organization.contactName")}
                fullWidth
                required
                value={siteContactName}
                error={Boolean(siteErrors.siteContactName)}
                helperText={siteErrors.siteContactName}
                onChange={(e) => {
                  const newSiteContactName = e.target.value;
                  setSiteContactName(newSiteContactName);
                  if (siteErrors.siteContactName) {
                    if (newSiteContactName.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteContactName: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!siteContactName.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteContactName: "Site contact name is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteContactPhone"
                size="small"
                label={t("organization.contactPhone")}
                fullWidth
                required
                value={siteContactPhone}
                error={Boolean(siteErrors.siteContactPhone)}
                helperText={siteErrors.siteContactPhone}
                onChange={(e) => {
                  const newSiteContactPhone = e.target.value;
                  setSiteContactPhone(newSiteContactPhone);
                  if (validatePhoneNumber(newSiteContactPhone)) {
                    if (newSiteContactPhone.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteContactPhone: "",
                      }));
                    }
                  } else {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteContactPhone:
                        "Invalid phone number format (e.g., +1 415 555 1234)",
                    }));
                  }
                }}
                onBlur={() => {
                  if (!siteContactPhone.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteContactPhone: "Site contact Phone is required",
                    }));
                  }
                }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="siteContactEmail"
                size="small"
                label={t("organization.contactEmail")}
                fullWidth
                required
                value={siteContactEmail}
                error={Boolean(siteErrors.siteContactEmail)}
                helperText={siteErrors.siteContactEmail}
                onChange={(e) => {
                  const newSiteContactEmail = e.target.value;
                  setSiteContactEmail(newSiteContactEmail);
                  if (siteErrors.siteContactEmail) {
                    if (newSiteContactEmail.trim()) {
                      setSiteErrors((prevErrors) => ({
                        ...prevErrors,
                        siteContactEmail: "",
                      }));
                    }
                  }
                }}
                onBlur={() => {
                  if (!siteContactEmail.trim()) {
                    setSiteErrors((prevErrors) => ({
                      ...prevErrors,
                      siteContactEmail: "Site contact Email is required",
                    }));
                  }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          {!isUpdate && (
            <Button
              onClick={handleAddSite}
              className="saveButton" // color="primary" variant="contained"
            >
              {t("buttons.add")}
            </Button>
          )}
          {isUpdate && (
            <Button
              onClick={handleUpdateSite}
              // color="primary"
              // variant="contained"
              className="updateButton"
            >
              {t("common.update")}
            </Button>
          )}

          <Button
            onClick={handleClose}
            className="cancelButton" // variant="outlined" size="large"
          >
            {t("common.cancel")}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this Site?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setOpenDeleteDialog(false)}
            className="cancelButton"
            // variant="outlined"
            // size="large"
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
    </div>
  );
};

export default EditOrganization;
