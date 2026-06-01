"use client"

import { Grid, TextField, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

export default function Page(params: any) {

    const paramsData = params.params.slug;
    const router = useRouter();
    const { t } = useTranslation();

    const [user, setUser] = useState({
        userId: '',
        organizationId: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
    });

    const [therapyData, setTherapyData] = useState<any>({
        name: '',
        ownerOrgId: '',
        phase: '',
        status: '',
        therapyId: '',
        modalitySubType: '',

    });
    const [workData, setWorkData] = useState<any>({
        name: '',
        userId: '',
        taskStatus: '',
        description: '',

    });

    const [errorMessage, setErrorMessage] = useState("");


    useEffect(() => {
        const getUserData = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    const response = await fetch(`${baseUrl}user/${paramsData[0]}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setUser(data.user);
                    } else if (response.status === 401) {
                        router.push("/login");
                    } else {
                        const errorData = await response.json();
                        setErrorMessage(errorData.error || "An error occured");
                        // Handle other HTTP errors
                        console.error("Failed to fetch user:", response.statusText);
                    }

                }
            } catch (error) {
                setErrorMessage("Failed to fetch");
                console.error("An error occurred:", error);
            }
        };
        if (paramsData[0]) {
            getUserData();
        }

    }, [router, paramsData]);

    useEffect(() => {
        const getTherapyData = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    const response = await fetch(`${baseUrl}therapy/${paramsData[1]}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setTherapyData(data.therapy[0]);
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
        if (paramsData[1]) {
            getTherapyData();
        }

    }, [router, paramsData]);
    useEffect(() => {
        const getWorkData = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    const response = await fetch(`${baseUrl}worktasks/${paramsData[2]}`, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        const data = await response.json();
                        setWorkData(data.user);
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
        if (paramsData[2]) {
            getWorkData();
        }

    }, [router, paramsData]);

    return (
      <>
        {/* <Typography variant="h6" gutterBottom> User Info</Typography> */}

        {/* User Details */}

        <Grid container spacing={2}>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="userId"
              label={t("users.userId")}
              className="readonly"
              size="small"
              fullWidth
              value={user.userId}
              inputProps={{ readOnly: true }}
            />
          </Grid>

          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="organizationId"
              className="readonly"
              label={t("users.organization")}
              size="small"
              fullWidth
              value={user.organizationId}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="name"
              label={t("users.firstName")}
              className="readonly"
              size="small"
              fullWidth
              value={user.firstName}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="lastName"
              className="readonly"
              label={t("users.lastName")}
              size="small"
              fullWidth
              value={user.lastName}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="email"
              className="readonly"
              label={t("users.email")}
              size="small"
              fullWidth
              value={user.email}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="phone"
              className="readonly"
              label={t("users.phone")}
              size="small"
              fullWidth
              value={user.phone}
              inputProps={{ readOnly: true }}
            />
          </Grid>
        </Grid>

        {/* Therapy Details */}

        <Typography variant="h6" gutterBottom style={{ marginTop: "1rem" }}>
          {" "}
          Therapy Info
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="therapyId"
              className="readonly"
              label={t("therapy.therapyId")}
              size="small"
              fullWidth
              value={therapyData.therapyId}
              inputProps={{ readOnly: true }}
            />
          </Grid>

          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="name"
              className="readonly"
              label={t("therapy.name")}
              size="small"
              fullWidth
              value={therapyData.name}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="ownerOrgId"
              className="readonly"
              label={t("therapy.ownerOrgId")}
              size="small"
              fullWidth
              value={therapyData.ownerOrgId}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="phase"
              className="readonly"
              label={t("therapy.Phase")}
              size="small"
              fullWidth
              value={t("common.meta.therapyPhase." + therapyData.phase)}
              // {therapyData.phase}
              inputProps={{ readOnly: true }}
            />
          </Grid>

          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="status"
              label={t("therapy.status")}
              className="readonly"
              size="small"
              fullWidth
              value={therapyData.status}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="modalitySubType"
              label={t("therapy.modalitySubType")}
              size="small"
              className="readonly"
              fullWidth
              value={therapyData.modalitySubType}
              inputProps={{ readOnly: true }}
            />
          </Grid>
        </Grid>

        {/* Work Details */}

        <Typography variant="h6" gutterBottom style={{ marginTop: "1rem" }}>
          {" "}
          Work Info
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="name"
              className="readonly"
              label={t("workList.name")}
              size="small"
              fullWidth
              value={workData.name}
              inputProps={{ readOnly: true }}
            />
          </Grid>

          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="userId"
              className="readonly"
              label={t("users.userId")}
              size="small"
              fullWidth
              value={workData.userId}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={3}>
            <TextField
              margin="dense"
              id="taskStatus"
              className="readonly"
              label={t("workList.status")}
              size="small"
              fullWidth
              value={workData.taskStatus}
              inputProps={{ readOnly: true }}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              margin="dense"
              id="description"
              className="readonly"
              label={t("workList.description")}
              size="small"
              fullWidth
              value={workData.description}
              inputProps={{ readOnly: true }}
            />
          </Grid>
        </Grid>
      </>
    );
}