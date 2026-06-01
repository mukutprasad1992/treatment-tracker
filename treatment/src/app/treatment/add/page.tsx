"use client"
import React, { useEffect, useRef, useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Link from 'next/link';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/navigation';
import { CheckCircleOutline, HighlightOff, Language } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import dayjs from 'dayjs';
import { Dialog, DialogActions, DialogContent, DialogTitle, Alert, Box, CircularProgress, Autocomplete, Snackbar, Tooltip } from '@mui/material';
import { checkPermission } from '@/app/utils/utils';
import AttributeForm from '@/app/components/AttributeForm';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateTimeFormat = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;




const AddTreatment = () => {

  const [loading, setLoading] = useState(false);
  const { t, i18n } = useTranslation();
  const router = useRouter();

  const [entityAttributeList, setEntityAttributeList] = useState([])



  const [errorMessage, setErrorMessage] = useState('');
  const [errorMessagePatient, setErrorMessagePatient] = useState('');
  const [Therapylist, setTherapyList] = useState([]);
  const [sitelist, setSitesList] = useState([]);


  const [therapyId, setTherapyId] = useState<any>('');
  const [subjectId, setsubjectId] = useState('');
  const [treatmentId, settreatmentId] = useState('');
  const [patientId, setPatientId] = useState<any>(null);
  const [permission, setPermission] = useState("");

  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openSnackbarPatient, setOpenSnackbarPatient] = useState(false);

  const [isApiCalled, setIsApiCalled] = useState(false);
  const [isUniqueId, setIsUniqueId] = useState(false);

  const [isUniqueIdPatient, setIsUniqueIdPatient] = useState(false);
  const [isApiCalledPatient, setIsApiCalledPatient] = useState(false);

  const [open, setOpen] = useState(false);

  const [newpatientId, setNewPatientId] = useState<any>("");
  const [firstname, setFirstname] = useState<any>("");
  const [lastname, setLastname] = useState<any>("");
  const [birthday, setBirthdayDate] = useState<any>("");
  const [medicalId, setMedicalId] = useState<any>("");
  const [orgId, setOrgId] = useState<any>("");

  const [patientlist, setPatientList] = useState<any[]>([]);
  const [LabelList, setLabelList] = useState<any[]>([]);
  const [labels, setLabels] = useState<any>({});
  const [HCPList, setHCPList] = useState<any>([]);
  const [allLabels, setAllLabels] = useState<any>([]);
  const [isPatientIdEnable, setIsPatientIdEnable] = useState<any>(true);
  const [HCPOrganizationId, setHCPOrganizationId] = useState<any>(null);
  const attributeFormRef = useRef<any>(null);
  const [formDataArray, setFormDataArray] = useState<any[]>([]);

  const [isRequired, setIsRequired] = useState<any>(false);
  const [errors, setErrors] = useState({
    treatmentId: "",
    therapyId: "",
    HCPOrganizationId: "",
    subjectId: "",
    patientId: "",
    newpatientId: "",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const userData = localStorage.getItem("user"); // Get date string from local storage
      if (userData) {
        const parsedData = JSON.parse(userData); // Parse it into a Date object
        setOrgId(parsedData?.organizationId);
      }
    }
  }, []);
  const handleHCPOrganizationIdChange = (event: any, value: any) => {
    const list = HCPList.find((list: any) => list.organizationId == value);
    setHCPOrganizationId(list?.organizationId ? list : value);

    if (errors.HCPOrganizationId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          HCPOrganizationId: "",
        }));
      }
    }
  };

  useEffect(() => {
    const getHCPWithTherapyId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}therapy/HCP/${therapyId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setHCPList(data.HCPList);
            if (data.HCPList && data.HCPList.length > 0) {
              // setHCPOrganizationId(data.HCPList[0]);
              handleHCPOrganizationIdChange(null, data.HCPList[0]);
            }
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    // const getLabelByTherapyId = async () => {
    //   try {
    //     const token = localStorage.getItem("token");
    //     if (!token) {
    //       router.push("/login");
    //     } else {
    //       setLoading(true);

    //       const url = `${baseUrl}label/therapy/${therapyId}?language=${i18n.language}`;
    //       const response = await fetch(url, {
    //         headers: {
    //           Authorization: `Bearer ${token}`,
    //         },
    //         method: "GET",
    //       });

    //       if (response.ok) {
    //         setLoading(false);
    //         const data = await response.json();
    //         setAllLabels(data?.labels);
    //         const defaultLabels: any = t("Treatment", { returnObjects: true });
    //         const updatedLabels: any = {};

    //         data?.labels?.forEach((label: any) => {
    //           if (!label.defaultLabel) {
    //             label.defaultLabel = t("therapySpecific."+label.key);
    //           }
    //           if (label.language === i18n.language) {
    //             updatedLabels[label.key] = label.newLabel || label.defaultLabel;
    //           } else {
    //             updatedLabels["order"] = defaultLabels["order"];
    //           }
    //         });
    //         console.log(updatedLabels);

    //         setLabels(updatedLabels);
    //       } else if (response.status === 401) {
    //         setLoading(false);
    //         router.push("/login");
    //       } else {
    //         const errorData = await response.json();
    //         setErrorMessage(errorData.error || "An error occured");
    //         setLoading(false);
    //         console.error("Failed to fetch roles:", response.statusText);
    //       }
    //     }
    //   } catch (error) {
    //     setLoading(false);
    //     console.error("An error occurred:", error);
    //   }
    // };
    if (therapyId) {
      // getLabelByTherapyId();
      getHCPWithTherapyId();
    }
  }, [router, therapyId]);
  useEffect(() => {
    const getEntityAttributeList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url =
            `${baseUrl}therapy/attributeExtension/${therapyId}/Treatment`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            console.log(data);

            if (data?.attributeExtension?.length) {
              setEntityAttributeList(data?.attributeExtension);
            }


          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            // setErrorMessage(errorData.message || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        // setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (therapyId) {
      getEntityAttributeList()
    }

  }, [router, therapyId]);


  useEffect(() => {
    setPermission(checkPermission("tt_onboard", "full"));
  }, []);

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
            setTherapyList(data.therapylist);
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
    const getPatientList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(`${baseUrl}patient/list`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setPatientList(data.patientlist);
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
    getPatientList();
  }, [router]);

  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    // if (!treatmentId.trim()) {
    //     newErrors.treatmentId = "Treatment Id is required";
    //     isValid = false;
    // }

    if (!subjectId.trim()) {
      newErrors.subjectId = "Subject Id is required";
      isValid = false;
    }

    if (!therapyId.trim()) {
      newErrors.therapyId = "Therapy Name is required";
      isValid = false;
    }

    if (!HCPOrganizationId) {
      newErrors.siteId = "HCP ORG is required";
      isValid = false;
    }

    // if (!patientId.trim()) {
    //     newErrors.patientId = 'Patient Id is required';
    //     isValid = false;
    // }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (attributeFormRef.current?.validateForm() == 'Invalid') {
      setIsRequired(true)
      return;
    }

    if (!validateFields()) {
      return ;
    }

    const isUniqueId = await handleDuplicateId();
    if (!isUniqueId) {
      return;
    };


    const attributeExtension = await Promise.all(
      formDataArray.filter((ele: any) => ele.entityType === "Treatment").map(async (ele: any) => {
        if (ele.dataType === "Date") {
          ele.value = dayjs(ele.value).format(getDateFormat);
        } else if (ele.dataType === "DateTime") {
          ele.value = dayjs(ele.value).format(getDateTimeFormat);
        }
        return ele;
      })
    );


    const TreatmentData = {
      treatmentId,
      therapyId,
      HCPOrganizationId: HCPOrganizationId.organizationId,
      subjectId,
      patientId: patientId ? patientId : null,
      status: { step: "PatientOnboardRequest", status: 20 },
      attributeExtension
    };




    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}treatment/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(TreatmentData),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          router.push("/treatment");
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

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setOpenSnackbarPatient(false);
    setIsRequired(false)
  };

  const TherapyInputChange = async (event: any, value: any) => {
    setTherapyId(value);

    const filter: any = LabelList.filter((ele) => ele.therapyId == value);

    const getTherapyDetails: any = await Therapylist.find(
      (therapyItem: any) => therapyItem.therapyId === value
    );

    console.log("Get getTherapyDetails::", getTherapyDetails);

    if (
      getTherapyDetails &&
      getTherapyDetails.phase &&
      getTherapyDetails.phase === "Commercial"
    ) {
      setIsPatientIdEnable(true);
    } else {
      setIsPatientIdEnable(false); // Set Patient Id False If Therapy Not Commercial - TT-270
    }

    const defaultLabels: any = t("Treatment", { returnObjects: true });
    const updatedLabels: any = {};

    filter.forEach((label: any) => {
      if (label.language === i18n.language) {
        updatedLabels[label.fieldName] =
          label.overrideValue || label.fieldName;
      } else {
        updatedLabels["Treatment"] = defaultLabels["Treatment"];
      }
    });
    setLabels(updatedLabels);

    if (errors.therapyId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          therapyId: "",
        }));
      }
    }


  };

  useEffect(() => {
    //TherapyInputChange(null, therapyId);
  }, [therapyId, i18n.language]);

  const handlePatiendChange = (event: any, value: any) => {
    setPatientId(value);
    setsubjectId(value);
    if (errors.patientId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          patientId: "",
        }));
      }
    }
  };

  useEffect(() => {
    const getLabelList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const url = `${baseUrl}label/list`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            setLoading(false);
            const data = await response.json();
            setLabelList(data.allLabelList);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            setLoading(false);
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        setLoading(false);
        console.error("An error occurred:", error);
      }
    };
    getLabelList();
  }, [router]);

  useEffect(() => {
    const getLabelByTherapyId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);

          const url = `${baseUrl}label/therapy/${therapyId}?language=${i18n.language}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            setLoading(false);
            const data = await response.json();
            data?.labels?.forEach((label: any) => {
              if (!label.defaultLabel) {
                label.defaultLabel = t("therapySpecific." + label.key);
              }
            });
            setAllLabels(data?.labels)
          } else if (response.status === 401) {
            setLoading(false);
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            setLoading(false);
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setLoading(false);
        console.error("An error occurred:", error);
      }
    };
    if (therapyId) {
      getLabelByTherapyId();
    }
    // After Language Change
  }, [router, i18n.language, therapyId]);

  const handleDuplicateId = async (): Promise<boolean> => {
    if (treatmentId.trim() == "") {
      return true;
    }
    // if (!treatmentId.trim()) {
    //     setErrors((prevErrors) => ({
    //         ...prevErrors,
    //         treatmentId: 'Treatment Id is required',
    //     }));
    //     return false;
    // }

    setIsApiCalled(false);

    if (treatmentId !== "") {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
          return false;
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}treatment/verifyid/${treatmentId}`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          const data = await response.json();
          setLoading(false);

          if (response.ok) {
            setIsApiCalled(true);
            setIsUniqueId(!data.isDuplicate);
            return !data.isDuplicate;
          } else if (response.status === 401) {
            router.push("/login");
            return false;
          } else {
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

  const handleDuplicatePatientId = async (): Promise<boolean> => {
    if (!newpatientId.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        newPatientId: "PatientId Id is required",
      }));
    }

    setIsApiCalledPatient(false);

    if (newpatientId !== "") {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}patient/verifyid/${newpatientId}`,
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
            setIsApiCalledPatient(true);
            setIsUniqueIdPatient(!data.isDuplicate);
            setLoading(false);
            return !data.isDuplicate;
          } else if (response.status === 401) {
            router.push("/login");
            return false;
          } else {
            setLoading(false);
            setIsApiCalledPatient(true);
            const errorData = await response.json();
            setErrorMessagePatient(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
            return false;
          }
        }
      } catch (error: any) {
        setLoading(false);
        setIsApiCalledPatient(true);
        setErrorMessagePatient(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
        return false;
      }
    }
    return false;
  };

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    resetForm();
  };

  const validatePatientFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!newpatientId.trim()) {
      newErrors.newpatientId = "Patient Id is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const savePatient = async () => {
    if (!validatePatientFields()) {
      return;
    }
    const isUniqueId = await handleDuplicatePatientId();
    if (!isUniqueId) {
      return;
    }
    let formattedStartDate;
    if (!birthday) {
      formattedStartDate = "";
    } else {
      const BirthdayDateObj = dayjs(birthday);
      const startMonth = String(BirthdayDateObj.month() + 1).padStart(2, "0");
      const startDay = String(BirthdayDateObj.date()).padStart(2, "0");
      const startYear = BirthdayDateObj.year();
      formattedStartDate = `${startYear}-${startMonth}-${startDay}`;
    }
    const PatientData = {
      patientId: newpatientId,
      firstname,
      lastname,
      birthday: formattedStartDate,
      medicalId,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}patient/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(PatientData),
        });

        if (response.ok) {
          setPatientList((prevList: any[]) => [...prevList, PatientData]);
          setPatientId(PatientData.patientId);
          setOpenSnackbarPatient(true);
          setLoading(false);
          setOpen(false);
          resetForm();
          router.push("/treatment/add");
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setErrorMessagePatient(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessagePatient(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
      resetForm();
    }
  };

  const resetForm = () => {
    setNewPatientId("");
    setFirstname("");
    setLastname("");
    setBirthdayDate("");
    setMedicalId("");
    setErrorMessagePatient("");
  };

  const handleFormDataChange = (updatedField: any) => {
    setFormDataArray((prevData) => {
      const existingFieldIndex = prevData.findIndex(
        (field) => field.attributeDefId === updatedField.attributeDefId
      );

      if (existingFieldIndex !== -1) {
        // If the field with the same attributeDefId already exists, update it
        const updatedData = [...prevData];
        updatedData[existingFieldIndex] = updatedField;
        return updatedData;
      } else {
        // Otherwise, add the new field
        return [...prevData, updatedField];
      }
    });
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

      <Grid container spacing={2} className="actionContainer" sx={{ pb: 3 }}>
        <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            {t("Treatment.addtreatment")}
          </Typography>
        </Grid>

        {errorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{errorMessage}</Alert>
            </Box>
          </Grid>
        )}

        <Grid item xs={12}>
          <Grid item xs={4}>
            <TextField
              style={{ width: "97%" }}
              margin="dense"
              id="treatmentId"
              size="small"
              label={labels?.["treatmentId"] || t("Treatment.treatmentId")}
              fullWidth
              value={treatmentId}
              error={Boolean(errors.treatmentId)}
              helperText={errors.treatmentId}
              onBlur={handleDuplicateId}
              onChange={(e) => {
                const newtreatmentId = e.target.value;
                settreatmentId(newtreatmentId);
                // Check for spaces between words
                if (/\s/.test(newtreatmentId)) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    treatmentId: t("Space is not allowed in treatment Id"), // You can customize the message or use a translation key
                  }));
                } else if (errors.therapyId) {
                  if (newtreatmentId.trim()) {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      treatmentId: "",
                    }));
                  }
                }
              }}
              InputProps={{
                endAdornment:
                  treatmentId && isApiCalled ? (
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
          <Typography sx={{ color: "green", fontSize: "small" }}>
            {t("common.info.autoID_generation_explanation")}
          </Typography>
        </Grid>

        <Grid item xs={4} style={{ marginTop: "7px" }}>
          <Autocomplete
            id="therapyId"
            options={Therapylist}
            getOptionLabel={(option) => option.name} // Show Only Name And Change In RenderOption
            renderOption={(props, option) => (
              <li {...props} key={option.therapyId}>
                {option.name} {/* Show only the name */}
              </li>
            )}
            fullWidth
            autoHighlight
            value={therapyId?.therapyId}
            onChange={(event, newValue) =>
              TherapyInputChange(event, newValue ? newValue.therapyId : "")
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label={
                  (labels?.["TherapyName"] || t("Treatment.TherapyName")) +
                  " *"
                }
                error={Boolean(errors.therapyId)}
                helperText={errors.therapyId}
              />
            )}
            onBlur={() => {
              if (!therapyId) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  therapyId: "Therapy Name is required",
                }));
              } else {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  therapyId: "",
                }));
              }
            }}
          />
        </Grid>

        <Grid item xs={4} style={{ marginTop: "7px" }}>
          <Autocomplete
            id="organizationId"
            options={HCPList}
            getOptionLabel={(option) => option?.name || ""}
            fullWidth
            autoHighlight
            value={HCPOrganizationId || null}
            onChange={(event, newValue) =>
              handleHCPOrganizationIdChange(
                event,
                newValue ? newValue.organizationId : ""
              )
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label={labels?.["HCPOrg"] || t("Treatment.HCPOrg") + " *"}
                error={Boolean(errors.HCPOrganizationId)}
                helperText={errors.HCPOrganizationId}
              />
            )}
          />
        </Grid>



        {isPatientIdEnable ? (
          <Grid item xs={2} style={{ marginTop: "7px" }}>
            <Autocomplete
              id="patientId"
              options={patientlist}
              getOptionLabel={(option) => option.patientId}
              fullWidth
              autoHighlight
              value={patientId?.patientId}
              onChange={(event, newValue) =>
                handlePatiendChange(event, newValue ? newValue.patientId : "")
              }
              noOptionsText={
                <div>
                  No options found.{" "}
                  {permission === "full" && (
                    <Button onClick={handleOpen}>Add New</Button>
                  )}
                </div>
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={labels?.["patientId"] || t("Treatment.patientId")}
                  error={Boolean(errors.patientId)}
                  helperText={errors.patientId}
                />
              )}
            // onBlur={() => {
            //     if (!patientId) {
            //         setErrors((prevErrors) => ({
            //             ...prevErrors,
            //             patientId: 'Patient Id is required',
            //         }));
            //     } else {
            //         setErrors((prevErrors) => ({
            //             ...prevErrors,
            //             patientId: '',
            //         }));
            //     }
            // }}
            />
          </Grid>
        ) : null}

        <Grid item xs={2}>
          <TextField
            margin="dense"
            id="subjectId"
            size="small"
            label={(labels?.["subjectId"] || t("Treatment.subjectId")) + " *"}
            fullWidth
            value={subjectId}
            error={Boolean(errors.subjectId)}
            helperText={errors.subjectId}
            onChange={(e) => {
              const newsubjectId = e.target.value;
              setsubjectId(newsubjectId);
              if (errors.subjectId) {
                if (newsubjectId.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    subjectId: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!subjectId.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  subjectId: "SubjectId is required",
                }));
              }
            }}
          />
        </Grid>
        {allLabels.length > 0 && entityAttributeList.map((field: any, index: number) => (
          <Grid item xs={4} key={index}>
            <AttributeForm
              ref={attributeFormRef}
              fields={[field]}
              onFormDataChange={handleFormDataChange}
              entityAttributeList={entityAttributeList}
              labels={labels}
              allLabels={allLabels} />
          </Grid>
        ))}
      </Grid>

      <div>
        <DialogActions>
          <Link href={"/treatment"}>
            <Button
              className='cancelButton'
            // variant="outlined" size="large"
            >
              {t("users.cancel")}
            </Button>
          </Link>

          <Button
            // variant="contained"
            // color="primary"
            // size="large"
            className='saveButton'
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
          {"Treatment added Successfully"}
        </Alert>
      </Snackbar>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth={true}
        maxWidth="md"
      >
        <DialogTitle>Add New Patient</DialogTitle>

        {errorMessagePatient && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block" ml={3}>
              <Alert severity="error">{errorMessagePatient}</Alert>
            </Box>
          </Grid>
        )}

        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="newpatientId"
                size="small"
                label={t("Treatment.patientId")}
                fullWidth
                value={newpatientId}
                error={Boolean(errors.newpatientId)}
                helperText={errors.newpatientId}
                onBlur={handleDuplicatePatientId}
                onChange={(e) => {
                  const newPatientIds = e.target.value;
                  setNewPatientId(newPatientIds);
                  if (errors.newpatientId) {
                    if (newpatientId.trim()) {
                      setErrors((prevErrors) => ({
                        ...prevErrors,
                        newpatientId: "",
                      }));
                    }
                  }
                }}
                InputProps={{
                  endAdornment:
                    newpatientId && isApiCalledPatient ? (
                      isUniqueIdPatient ? (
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
                id="firstname"
                size="small"
                label={t("Patient.firstname")}
                fullWidth
                value={firstname}
                onChange={(e) => {
                  const newfirstname = e.target.value;
                  setFirstname(newfirstname);
                }}
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="lastname"
                size="small"
                label={t("Patient.lastname")}
                fullWidth
                value={lastname}
                onChange={(e) => {
                  const newLastname = e.target.value;
                  setLastname(newLastname);
                }}
              />
            </Grid>

            <Grid item xs={3}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DemoContainer components={["DatePicker"]}>
                  <DatePicker
                    label={t("Patient.birthday")}
                    value={birthday ? dayjs(birthday) : null}
                    format="DD/MM/YYYY"
                    onChange={(newValue: any) => setBirthdayDate(newValue)}
                  />
                </DemoContainer>
              </LocalizationProvider>
            </Grid>

            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="medicalId"
                size="small"
                label={t("Patient.medicalId")}
                fullWidth
                value={medicalId}
                onChange={(e) => {
                  const newmedicalId = e.target.value;
                  setMedicalId(newmedicalId);
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color="secondary" variant="contained">
            {t("common.cancel")}
          </Button>
          <Button color="primary" variant="contained" onClick={savePatient}>
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={openSnackbarPatient}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Patient added Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={isRequired} autoHideDuration={3000}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        onClose={handleCloseSnackbar}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={handleCloseSnackbar}
        >
          {"Please fill out all required fields!"}
        </Alert>
      </Snackbar>
    </div>
  );


}

export default AddTreatment;