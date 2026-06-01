"use client";
import "jspdf-autotable";
import * as React from "react";
import { createTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import { jsPDF } from "jspdf";
import {
  Alert,
  Autocomplete,
  Button,
  CircularProgress,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dateTimezoneFormat } from "../utils/utils";
import { useTranslation } from "next-i18next";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const languages = [
  {
      name: "English",
      value: "en",
  },
  {
      name: "German",
      value: "de",
  },
  {
      name: "French",
      value: "fr",
  },
];

export default function GetCOIReport() {
  const { t, i18n } = useTranslation();
  const [allLabels, setAllLabels] = useState<any>([]);
  const [labels, setLabels] = useState<any>({});
  const getAllReportField: any = {
    treatmentId: t("coi-coc.treatmentId"),
    therapyId: t("coi-coc.therapyId"),
    coiNumber: t("coi-coc.coiNumber"),
    patientId: t("coi-coc.patientId"),
    subjectId: t("coi-coc.subjectId"),
    sampleId: t("coi-coc.sampleId"),
    sampleType: t("coi-coc.sampleType"),
    collectionSiteId: t("coi-coc.collectionSiteId"),
    "Collection Location": t("coi-coc.collectionLocation"),
    scheduleCollectionDate: t("coi-coc.scheduleCollectionDate"),
    Sample_Shipment_Pickup_Location_Id: t(
      "coi-coc.sampleShipmentPickupLocationId"
    ),
    Sample_Shipment_Pickup_Location: t("coi-coc.sampleShipmentPickupLocation"),
    Sample_Schedule_Pickup_Date: t("coi-coc.sampleSchedulePickupDate"),
    Sample_Delivery_Location_Id: t("coi-coc.sampleDeliveryLocationId"),
    Sample_Delivery_Location: t("coi-coc.sampleDeliveryLocation"),
    Sample_Schedule_Delivery_Date: t("coi-coc.sampleScheduleDeliveryDate"),
    batchId: t("coi-coc.batchId"),
    manufacturer: t("coi-coc.manufacturer"),
    productReadyDate: t("coi-coc.productReadyDate"),
    Product_Shipment_Pickup_Location_Id: t(
      "coi-coc.productShipmentPickupLocationId"
    ),
    Product_Shipment_Pickup_Location: t(
      "coi-coc.productShipmentPickupLocation"
    ),
    Product_Schedule_Pickup_Date: t("coi-coc.productSchedulePickupDate"),
    Product_Delivery_Location_Id: t("coi-coc.productDeliveryLocationId"),
    Product_Delivery_Location: t("coi-coc.productDeliveryLocation"),
    Product_Schedule_Delivery_Date: t("coi-coc.productScheduleDeliveryDate"),
  };
  const router = useRouter();
  const [language, setLanguage] = useState<any>(languages[0]);
  const [open, setOpen] = React.useState(true);
  const [therapyId, setTherapyId] = useState<any>("");
  const [patientId, setPatientId] = useState<any>("");
  const [patientList, setPatientList] = useState<any[]>([]);
  const [subjectId, setSubjectId] = useState<any>("");
  const [subjectList, setSubjectList] = useState<any[]>([]);
  const [coiNumber, setCoiNumber] = useState<any>("");
  const [coiNumberList, setCoiNumberList] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [coiReportList, setCoiReportList] = useState<any>();
  const [therapyList, setTherapyList] = useState([]);
  const [noRecordFound, setNoRecordFound] = useState("");
  const [isPatientIdEnable, setIsPatientIdEnable] = useState(true);
  const [errors, setErrors] = useState({
    therapyId: "",
    patientId: "",
    coiNumber: "",
    subjectId: "",
  });
  const toggleDrawer = () => {
    setOpen(!open);
  };

  useEffect(() => {
    const getTherapyList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}access-requests`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setTherapyList(data.therapylist);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An Error occured");
            setLoading(false);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setErrorMessage(error.error || "Failed to fetch");
      }
    };
    getTherapyList();
  }, [router]);

  useEffect(() => {
    const getPatientSubjectList = async () => {
      if (therapyId) {
        try {
          const token = localStorage.getItem("token");

          if (!token) {
            router.push("/login");
            return;
          } else {
            const response = await fetch(
              `${baseUrl}patient/getTreatmentForPatientSubject/${therapyId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
                method: "GET",
              }
            );
            if (response.ok) {
              const getResponse = await response.json();
              const patientTreatmentArray =
                getResponse?.getTreatmentDetails.map((detail: any) => ({
                  patientId: detail.patientId ? detail.patientId : "",
                  treatmentId: detail.treatmentId,
                  subjectId: "",
                }));
              setPatientList(patientTreatmentArray);
              const subjectTreatmentArray =
                getResponse?.getTreatmentDetails.map((detail: any) => ({
                  subjectId: detail.subjectId ? detail.subjectId : "",
                  treatmentId: detail.treatmentId,
                  patientId: "",
                }));
              setSubjectList(subjectTreatmentArray);
              // setSitesList(data.sites);
            } else if (response.status === 401) {
              router.push("/login");
            } else {
              const errorData = await response.json();
              setErrorMessage(errorData.error || "An error occured");
              console.error("Failed to fetch roles:", response.statusText);
            }
          }
        } catch (error: any) {
          setErrorMessage(error.message || "Failed to fetch");
          console.error("An error occurred:", error);
        }
      }
    };
    if (therapyId) {
      getPatientSubjectList();
    }
  }, [router, therapyId]);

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
                    setAllLabels(data?.labels)
                    const defaultLabels: any = t("Treatment", { returnObjects: true });
                    const updatedLabels: any = {};

                    data?.labels?.forEach((label: any) => {
                        if (!label.defaultLabel) {
                            label.defaultLabel = t("therapySpecific."+label.key, {lng: language.value});
                        }
                        if (label.language === i18n.language) {
                            updatedLabels[label.key] = label.newLabel || label.defaultLabel;
                        } else {
                            updatedLabels["treatment"] = defaultLabels["treatment"];
                        }
                    });
                   
                   setLabels(updatedLabels);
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
            setLoading(false);
            console.error("An error occurred:", error);
        }
    };
    if (therapyId) {
        getLabelByTherapyId();
    }
    // After Language Change
}, [router, i18n.language, therapyId, t, language]);

  useEffect(() => {
    return () => {
      setCoiNumberList([]);
    };
  }, [therapyId, patientId, subjectId]);

  useEffect(() => {
    const getCoiListOfTreatment = async () => {
      setCoiNumberList([]);
      if (therapyId && (patientId || subjectId)) {
        const payloadsForCoiList = {
          therapyId: therapyId,
          patientId: patientId?.patientId ? patientId?.patientId : "",
          subjectId: subjectId?.subjectId ? subjectId?.subjectId : "",
        };
        try {
          const token = localStorage.getItem("token");

          if (!token) {
            router.push("/login");
            return;
          } else {
            const response = await fetch(
              `${baseUrl}order/getCoiNumberList/${payloadsForCoiList.therapyId}?patientId=${payloadsForCoiList.patientId}&subjectId=${payloadsForCoiList.subjectId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
                method: "GET",
              }
            );
            if (response.ok) {
              const getResponse = await response.json();
              setCoiNumberList(getResponse.coiDataList);
            } else if (response.status === 401) {
              router.push("/login");
            } else {
              const errorData = await response.json();
              setErrorMessage(errorData.error || "An error occured");
              console.error("Failed to fetch roles:", response.statusText);
            }
          }
        } catch (error: any) {
          setErrorMessage(error.message || "Failed to fetch");
          console.error("An error occurred:", error);
        }
      } else {
        setCoiNumberList([]);
      }
    };
    if (therapyId && (patientId || subjectId)) {
      getCoiListOfTreatment();
    }
  }, [router, patientId, subjectId, therapyId, coiNumber]);

  const TherapyInputChange = async (event: any, value: any) => {
    setTherapyId(value);
    setPatientId(null);
    // const filter: any = LabelList.filter((ele) => ele.therapyId == value);
    const getTherapyDetails: any = await therapyList.find(
      (therapyItem: any) => therapyItem.therapyId === value
    );
    setCoiNumber(null);
    setCoiReportList(null);
    setSubjectList([]);
    setPatientList([]);
    setCoiNumberList([]);
    if (
      getTherapyDetails &&
      getTherapyDetails.phase &&
      getTherapyDetails.phase === "Commercial"
    ) {
      setIsPatientIdEnable(true);
    } else {
      setIsPatientIdEnable(false); // Set Patient Id False If Therapy Not Commercial - TT-270
    }

    if (errors.therapyId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          therapyId: "",
        }));
      }
    }
  };

  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!therapyId.trim()) {
      newErrors.therapyId = "Therapy Name is required";
      isValid = false;
    }

    // if (!patientId.trim()) {
    //   newErrors.patientId = "Patient Id is required";
    //   isValid = false;
    // }

    if (!coiNumber) {
      newErrors.coiNumber = "Coi number is required";
      isValid = false;
    }
    setErrors(newErrors);
    return isValid;
  };

  const handleGetReport = async () => {
    if (!validateFields()) {
      return;
    }
    const reportPayload = {
      therapyId: therapyId ? therapyId : null,
      patientId: patientId?.patientId ? patientId?.patientId : null,
      subjectId: subjectId?.subjectId ? subjectId?.subjectId : null,
      coiNumber: coiNumber?.coiNumber,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}order/coiReport`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(reportPayload),
        });

        if (response.ok) {
          const data = await response.json();
          data.coiData.forEach((item:any) => {
            if (item.phase !== 'Commercial') {
                delete item.patientId;
            }
            if(item.modalitySubType == 'Allogeneic'){
              delete item.sampleId;
              delete item.sampleType;
              delete item.collectionSiteId;
              delete item.collectionLocation;
              delete item.scheduleCollectionDate;
              delete item.samplePickUpLocation;
              delete item.sampleSchedulePickUpDate;
              delete item.sampleDeliveryLocation;
              delete item.sampleScheduleDeliveryDate;
            }

        });
          const getFormattedData = data?.coiData.map((item: any) => {
            // const formattedSamplePickupDate = dateTimezoneFormat(
            //   item.Sample_Schedule_Pickup_Date
            // );
            // const formattedSampleDeliveryDate = dateTimezoneFormat(
            //   item.Sample_Schedule_Delivery_Date
            // );
            const scheduleCollectionDate = dateTimezoneFormat(
              item.scheduleCollectionDate
            );
            const Product_Schedule_Pickup_Date = dateTimezoneFormat(
              item.Product_Schedule_Pickup_Date
            );
            const Product_Schedule_Delivery_Date = dateTimezoneFormat(
              item.Product_Schedule_Delivery_Date
            );
            const productReadyDate = dateTimezoneFormat(item.productReadyDate);

            return {
              ...item,
              scheduleCollectionDate: scheduleCollectionDate,
              // Sample_Schedule_Pickup_Date: formattedSamplePickupDate,
              // Sample_Schedule_Delivery_Date: formattedSampleDeliveryDate,
              // Product_Schedule_Pickup_Date: Product_Schedule_Pickup_Date,
              // Product_Schedule_Delivery_Date: Product_Schedule_Delivery_Date,
              productReadyDate: productReadyDate,
            };
          });
          

          setCoiReportList(getFormattedData[0]);
          setLoading(false);
          if (data?.coiData && data?.coiData?.length === 0) {
            setNoRecordFound("No Record Found");
          }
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

  const handlePatientChange = (event: any, value: any) => {
    setPatientId(value);
    setSubjectId(null);
    setCoiNumberList([]);
    setCoiNumber(null);
    if (errors.patientId) {
      if (value?.patientId?.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          patientId: "",
        }));
      }
    }
  };

  const handleSubjectChange = (event: any, value: any) => {
    setSubjectId(value);
    setPatientId(null);
    setCoiNumberList([]);
    setCoiNumber(null);
    if (errors.subjectId) {
      if (value?.subjectId?.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          subjectId: "",
        }));
      }
    }
  };

  const handleCOINumberChange = (event: any, value: any) => {
    // setCoiNumber({ coiNumber: value });
    setCoiNumber(value || null);
    if (errors.coiNumber) {
      if (value?.coiNumber?.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          coiNumber: "",
        }));
      }
    }
  };

  const generateCoiPDF = () => {
    const doc: any = new jsPDF();
    const getTodayDate = dateTimezoneFormat(new Date());

    // Set up initial settings
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    const coiData = [
      [t("coi-coc.chainOfIdentity"), coiReportList.coiNumber || "N/A"],
      [t("coi-coc.patientNumber"), coiReportList.patientId || "N/A"],
      [t("coi-coc.subjectId"), coiReportList.subjectId || "N/A"],
      [t("coi-coc.treatmentId"), coiReportList.treatmentId || "N/A"],
    ];

    const SampleInfoData = [
      [t("coi-coc.sampleId"), coiReportList?.sampleId || "N/A"],
      [t("coi-coc.sampleType"), coiReportList?.sampleType || "N/A"],
      [
        t("coi-coc.scheduleCollectionDate"),
        coiReportList?.scheduleCollectionDate || "N/A",
      ],
      [
        t("coi-coc.sampleShipmentPickupLocation"),
        coiReportList?.Sample_Shipment_Pickup_Location || "N/A",
      ],
      [
        t("coi-coc.sampleSchedulePickupDate"),
        coiReportList?.Sample_Schedule_Pickup_Date || "N/A",
      ],
      [
        t("coi-coc.sampleDeliveryLocation"),
        coiReportList.Sample_Delivery_Location || "N/A",
      ],
      [
        t("coi-coc.sampleScheduleDeliveryDate"),
        coiReportList.Sample_Schedule_Delivery_Date || "N/A",
      ],
    ];

    const productInfoData = [
      [t("coi-coc.batchId"), coiReportList.batchId || "N/A"],
      [
        t("coi-coc.manufacturer"),
        coiReportList.Product_Delivery_Location || "N/A",
      ],
      [t("coi-coc.productReadyDate"), coiReportList.productReadyDate || "N/A"],
      [
        t("coi-coc.productShipmentPickupLocation"),
        coiReportList.Product_Shipment_Pickup_Location || "N/A",
      ],
      [
        t("coi-coc.productSchedulePickupDate"),
        dateTimezoneFormat(coiReportList.Product_Schedule_Pickup_Date) || "N/A",
      ],
      [
        t("coi-coc.productDeliveryLocation"),
        coiReportList.Product_Delivery_Location || "N/A",
      ],
      [
        t("coi-coc.productScheduleDeliveryDate"),
        dateTimezoneFormat(coiReportList.Sample_Schedule_Delivery_Date) ||
          "N/A",
      ],
    ];

    let marginLeft = 10; // consistent left margin for both header and table
    let marginRight = 15;
    let yPosition = 10;
    const marginBottom = 10;

    function addContent() {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(t("coi-coc.coi-Report"), marginLeft, yPosition);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      const textWidth = doc.getTextWidth(
        `${t("coi-coc.date")} : ${getTodayDate}`
      );
      const xPosition = pageWidth - textWidth - marginRight;
      doc.text(`${t("coi-coc.date")} : ${getTodayDate}`, xPosition, yPosition);
      yPosition += 5;

      // Add some space below the title
      yPosition += 3;

      // Add COI Data Table
      doc.autoTable({
        startY: yPosition,
        margin: { left: marginLeft },
        body: coiData,
        theme: "grid",
        styles: {
          font: "helvetica",
          fontSize: 7,
          cellPadding: 2,
          halign: "left",
        },
        columnStyles: {
          0: { cellWidth: 80, fontSize: 8 },
          1: { cellWidth: 100 },
        },
        showHead: "everyPage",
      });

      yPosition = doc.autoTable.previous.finalY + 8;

      // Add Sample Info Data Table
      if (coiReportList.sampleId) {
        doc.setFontSize(10);
        doc.text(t("coi-coc.sampleInfo"), marginLeft, yPosition);
        yPosition += 2;
        doc.autoTable({
          startY: yPosition,
          margin: { left: marginLeft },
          body: SampleInfoData,
          theme: "grid",
          styles: {
            font: "helvetica",
            fontSize: 7,
            cellPadding: 2,
            halign: "left",
          },
          columnStyles: {
            0: { cellWidth: 80, fontSize: 8 },
            1: { cellWidth: 100 },
          },
          showHead: "everyPage",
        });

        yPosition = doc.autoTable.previous.finalY + 8;
      }
      doc.setFontSize(10);
      doc.text(t("coi-coc.productInfo"), marginLeft, yPosition);
      yPosition += 2;

      // Add Product Info Data Table
      doc.autoTable({
        startY: yPosition,
        margin: { left: marginLeft },
        body: productInfoData,
        theme: "grid",
        styles: {
          font: "helvetica",
          fontSize: 7,
          cellPadding: 2,
          halign: "left",
        },
        columnStyles: {
          0: { cellWidth: 80, fontSize: 8 },
          1: { cellWidth: 100 },
        },
        showHead: "everyPage",
      });

      const pageNumber = doc.internal.getNumberOfPages();
      const marginFromRight = 20;
      for (let i = 1; i <= pageNumber; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(
          `Page ${i} of ${pageNumber}`,
          pageWidth - marginFromRight,
          pageHeight - marginBottom
        );
      }

      // Save the PDF
      doc.save(`${coiReportList.coiNumber || "COI_Report"}.pdf`);
    }
    addContent();
  };

  return (
    <>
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
      <Grid container spacing={2} className="actionContainer" sx={{ pb: 2 }}>
        {/* <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            {t("sidebar.coi-coc")}
          </Typography>
        </Grid> */}
        <Grid xs={12}>
          {errorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"}>
                <Alert severity="error">{errorMessage}</Alert>
              </Box>
            </Grid>
          )}
        </Grid>
        <Grid
          container
          spacing={2}
          justifyContent="center"
          sx={{ mt: 4 }}
          // style={{ marginTop: "16px" }}
        >
          <Grid item xs={3}>
            <Autocomplete
              id="therapyId"
              options={therapyList}
              getOptionLabel={(option: any) => option.name}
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
                  required
                  label={t("Treatment.TherapyName")}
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

          {isPatientIdEnable ? (
            <Grid item xs={3}>
              <Autocomplete
                id="patientId"
                options={patientList}
                getOptionLabel={(option) => option.patientId}
                fullWidth
                autoHighlight
                value={patientId || null}
                onChange={(event, newValue) =>
                  handlePatientChange(event, newValue)
                }
                renderOption={(props, option, { index }) => (
                  <li {...props} key={index}>
                    {option.patientId}
                  </li>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("Treatment.patientId")}
                    error={Boolean(errors.patientId)}
                    helperText={errors.patientId}
                  />
                )}
              />
            </Grid>
          ) : (
            <Grid item xs={3}>
              <Autocomplete
                id="subjectId"
                options={subjectList}
                getOptionLabel={(option) => option.subjectId}
                renderOption={(props, option, { index }) => (
                  <li {...props} key={index}>
                    {option.subjectId}
                  </li>
                )}
                fullWidth
                autoHighlight
                value={subjectId || null}
                onChange={(event, newValue) =>
                  handleSubjectChange(event, newValue)
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("Treatment.subjectId")}
                    error={Boolean(errors.subjectId)}
                    helperText={errors.subjectId}
                  />
                )}
              />
            </Grid>
          )}
          <Grid item xs={3}>
            <Autocomplete
              id="coiNumber"
              options={coiNumberList}
              getOptionLabel={(option) => option.coiNumber}
              renderOption={(props, option, { index }) => (
                <li {...props} key={index}>
                  {option.coiNumber}
                </li>
              )}
              fullWidth
              autoHighlight
              value={coiNumber || null} // Expect full object or null
              onChange={(event, newValue) =>
                handleCOINumberChange(event, newValue)
              } // Handle full object
              renderInput={(params) => (
                <TextField
                  {...params}
                  required
                  label={t("Treatment.COINumber")}
                  error={Boolean(errors.coiNumber)}
                  helperText={errors.coiNumber}
                />
              )}
              onBlur={() => {
                if (!coiNumber) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    coiNumber: "Coi number is required",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    coiNumber: "",
                  }));
                }
              }}
            />
          </Grid>
          <Grid item xs={3}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleGetReport}
            >
              {t("coi-coc.GetReport")}
            </Button>
            {coiReportList ? (
              <Button
                variant="contained"
                color="success" // Replaced the icon for download
                sx={{ ml: 2 }}
                onClick={generateCoiPDF}
              >
                {t("buttons.pdf")}
              </Button>
            ) : null}
          </Grid>
        </Grid>
        <Grid xs={12}>
          <Divider sx={{ mt: 4 }} />
        </Grid>
        {coiReportList ? (
          <Grid container>
            <TableContainer component={Paper}>
              <Table sx={{ minWidth: 650 }} aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: "40%" }}>
                      {t("coi-coc.title")}
                    </TableCell>
                    <TableCell sx={{ width: "60%" }}>
                      {t("coi-coc.value")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Object.entries(coiReportList).map(
                    ([key, value]: [string, any], index: number) => (
                      <TableRow
                        key={`${key}-${index}`} // Combine key and index to create a unique key
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                        }}
                      >
                        <TableCell
                          component="th"
                          scope="row"
                          sx={{ width: "40%", paddingTop: 1, paddingBottom: 1 }}
                        >
                          {labels[key] || key}
                        </TableCell>
                        <TableCell
                          sx={{ width: "60%", paddingTop: 1, paddingBottom: 1 }}
                        >
                          {value || "N/A"}
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        ) : noRecordFound ? (
          <Grid
            container
            justifyContent="center"
            alignItems="center"
            direction="column"
          >
            <Typography
              variant="h6"
              color="error"
              sx={{
                mb: 2,
                p: 4,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <Alert variant="outlined" severity="error">
                {noRecordFound}
              </Alert>
            </Typography>
          </Grid>
        ) : null}
      </Grid>
    </>
  );
}
