"use client";
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
  IconButton,
  Paper,
  Link,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import OrderInfoBox from "./OrderInfoBox";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { useTranslation } from "react-i18next";
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
import dayjs from "dayjs";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import TreatmentChangeHistory from "../TreatmentChangeHistory";
import { dateTimezoneFormat } from "@/app/utils/utils";
import { useRouter } from "next/navigation";
import AttributeForm from "../AttributeForm";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const SampleCollection = ({
  treatmentId,
  journeySteps,
  orderId,
  coiNumber,
  labels,
  formEntries,
  handleUpdate,
  handleDateChange,
  sampleId,
  collectSampleErrors,
  handleInputChange1,
  validateDinChange,
  handleFieldFocus,
  validateDinConfirmationChange,
  validateDinVolumeChange,
  validateCellCountViabilityChange,
  validateCryobagIdChange,
  validateCryobagIDconfirmationChange,
  handleAddCollection,
  handleDelete,
  lastUpdatedAt,
  setFormDataArray,
  entityTypeSample,
  therapyId,
  allLabels,attributeFormRef
}: any) => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [entityAttributeList, setEntityAttributeList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);

  useEffect(() => {
    const getEntityAttributeList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}therapy/attributeExtension/${therapyId}/Sample`;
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
      getEntityAttributeList();
    }
  }, [router, therapyId]);

  //Dialog for order history for sample collection
  const handleOpenDialogForSampleCollectionHistory = () => {
    if (typeof window !== "undefined") {
      // localStorage.setItem(
      //   "auditChangeAtList",
      //   JSON.stringify(auditChangeAtList)
      // );

      // Open a new window without showing about:blank
      const newWindow = window.open(
        "", // No URL specified
        "", // No window name specified
        "width=600,height=400,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes"
      );

      if (!newWindow) {
        console.error("New window blocked. Please allow popups.");
      } else {
        // Write the content directly into the new window
        newWindow.document.write(`
          <html>
            <head><title>Change History</title></head>
            <body style="margin:0;padding:0;">
              <iframe src="${window.location.origin}/changeHistory" 
                      style="width:100%;height:100%;border:none;"></iframe>
            </body>
          </html>
        `);
        newWindow.document.close(); // Close the document to render the content
      }
    }
    // setHistoryDetails(getHistoryDetails);
    // setOpenDialogForSampleCollectionHistory(true);
  };

  const handleFormDataChange = (updatedField: any) => {
    setFormDataArray((prevData: any) => {
      const existingFieldIndex = prevData.findIndex(
        (field: any) => field.attributeDefId === updatedField.attributeDefId
      );

      if (existingFieldIndex !== -1) {
        // Update if the field exists
        const updatedData = [...prevData];
        updatedData[existingFieldIndex] = updatedField;
        return updatedData;
      } else {
        // Add new field
        return [...prevData, updatedField];
      }
    });
  };

  // const fetchChangeAtOnFilter = async () => {
  //   try {
  //     const token = localStorage.getItem("token");
  //     const responseTreatment = await fetch(
  //       `${baseUrl}audit/fetchChangeAtOnFilter/Treatment/${treatmentId}?entitySubType=Sample&entitySubId=${sampleId}&changeOn=SampleCollection`,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //         method: "GET",
  //       }
  //     );
  //     if (responseTreatment.ok) {
  //       const getAuditChangeAtList = await responseTreatment.json();
  //       setAuditChangeAtList(getAuditChangeAtList?.auditRecord);
  //     } else if (responseTreatment.status === 401) {
  //       router.push("/login");
  //     } else {
  //       const errorData = await responseTreatment.json();
  //       setErrorMessage(errorData.message || "An error occurred");
  //       console.error("An error occurred:", errorData);
  //     }
  //   } catch (error) {
  //     setErrorMessage("Failed to fetch");
  //   }
  // };

  const fetchHistoryChangeList = async () => {
    try {
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Sample&entitySubId=${sampleId}&changeOn=SampleCollection`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );
      if (responseTreatment.ok) {
        const getAuditChangeAtList = await responseTreatment.json();
        const auditRecord = getAuditChangeAtList.auditRecord;
        if (Array.isArray(auditRecord) && labels) {
          const transformedAuditRecord = auditRecord.map((record: any) => {
            const transformedRecord = { ...record };
            const detail = JSON.parse(record.detail);

            const sections = ["New", "original", "updated"];
            sections.forEach(section => {
              if (detail[section]) {
                const updatedSection: any = {};

                for (const key in detail[section]) {
                  const label = labels[key] || key;
                  updatedSection[label] = detail[section][key];
                }

                detail[section] = updatedSection;
              }
            });

            transformedRecord.detail = JSON.stringify(detail);
            return transformedRecord;
          });

          localStorage.setItem("auditChangeAtList", JSON.stringify(transformedAuditRecord));
          setAuditChangeAtList(transformedAuditRecord);
        }
      } else if (responseTreatment.status === 401) {
        router.push("/login");
      } else {
        const errorData = await responseTreatment.json();
        setErrorMessage(errorData.message || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error) {
      setErrorMessage("Failed to fetch");
    }
  };
  useEffect(() => {
    if (sampleId && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [sampleId, treatmentId, journeySteps]);

  return (
    <div>
      <Box
        sx={{
          mt: 2,
          border: "1px solid",
          borderColor: "grey.400",
          borderRadius: 2,
          p: 5,
          position: "relative",
        }}
      >
        <div style={{ margin: "0px -15px" }}>
          <OrderInfoBox
            orderId={orderId}
            coiNumber={coiNumber}
            labels={labels}
            t={t}
            viewWidth="49%"
          />
        </div>
        {/* <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      {t("Treatment.OrderInfo")}
                    </Typography>
                  </Grid>

                  <Grid container spacing={2} style={{ marginTop: "0px" }}>
                    <Grid item xs={4}>
                      <Typography variant="body1">
                        <strong>
                          {labels.drugOrderId || `${t("order.drugOrderId")}`}
                        </strong>: {orderId}
                      </Typography>
                    </Grid>

                    <Grid item xs={4}>
                      <Typography variant="body1">
                        <strong>
                          {labels.coiNumber || `${t("order.coiNumber")}`}
                        </strong>: {coiNumber}
                      </Typography>
                    </Grid>
                  </Grid> */}

        {formEntries.map((formEntry: any, index: any) => (
          <Grid container spacing={2} style={{ marginTop: "8px" }} key={index}>
            <Grid item xs={6}>
              <Grid
                container
                spacing={2}
                sx={{
                  border: "1px solid #ccc",
                  padding: "16px",
                  borderRadius: "4px",
                }}
              >
                <Grid item xs={12}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      label={`${labels.actualCollectionDatetime ||
                        t("order.actualCollectionDatetime")
                        } *`}
                      value={
                        formEntry.collectionDateTime
                          ? dayjs(formEntry.collectionDateTime)
                          : null
                      }
                      format={getDateFormat}
                      onChange={(newValue) => handleDateChange(index, newValue)}
                      sx={{ width: "100%" }}
                      readOnly={
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40
                      }
                      slotProps={{
                        textField: {
                          error:
                            !!collectSampleErrors[index]?.collectionDateTime,
                          helperText:
                            collectSampleErrors[index]?.collectionDateTime,
                          className:
                            journeySteps.find(
                              (ele: any) => ele.step === "SampleCollection"
                            )?.status == 30 ||
                              journeySteps.find(
                                (ele: any) => ele.step === "SampleCollection"
                              )?.status == 40
                              ? "readonly"
                              : "",
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    margin="dense"
                    id="din"
                    size="small"
                    label={`${labels.din || t("order.din")} *`}
                    fullWidth
                    value={formEntry.din}
                    onChange={(e) =>
                      handleInputChange1(index, "din", e.target.value)
                    }
                    inputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleCollection"
                      )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40
                        ? "readonly"
                        : ""
                    }
                    onBlur={() => validateDinChange(index)}
                    onFocus={() => handleFieldFocus(index, "din")}
                    error={!!collectSampleErrors[index]?.din}
                    helperText={collectSampleErrors[index]?.din}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    margin="dense"
                    id="dinConfirmation"
                    size="small"
                    label={`${labels?.["din(confirmation)"] ||
                      t("order.din(confirmation)")
                      } *`}
                    fullWidth
                    value={formEntry.dinConfirmation}
                    inputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleCollection"
                      )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) =>
                      handleInputChange1(
                        index,
                        "dinConfirmation",
                        e.target.value
                      )
                    }
                    onBlur={() => validateDinConfirmationChange(index)}
                    onFocus={() => handleFieldFocus(index, "dinConfirmation")}
                    error={!!collectSampleErrors[index]?.dinConfirmation}
                    helperText={collectSampleErrors[index]?.dinConfirmation}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    margin="dense"
                    id="dinleukopakvolume"
                    size="small"
                    type="number"
                    label={`${labels.dinLeukopakVolume || t("order.dinLeukopakVolume")
                      } *`}
                    fullWidth
                    value={formEntry.dinVolume}
                    onChange={(e) =>
                      handleInputChange1(index, "dinVolume", e.target.value)
                    }
                    inputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleCollection"
                      )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40
                        ? "readonly"
                        : ""
                    }
                    onBlur={() => validateDinVolumeChange(index)}
                    onFocus={() => handleFieldFocus(index, "dinVolume")}
                    error={!!collectSampleErrors[index]?.dinVolume}
                    helperText={collectSampleErrors[index]?.dinVolume}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    margin="dense"
                    id="CellCountViability"
                    size="small"
                    label={`${labels.cellCountViability || t("order.cellCountViability")
                      } *`}
                    fullWidth
                    type="number"
                    value={formEntry.cellCountViability}
                    inputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleCollection"
                      )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) =>
                      handleInputChange1(
                        index,
                        "cellCountViability",
                        e.target.value
                      )
                    }
                    onBlur={() => validateCellCountViabilityChange(index)}
                    onFocus={() =>
                      handleFieldFocus(index, "cellCountViability")
                    }
                    error={!!collectSampleErrors[index]?.cellCountViability}
                    helperText={collectSampleErrors[index]?.cellCountViability}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    margin="dense"
                    id="CryobagID"
                    size="small"
                    label={`${labels.cryoBagId || t("order.cryoBagId")} *`}
                    fullWidth
                    value={formEntry.cryobagId}
                    inputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleCollection"
                      )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40
                        ? "readonly"
                        : ""
                    }
                    onChange={(e) =>
                      handleInputChange1(index, "cryobagId", e.target.value)
                    }
                    onFocus={() => handleFieldFocus(index, "cryobagId")}
                    onBlur={() => validateCryobagIdChange(index)}
                    error={!!collectSampleErrors[index]?.cryobagId}
                    helperText={collectSampleErrors[index]?.cryobagId}
                  />
                </Grid>

                <Grid item xs={6}>
                  <TextField
                    margin="dense"
                    id="CryobagIDcon"
                    size="small"
                    label={`${labels?.["cryoBagId(confirmation)"] ||
                      t("order.cryoBagId(confirmation)")
                      } *`}
                    fullWidth
                    value={formEntry.cryobagIDcon}
                    onChange={(e) =>
                      handleInputChange1(index, "cryobagIDcon", e.target.value)
                    }
                    inputProps={{
                      readOnly:
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40,
                    }}
                    className={
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleCollection"
                      )?.status == 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "SampleCollection"
                        )?.status == 40
                        ? "readonly"
                        : ""
                    }
                    onFocus={() => handleFieldFocus(index, "cryobagIDcon")}
                    onBlur={() => validateCryobagIDconfirmationChange(index)}
                    error={!!collectSampleErrors[index]?.cryobagIDcon}
                    helperText={collectSampleErrors[index]?.cryobagIDcon}
                  />
                </Grid>

                {index === formEntries.length - 1 && (
                  <Grid
                    item
                    xs={12}
                    style={{ textAlign: "center", marginTop: "24px" }}
                  >
                    {(journeySteps.find(
                      (ele: any) => ele.step === "SampleCollection"
                    )?.status == 10 ||
                      journeySteps.find(
                        (ele: any) => ele.step === "SampleCollection"
                      )?.status == 20) && (
                        <>
                          <Button
                            variant="contained"
                            color="primary"
                            startIcon={<AddIcon />}
                            onClick={handleAddCollection}
                            sx={{
                              backgroundColor: "#a4d0c9",
                              color: "#333",
                              padding: "12px 24px",
                              textTransform: "uppercase",
                              fontWeight: "bold",
                              borderRadius: "8px",
                              boxShadow: "none",
                              "&:hover": {
                                backgroundColor: "#93c4bc",
                              },
                            }}
                          >
                            {t("buttons.addCollection")}
                          </Button>
                        </>
                      )}
                  </Grid>
                )}
              </Grid>
            </Grid>
            {/* 
            <Grid item xs={6}>
              <Grid
                container
                spacing={2}
                sx={{
                  border: "1px solid #ccc",
                  padding: "16px",
                  borderRadius: "4px",
                  marginLeft: "10px", // Added left margin
                }}
              >
                Static/ReadOnly Information of the Order
              </Grid>
            </Grid> */}

            {/* Conditionally Render Delete Button */}
            {formEntries.length > 1 && (
              <Grid item xs={12} style={{ textAlign: "right" }}>
                <IconButton
                  color="error"
                  onClick={() => handleDelete(index)}
                  aria-label="delete"
                >
                  <DeleteIcon />
                </IconButton>
              </Grid>
            )}
          </Grid>
        ))}
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {allLabels.length > 0 &&
            entityTypeSample?.map((field: any, index: number) => (
              <Grid item xs={4} key={index}>
                <AttributeForm
                  fields={[field]}
                  labels={labels}
                  ref={attributeFormRef}
                  onFormDataChange={handleFormDataChange}
                  entityAttributeList={entityTypeSample}
                  allLabels={allLabels}
                  fieldWillBeReadOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleCollection"
                    )?.status == 30 ||
                    journeySteps.find(
                      (ele: any) => ele.step === "SampleCollection"
                    )?.status == 40
                  }
                />
              </Grid>
            ))}
        </Grid>

        <Grid item xs={12}>
          <Grid
            container
            justifyContent="flex-end"
            alignItems="center"
            spacing={1}
          >
            <Grid item>
              <Button
                // variant="outlined"
                // size="large"
                className="cancelButton"
                style={{ marginRight: "8px" }}
              >
                {t("common.cancel")}
              </Button>
            </Grid>

            {(journeySteps.find((ele: any) => ele.step === "SampleCollection")
              ?.status == 10 ||
              journeySteps.find((ele: any) => ele.step === "SampleCollection")
                ?.status == 20) && (
                <>
                  <Grid item>
                    <Button
                      // variant="contained"
                      // color="primary"
                      className="saveButton"
                      onClick={handleUpdate}
                    >
                      {t("common.save")}
                    </Button>
                  </Grid>
                </>
              )}
          </Grid>
          {(journeySteps.find((ele: any) => ele.step === "SampleCollection")
            ?.status == 30 ||
            journeySteps.find((ele: any) => ele.step === "SampleCollection")
              ?.status == 40) && (
              <Grid
                item
                xs={12}
                container
                justifyContent="flex-end"
                sx={{ mt: 2 }}
              >
                <Link
                  onClick={handleOpenDialogForSampleCollectionHistory}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    color: "#757575",
                    textDecoration: "underline",
                    cursor: "pointer",
                    '&:hover': { opacity: 0.5},
                  }}
                >
                  {t("common.lastUpdateAt")} {dateTimezoneFormat(lastUpdatedAt)}
                </Link>
              </Grid>
            )}
        </Grid>
      </Box>
    </div>
  );
};

export default SampleCollection;
