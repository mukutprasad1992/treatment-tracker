"use client";
import * as React from "react";
import { Bar } from "react-chartjs-2";
import {
  Autocomplete,
  Box,
  Grid,
  TextField,
  Typography,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";

import { useRouter } from "next/navigation";
import { useTranslation } from "next-i18next";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function BarGraphStatistics(props: any) {
  const { t, i18n } = useTranslation();
  const [therapyList, setTherapyList] = useState([]);
  const [therapyId, setTherapyId] = useState<any>("");
  const [staticDetails, setStaticDetails] = useState<any>(null);
  const [errors, setErrors] = useState({
    therapyId: "",
    patientId: "",
    coiNumber: "",
    subjectId: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const therapyInputChange = async (event: any, value: any) => {
    setTherapyId(value);
    if (errors.therapyId) {
      if (value.therapyId.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          therapyId: "",
        }));
      }
    }
  };
  useEffect(() => {
    if (props.therapyList) {
      setTherapyList(props.therapyList);
      setTherapyId(props.therapyList[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, props]);
  // useEffect(() => {
  //   const getTherapyList = async () => {
  //     try {
  //       const token = localStorage.getItem("token");
  //       if (!token) {
  //         router.push("/login");
  //       } else {
  //         setLoading(true);
  //         const response = await fetch(`${baseUrl}access-requests`, {
  //           headers: {
  //             Authorization: `Bearer ${token}`,
  //           },
  //           method: "GET",
  //         });

  //         if (response.ok) {
  //           const data = await response.json();
  //           setTherapyList(data.therapylist);
  //           setTherapyId(data.therapylist[0]);
  //           setLoading(false);
  //         } else if (response.status === 401) {
  //           router.push("/login");
  //         } else {
  //           const errorData = await response.json();
  //           setErrorMessage(errorData.error || "An Error occured");
  //           setLoading(false);
  //         }
  //       }
  //     } catch (error: any) {
  //       setLoading(false);
  //       setErrorMessage(error.error || "Failed to fetch");
  //     }
  //   };
  //   getTherapyList();
  // }, [router]);

  useEffect(() => {
    const getJourneyStatistics = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}dashboard/getJourneyStatistics/${therapyId?.therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            const statusStats = data?.journeyStatistics;
            statusStats.datasets.map((item: any) => {
              if (item.label === "Patient Onboard") {
                item.backgroundColor = "#0090bd";
              } else if (item.label === "Drug Product Order") {
                item.backgroundColor = "#00aebc";
              } else if (item.label === "Sample Collection") {
                item.backgroundColor = "#00c692";
              } else if (item.label === "Drug Production") {
                item.backgroundColor = "#89d44f";
              } else if (item.label === "Infusion") {
                item.backgroundColor = "#fcd10e";
              }
            });
            setStaticDetails(statusStats);

            // setStaticDetails(data?.journeyStatistics);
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
    if (therapyId) {
      getJourneyStatistics();
    }
  }, [router, therapyId]);

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        stacked: true,
      },
      y: {
        stacked: true,
      },
    },
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Journey Status (by site)",
      },
    },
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
      <Box>
        <Grid container>
          <Grid item xs={9} sx={{ pt: 2, pl: 2 }}>
            <Typography variant="h2" gutterBottom>
              {t("report.journeyStatusBySite")}
              <span style={{ fontWeight: 450 }}>: {therapyId?.name}</span>
            </Typography>
          </Grid>
          <Grid item xs={3} sx={{ mt: 2, pr: 2 }}>
            <Autocomplete
              id="therapyId-BarGraph"
              options={therapyList}
              getOptionLabel={(option: any) => option.name}
              renderOption={(props, option, { index }) => (
                <li {...props} key={index}>
                  {option.name} {/* Show only the name */}
                </li>
              )}
              fullWidth
              autoHighlight
              value={therapyId || null}
              onChange={(event, newValue) =>
                therapyInputChange(event, newValue)
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("therapy.therapy")}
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
        </Grid>
        <Grid xs={12}>
          {errorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"}>
                <Alert severity="error">{errorMessage}</Alert>
              </Box>
            </Grid>
          )}
        </Grid>
        {/* Set the graph to full width and half the height of the graph width */}
        {staticDetails ? (
          <Box sx={{ width: "100%", height: "400px", p: 2 }}>
            <Bar data={staticDetails} options={options} />
          </Box>
        ) : null}
      </Box>
    </div>
  );
}