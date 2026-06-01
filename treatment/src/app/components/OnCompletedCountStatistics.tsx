"use client";
import * as React from "react";
import {
  Box,
  Typography,
  Paper,
  Autocomplete,
  Grid,
  TextField,
  Alert,
  Button,
  CircularProgress,
  Tooltip,
  IconButton,
} from "@mui/material";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "next-i18next";
import VaccinesIcon from "@mui/icons-material/Vaccines";

export default function OnCompletedCountStatistics(props: any) {
  const { t, i18n } = useTranslation();
  const [therapyList, setTherapyList] = useState([]);
  const [therapyId, setTherapyId] = useState<any>("");
  const [completeCount, setCompleteCount] = useState<any>(0);
  const [errors, setErrors] = useState({
    therapyId: "",
    patientId: "",
    coiNumber: "",
    subjectId: "",
  });
  const [selectedDuration, setSelectedDuration] = useState("1W");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const therapyInputChange = async (event: any, value: any) => {
    setTherapyId(value);
    if (errors.therapyId) {
      if (value?.therapyId.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          therapyId: "",
        }));
      }
    }
  };

  const handleDurationChange = async (getDurationPayload: any) => {
    setSelectedDuration(getDurationPayload);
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
  //           console.log("--data.therapylist--->", data.therapylist);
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

  const getCompletedCount = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}dashboard/getCompletedCount/${therapyId?.therapyId}?filterBy=${selectedDuration}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          }
        );

        if (response.ok) {
          const data = await response.json();
          setCompleteCount(data?.completedCount?.count);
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

  useEffect(() => {
    if (therapyId) {
      getCompletedCount();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, therapyId, selectedDuration]);

  return (
    <div>
      {" "}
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
      <Box
        sx={{
          padding: "20px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "row",
          gap: 2,
          width: "100%",
        }}
      >
        {/* First Box */}
        <Paper
          elevation={6}
          sx={{ padding: "15px", flexGrow: 1, width: "100%" }}
        >
          <Grid container>
            <Grid container item xs={6} spacing={1}>
              <Grid
                item
                sx={{
                  ml: 3,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  height: "100%", // Ensure the grid item takes full height
                }}
              >
                <Tooltip title="Treatment Completed">
                  <IconButton color="primary">
                    <VaccinesIcon sx={{ fontSize: 40 }} />
                  </IconButton>
                </Tooltip>
              </Grid>
              <Grid item></Grid>
            </Grid>

            <Grid item xs={6}>
              <Autocomplete
                id="therapyId-OnComplete"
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
                  therapyInputChange(event, newValue ? newValue : "")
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

          <Grid container sx={{ flexGrow: 1, width: "100%" }}>
            <Grid xs={12} container>
              <Grid
                item
                xs={7}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  height: "100%", // Ensure the grid item takes full height
                }}
              >
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{
                    fontWeight: 600,
                    color: "#003F6F",
                    ml: 5,
                    fontSize: "2rem",
                  }}
                >
                  {completeCount}
                </Typography>
                <Typography sx={{ color: "primary.main", fontSize: "1.2rem" }}>
                  {t("report.treatmentCompleted")}
                </Typography>
                {/* <Box sx={{ position: "relative", display: "inline-flex" }}>
                  <CircularProgress
                    variant="determinate"
                    value={75}
                    size={50}
                  />
                  <Box
                    sx={{
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      position: "absolute",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Typography
                      variant="caption"
                      component="div"
                      sx={{ color: "text.secondary" }}
                    >{`${Math.round(75)}%`}</Typography>
                  </Box>
                </Box> */}
              </Grid>
              <Grid
                container
                item
                xs={5}
                spacing={1}
                justifyContent="flex-end"
                sx={{ backgroundColor: "transparent" }}
              >
                <Grid item>
                  <Button
                    variant="outlined"
                    onClick={() => handleDurationChange("1W")}
                    sx={{
                      backgroundColor:
                        selectedDuration === "1W" ? "primary.main" : "default",
                      color: selectedDuration === "1W" ? "white" : "default",
                    }}
                  >
                    1 W
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    variant="outlined"
                    onClick={() => handleDurationChange("1M")}
                    sx={{
                      backgroundColor:
                        selectedDuration === "1M" ? "primary.main" : "default",
                      color: selectedDuration === "1M" ? "white" : "default",
                    }}
                  >
                    1 M
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    variant="outlined"
                    onClick={() => handleDurationChange("3M")}
                    sx={{
                      backgroundColor:
                        selectedDuration === "3M" ? "primary.main" : "default",
                      color: selectedDuration === "3M" ? "white" : "default",
                    }}
                  >
                    3 M
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    variant="outlined"
                    onClick={() => handleDurationChange("1Y")}
                    sx={{
                      backgroundColor:
                        selectedDuration === "1Y" ? "primary.main" : "default",
                      color: selectedDuration === "1Y" ? "white" : "default",
                    }}
                  >
                    1 Y
                  </Button>
                </Grid>
              </Grid>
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
        </Paper>
      </Box>
    </div>
  );
}
