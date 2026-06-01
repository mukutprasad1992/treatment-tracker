"use client";
import { Box, Button, Grid, Link, Typography, useMediaQuery } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import AttributeForm from "../AttributeForm";
import ActionButton from "../ActionButton";
import { Cancel, Check, Close } from "@mui/icons-material";
import { dateTimePickerTabsClasses } from "@mui/x-date-pickers";
import { dateTimezoneFormat } from "@/app/utils/utils";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const languages = [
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
    name: "Português",
    value: "pt",
  },
  {
    name: "中文",
    value: "ZH-CN",
  },
];

const PatientOnboard = ({
  patientData,
  subjectId,
  formatDateWithDayjs,
  enrollmentDate,
  journeySteps,
  rejectPatientOnSubmit,
  approvePatientOnSubmit,
  proceedToOrderOnSubmit,
  treatmentId,
  setFormDataArray,
  therapyId,
  entityTypeTreatment,
  labels,
  patientOnboarded,
  allLabels,
  lastUpdatedAt,
  therapyPhase,attributeFormRef
}: any) => {
  const isNonMobile = useMediaQuery("(min-width:600px)");
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [entityAttributeList, setEntityAttributeList] = useState([]);
  const [language, setLanguage] = useState<any>(languages[0]);
  const [errorMessage, setErrorMessage] = useState("");
  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);

  const handleOpenDialogForOnBoardPatientHistory = () => {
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
  };

  useEffect(() => {
    const getEntityAttributeList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}therapy/attributeExtension/${therapyId}/Treatment`;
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
  useEffect(() => {
    const getLabelByTherapyId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          // setLoading(true);

          const url = `${baseUrl}label/therapy/${therapyId}?language=${i18n.language}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            // setLoading(false);
            const data = await response.json();
            console.log(data);

            const defaultLabels: any = t("Treatment", { returnObjects: true });
            const updatedLabels: any = {};

            data?.labels?.forEach((label: any) => {
              if (label.language === i18n.language) {
                updatedLabels[label.key] = label.newLabel || label.defaultLabel;
              } else {
                updatedLabels["order"] = defaultLabels["order"];
              }
            });
            // setLabels(updatedLabels);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            // setErrorMessage(errorData.error || "An error occured");
            // setLoading(false);
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        // setLoading(false);
        console.error("An error occurred:", error);
      }
    };
    if (therapyId) {
      getLabelByTherapyId();
    }
    // After Language Change

    // Step 1: Remove the item from localStorage
    localStorage.removeItem("auditChangeAtList");

    // Step 2: Add it back again
    localStorage.setItem(
      "auditChangeAtList",
      JSON.stringify(auditChangeAtList)
    );
  }, [router, i18n.language, therapyId, t, language, auditChangeAtList]);


  const fetchChangeAtOnFilter = async () => {
    try {
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Treatment&entitySubId=${treatmentId}&changeOn=PatientOnboardRequest`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );

      if (responseTreatment.ok) {
        const getAuditChangeAtList = await responseTreatment.json();
        let auditRecord = getAuditChangeAtList?.auditRecord;
        console.log(auditRecord);
        console.log(labels);
        
        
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
    if (treatmentId) {
      fetchChangeAtOnFilter();
    } // Call the async function
  }, [treatmentId, journeySteps]);

  const handleProceedToOrder = () => {
    proceedToOrderOnSubmit(); // Continue with existing behavior
  };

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
        <Box
          display="grid"
          gap="8px"
          gridTemplateColumns="repeat(5, minmax(0, 1fr))"
          sx={{
            "& > div": { gridColumn: isNonMobile ? undefined : "span 2" },
            padding: "10px"
          }}
        >
          <Typography variant="body1" sx={{ gridColumn: "span 1" }}>
            <strong>{t("Treatment.EnrollmentDate")}</strong>:<br />
            {enrollmentDate ? formatDateWithDayjs(enrollmentDate) : `${t("Treatment.EnrollmentDate")} Not Available`}
          </Typography>

          <Typography variant="body1" sx={{ gridColumn: "span 1" }}>
            <strong>{t("order.subjectId")}</strong>: <br />
            {subjectId ? subjectId : "-"}
          </Typography>
        </Box>
        {therapyPhase === 'Commercial' && <Box
          display="grid"
          gap="8px"
          gridTemplateColumns="repeat(5, minmax(0, 1fr))"
          sx={{
            "& > div": { gridColumn: isNonMobile ? undefined : "span 2" },
            padding: "10px"
          }}
        >
          <Typography sx={{ gridColumn: "span 1" }}>
            <strong>{t("Patient.patientId")}</strong>:<br />
            {patientData?.patientId ? patientData?.patientId : "-"}
          </Typography>
          <Typography sx={{ gridColumn: "span 1" }}>
            <strong>{t("Patient.firstname")}</strong>:<br />
            {patientData?.firstname ? patientData?.firstname : "-"}
          </Typography>
          <Typography sx={{ gridColumn: "span 1" }}>
            <strong>{t("Patient.lastname")}</strong>:<br />
            {patientData?.lastname ? patientData?.lastname : "-"}
          </Typography>
          <Typography sx={{ gridColumn: "span 1" }}>
            <strong>{t("Patient.birthday")}</strong>:<br />
            {patientData?.birthday
              ? formatDateWithDayjs(patientData?.birthday)
              : "-"}
          </Typography>
          <Typography sx={{ gridColumn: "span 1" }}>
            <strong>{t("Patient.medicalId")}</strong>:<br />
            {patientData?.medicalId ? patientData?.medicalId : "-"}
          </Typography>
        </Box>
        }
        {/* <div>
          <div style={{ padding: "10px" }}>
            <strong>{t("Treatment.EnrollmentDate")}</strong>:{" "}
            {enrollmentDate
              ? formatDateWithDayjs(enrollmentDate)
              : `${t("Treatment.EnrollmentDate")} Not Available`}
          </div>
          <div style={{ padding: "10px" }}>
                <strong>{t("order.subjectId")}</strong>:{" "}
                {subjectId ? subjectId : "-"}
          </div>
          {therapyPhase==='Commercial' && (
            <>
              <div style={{ padding: "10px" }}>
                <strong>{t("order.patientId")}</strong>:{" "}
                {patientData?.patientId ? patientData?.patientId : "-"}
              </div>
              <div style={{ padding: "10px" }}>
                <strong>{t("order.patientFirstName")}</strong>:{" "}
                {patientData?.firstname ? patientData?.firstname : "-"}
              </div>
              <div style={{ padding: "10px" }}>
                <strong>{t("order.patientLastName")}</strong>:{" "}
                {patientData?.lastname ? patientData?.lastname : "-"}
              </div>
              <div style={{ padding: "10px" }}>
                <strong>{t("order.patientBirthday")}</strong>:{" "}
                {patientData?.birthday
                  ? formatDateWithDayjs(patientData?.birthday)
                  : "-"}
              </div>
              <div style={{ padding: "10px" }}>
                <strong>{t("order.patientMedical")}</strong>:{" "}
                {patientData?.medicalId ? patientData?.medicalId : "-"}
              </div>
            </>
          )}
        </div> */}

        <Grid
          container
          spacing={2}
          style={{ marginTop: "7px" }}
          className="actionContainer"
        >
          {allLabels.length > 0 &&
            entityTypeTreatment.map((field: any, index: number) => (
              <Grid item xs={4} key={index}>
                <AttributeForm
                  fields={[field]}
                  onFormDataChange={handleFormDataChange}
                  entityId={treatmentId}
                  entityAttributeList={entityTypeTreatment}
                  labels={labels}
                  ref={attributeFormRef}
                  allLabels={allLabels}
                  fieldWillBeReadOnly={
                    journeySteps.find(
                      (ele: any) => ele.step === "PatientOnboardRequest"
                    )?.status === 30
                  }
                  dataSaved={patientOnboarded}
                />
              </Grid>
            ))}
        </Grid>
        <Grid item xs={12}>
          <div style={{ marginTop: "16px", textAlign: "right" }}>
            {(journeySteps.find(
              (ele: any) => ele.step === "PatientOnboardApproval"
            )?.status === 5 ||
              journeySteps.find(
                (ele: any) => ele.step === "PatientOnboardApproval"
              )?.status === 10) && (
                <>
                  {/* <Button
                    className="rejectButton"
                    // variant="outlined"
                    style={{
                      marginRight: "8px",
                      // backgroundColor: "#FFE4A8",
                      // color: "#000",
                      // borderColor: "#FFE4A8",
                    }}
                    onClick={rejectPatientOnSubmit}
                  >
                    {t("buttons.reject")}
                  </Button> */}
                  <ActionButton
                    onClick={rejectPatientOnSubmit}
                    text={t("buttons.reject")}
                    icon={Close}
                    iconBackgroundColor="#D64040"
                    sx={{borderColor:"#D64040", marginRight:"8px"}}
                  />
                  <ActionButton 
                    onClick={approvePatientOnSubmit}
                    text={t("buttons.approve")}
                    icon={Check}
                    iconBackgroundColor="#3eB65E"
                    sx={{borderColor:"#3eB65E", marginRight:"8px"}}
                    // className="approveButton"
                  />

                  {/* <Button
                    // variant="contained"
                    // color="primary"
                    className="approveButton"
                    style={{
                      marginRight: "8px",
                    }}
                    onClick={approvePatientOnSubmit}
                  >
                    {t("buttons.approve")}
                  </Button> */}
                </>
              )}
            {!(
              journeySteps.find(
                (ele: any) => ele.step === "PatientOnboardRequest"
              )?.status === 30
            ) && (
                <Button
                  // variant="contained"
                  // sx={{
                  //   backgroundColor: "green",
                  // }}
                  className="continueButton"
                  onClick={handleProceedToOrder}
                >
                  {t("buttons.proceedToOrder")}
                </Button>
              )}
          </div>
        </Grid>
        <Grid item xs={12} container justifyContent="flex-end" sx={{ mt: 2 }}>
          <Link
            onClick={handleOpenDialogForOnBoardPatientHistory}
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
      </Box>
    </div>
  );
};

export default PatientOnboard;
