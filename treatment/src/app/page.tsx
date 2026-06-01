"use client";
import "../app/components/i18n";
import { Grid, Box, Paper, Typography } from "@mui/material";
import BarGraphStatistics from "./components/BarGraphStatistics";
import OnBoardCountStatistics from "./components/OnBoardCountStatistics";
import OnCompletedCountStatistics from "./components/OnCompletedCountStatistics";
import { useTranslation } from "next-i18next";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export default function Home() {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [therapyList, setTherapyList] = useState([]);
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
  return (
    <Box>
      {/* <Typography variant="h4" gutterBottom>
        {t("sidebar.dashboard")}
      </Typography> */}

      {/* First box for CountStatistics (if needed later) */}
      <Grid container>
        <Grid item xs={4}>
          {/* <Grid container> */}
          <OnBoardCountStatistics therapyList={therapyList} />
          <OnCompletedCountStatistics therapyList={therapyList} />
          {/* </Grid> */}
        </Grid>

        {/* Second box for BarGraphStatistics */}
        <Grid item xs={8}>
          <BarGraphStatistics therapyList={therapyList} />
        </Grid>
      </Grid>
    </Box>
  );
}
