"use client";
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from "@mui/x-data-grid";
import React, { useEffect, useState } from "react";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import LinkIcon from "@mui/icons-material/Link";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Snackbar, TextField, Tooltip } from "@mui/material";
import PreferenceButton from "../components/PreferenceButton";
import CompleteButton from "../components/CompletedBtn";
import { dateFormat, dateTimezoneFormat } from "../utils/utils";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import CommentIcon from '@mui/icons-material/Comment';
import { useDataGridLocale } from "../utils/dataGridLocale";
import { customToolbarStyles } from "../components/CustomToolbarBase";

interface Payload {
  treatmentId: string;
  orderId: string;
  workId: string;
  comments: string;
  createBy: string;
  workTaskStatus?: string; // Optional
  orderStatus?: string;    // Optional
  workAction?: string;     // Optional
  status?: {
    step: string;
    status: number;
  };
}


const defaultHeaderList = {
  Action: true,
  ActionStatus: true,
  Description: true,
  DueDate: true,
  Name: true,
  Status: true,
  action: true,
  description: true,
  dueDate: true,
  name: true,
  taskStatus: true,
  lastUpdateAt: false,
};

const WorkList = () => {
  const router = useRouter();
  const [workList, setWorkList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [therapyId, setTherapyId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [treatmentId, setTreatmentId] = useState("");
  const [therapyWorkId, setTherapyWorkId] = useState("");
  const [orderWorkId, setOrderWorkId] = useState("");
  const [user, setUser] = useState<any>(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [statusSnackbar, setOpenStatusSnackbar] = useState(false);
  const { t } = useTranslation();
  const localeText = useDataGridLocale();

  const [switchState, setSwitchState] = useState(false);
  const [density, setDensity] = useState<any>("standard");
  const [columnVisibilityModel, setColumnVisibilityModel] = useState<any>(defaultHeaderList);
  const [sortModel, setSortModel] = useState<any>([
    {
        "field": "dueDate",
        "sort": "asc"
    }
  ]);
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);
  const [userPreferences, setUserPreferences] = useState<any>(null);
  const [loginUser, setloginUser] = useState<any>(null);

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });
  const [totalDataCount, setTotalDataCount] = useState<any>(null);

  const [filterModel, setFilterModel] = useState<any>({
    items: [
      {
        field: "taskStatus",
        operator: "isAnyOf",
        value: ["InProgress", "Open"],
      },
    ],
  });

  const handleUserPreferencebtn = async () => {
    const payload: any = {
      "grid-myTask": JSON.stringify({
        columnVisibility: columnVisibilityModel,
        // sort: {
        //   column: "userId",
        //   order: "asc",
        // },
        sort: sortModel,
        pageSize: paginationModel.pageSize,
        density: density,
        filter: filterModel,
      }),
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}preferences/${user.userId}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          let currentData = JSON.parse(
            localStorage.getItem("userPreferences") ?? "{}"
          );

          currentData["grid-myTask"] = payload["grid-myTask"];

          localStorage.setItem("userPreferences", JSON.stringify(currentData));
          setOpenPreferenceSnackbar(true);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleClosePreferenceSnackbar = () => {
    setOpenPreferenceSnackbar(false);
    setOpenStatusSnackbar(false);
  };

  function CustomToolbar() {
    return (
      <GridToolbarContainer sx={customToolbarStyles}>
        <GridToolbarColumnsButton />
        <GridToolbarFilterButton />
        <GridToolbarDensitySelector />
        <GridToolbarExport />

        <PreferenceButton onClick={handleUserPreferencebtn} />

        <div style={{ marginLeft: "auto" }}>
          <CompleteButton
            onClick={completeFilter}
            switchState={switchState}
            handleSwitchChange={handleSwitchChange}
          />
        </div>
      </GridToolbarContainer>
    );
  }
  const handleSwitchChange = () => {
    setSwitchState((prevState) => !prevState);
    completeFilter();
  };

  const columns = [
    {
      field: "name",
      headerName: t("workList.name"),
      flex: 0.25,  // Reduced to allocate more space to description
      headerClassName: "super-app-theme--header",
    },
    {
      field: "action",
      headerName: t("workList.actionStatus"),
      flex: 0.1,  // Reduced slightly
      headerClassName: "super-app-theme--header",
    },
    {
      field: "description",
      headerName: t("workList.description"),
      flex: 0.3,  // Increased flex value to provide more space for description
      headerClassName: "super-app-theme--header",
    },
    {
      field: "dueDate",
      headerName: t("workList.dueDate"),
      flex: 0.125,  // Kept the same for date columns
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const date = new Date(params.value);
        const formattedDate = date.toISOString().split("T")[0];
        return formattedDate;
      },
    },
    {
      field: "taskStatus",
      headerName: t("workList.status"),
      flex: 0.1,  // Reduced slightly
      headerClassName: "super-app-theme--header",
    },
    {
      field: "lastUpdateAt",
      headerName: t("common.lastUpdateAt"),
      flex: 0.12,  // Kept this flex value the same
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        const formattedDate = dateTimezoneFormat(params.value);
        return (
          <div style={{ display: "flex", alignItems: "center", height: "100%" }}>
            <Typography variant="body2">{formattedDate}</Typography>
          </div>
        );
      },
    },
    {
      field: "Action",
      headerName: t("workList.action"),
      flex: 0.125,  // Kept the same for action column
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (
        <Grid container spacing={0}>
          <Grid item>
            <Tooltip title={params.row.taskLink}>
              <IconButton
                className="icon-button"
                onClick={() => (window.location.href = params.row.taskLink)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    window.location.href = params.row.taskLink;
                  }
                }}
              >
                <LinkIcon className="action-icon" />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      ),
    },
    {
      field: "actions",
      headerName: "",
      flex: 0.25,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => (
        <Grid container spacing={1}>
          <Grid item>
            <Tooltip title={t("buttons.approve")}>
              <IconButton color="primary" size="small" onClick={() => handleClickOpen("approve", params.row)}>
                <CheckIcon />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid item>
            <Tooltip title={t("buttons.reject")}>
              <IconButton color="primary" size="small" onClick={() => handleClickOpen("reject", params.row)}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Grid>
          <Grid item>
            <Tooltip title={t("buttons.comment")}>
              <IconButton color="primary" size="small" onClick={() => handleClickOpen("comment", params.row)}>
                <CommentIcon />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      ),
    },
  ];


  const [open, setOpen] = useState(false);
  const [dialogType, setDialogType] = useState(""); // "approve", "reject", or "comment"
  const [selectedRow, setSelectedRow] = useState<any>(null); // Store the selected row data
  const [comment, setComment] = useState(""); // Store comment text

  // Handle opening the dialog
  const handleClickOpen = (type: string, rowData: any) => {
    setDialogType(type);
    setSelectedRow(rowData);
    setOpen(true);



    if ((rowData?.taskLink)?.includes("therapyaccess")) {
      const id = (rowData?.taskLink)?.split("/");

      setTherapyId(id[3]);
      setTherapyWorkId(id[4])
    } else {
      const url = rowData?.taskLink;
      const treatmentIdMatch = url.match(/\/edit\/(T-\d+)/);
      const treatmentId = treatmentIdMatch ? treatmentIdMatch[1] : null;


      const urlParams = new URLSearchParams(url.split('?')[1]);
      const orderId: any = urlParams.get('orderid');
      const workId: any = urlParams.get('workid');
      setTreatmentId(treatmentId);
      setOrderId(orderId);
      setOrderWorkId(workId)
    }


  };

  // Handle closing the dialog
  const handleClose = () => {
    setOpen(false);
    setComment(""); // Reset comment field
  };


  const handleSubmit = () => {
    const isTherapyAccess = (selectedRow?.taskLink)?.includes("therapyaccess");

    if (isTherapyAccess) {
      if (dialogType === "approve" || dialogType === "reject" || dialogType === "comment") {
        chnageTherapyStatus();
      }
    } else {
      if (dialogType === "approve" || dialogType === "reject" || dialogType === "comment") {
        chnageOrderStatus()
      }
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const user: any = localStorage.getItem("user");
        if (user) {
          setloginUser(JSON.parse(user));
        }
      } catch (error) {
        console.error("Error accessing localStorage:", error);
      }
    }
  }, [router]);

  const chnageTherapyStatus = async () => {
    let payload = {
      comments: comment,
      status: dialogType,
      therapyId: therapyId,
      createBy: loginUser.userId,
    };


    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {

        const response = await fetch(
          `${baseUrl}worktasks/status/${therapyWorkId}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          const data = await response.json();
          setOpenStatusSnackbar(true);
          handleClose();
          router.push("/worklist");
          // setLoading(false);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          // setLoading(false);
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      // setLoading(false);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }

  };

  const chnageOrderStatus = async () => {
    let payload: Payload = {
      treatmentId: treatmentId,
      orderId: orderId,
      workId: orderWorkId,
      comments: comment,
      createBy: loginUser.userId,
    };


    payload.workTaskStatus = "Complete";
    payload.orderStatus = "approved";
    payload.workAction = dialogType;
    payload.status = {
      step: "DrugProductOrderApproval",
      status: 30,
    };


    if (dialogType === "approve") {

    } else if (dialogType === "reject") {
      payload.workTaskStatus = "InProgress";
      payload.orderStatus = "cancelled";
      payload.workAction = "other";
      payload.status = {
        step: "DrugProductOrderApproval",
        status: 10,
      };
    } else if (dialogType === "comment") {
      payload.workTaskStatus = "InProgress";
      payload.orderStatus = "submitted";
      payload.workAction = "other";
      payload.status = {
        step: "DrugProductOrderApproval",
        status: 20,
      };
    }



    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(`${baseUrl}comments/add`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          setOpenStatusSnackbar(true);
          handleClose();

        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {

      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }

  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const user: any = localStorage.getItem("user");

        if (user) {
          setUser(JSON.parse(user));
        }
      } catch (error) {
        console.error("Error accessing localStorage:", error);
      }
    }
  }, [router]);

  useEffect(() => {
    const getWorkList = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url =
            `${baseUrl}worktasks?page=${paginationModel.page}&pagesize=${paginationModel.pageSize}` +
            (paginationModel.page >= 1 ? `&totalcount=${totalDataCount}` : "") +
            `&showCompleted=${switchState}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setWorkList(data.user.data);
            setTotalDataCount(data.user.totalcount);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "Failed to fetch");
            console.error("An error occurred:", errorData.error);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "An error occurred");
        console.error("An error occurred:", error);
      }
    };
    if (user?.userId) {
      getWorkList();
    }
  }, [router, user?.userId, paginationModel, totalDataCount, switchState, statusSnackbar]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const userPreferences: any = localStorage.getItem("userPreferences");
        const user: any = localStorage.getItem("user");
        if (userPreferences) {
          setUserPreferences(JSON.parse(userPreferences));
        }
        if (user) {
          setUser(JSON.parse(user));
        }
      } catch (error) {
        console.error("Error accessing localStorage:", error);
      }
    }
  }, [router]);

  useEffect(() => {
    if (userPreferences) {
      let gridUserData = userPreferences["grid-myTask"];

      if (typeof gridUserData === "string") {
        try {
          gridUserData = JSON.parse(gridUserData);
          const { density, pageSize, filter, columnVisibility, sort } = gridUserData;

          if (density && pageSize) {
            setDensity(density);
            setPaginationModel((prevModel) => ({
              ...prevModel,
              pageSize: pageSize,
            }));
          }
          if (filter) {
            setFilterModel(filter);
          }
          if (columnVisibility) {
            setColumnVisibilityModel(columnVisibility);
          }
          if (sort) {
            if (Array.isArray(sort)) {
              setSortModel(sort);
            } else {
              setSortModel([sort]);
            }
          }
        } catch (error) {
          console.error("Error parsing grid-user data:", error);
          return;
        }
      }
    }
  }, [userPreferences]);

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  const handleFilterModelChange = (newModel: any) => {
    setFilterModel(newModel);
  };

  const completeFilter = async () => {
    let filteredData;
    if (!switchState) {
      setFilterModel({
        items: [
          {
            field: "taskStatus",
            operator: "isAnyOf",
            value: ["InProgress", "Open", "Complete"],
          },
        ],
      });

      setWorkList((prevRows) =>
        [...prevRows].sort(
          (a: any, b: any) =>
            new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
        )
      );
    } else {
      setFilterModel({
        items: [
          {
            field: "taskStatus",
            operator: "isAnyOf",
            value: ["InProgress", "Open"],
          },
        ],
      });
    }
  };

  return (
    <>
      <Grid container className="pageContainer">
        {/* <Typography variant="h4" gutterBottom>
          {t("sidebar.myTask")}
        </Typography> */}
        {errorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"} display="inline-block">
              <Alert severity="error">{errorMessage}</Alert>
            </Box>
          </Grid>
        )}

        <div style={{ height: "calc(100vh - 12rem)", width: "100%" }}>
          <DataGrid
            rows={workList}
            columns={columns}
            columnHeaderHeight={40}
            rowHeight={40}
            pageSizeOptions={[5, 10, 25, 50, 100]}
            paginationModel={paginationModel}
            rowCount={totalDataCount}
            density={density}
            onDensityChange={(value) => setDensity(value)}
            paginationMode="server"
            onPaginationModelChange={setPaginationModel}
            filterModel={filterModel}
            onFilterModelChange={handleFilterModelChange}
            slots={{
              toolbar: CustomToolbar,
            }}
            localeText={localeText}
            slotProps={{
              pagination: {
                labelRowsPerPage: t("common.rowsPerPage"),
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from}-${to} ${t("common.of")} ${count}`,
              },
            }}
            columnVisibilityModel={columnVisibilityModel}
            onColumnVisibilityModelChange={(newModel) => {
              setColumnVisibilityModel(newModel);
            }}
            sortModel={sortModel}
            onSortModelChange={(newModel) => {
              setSortModel(newModel);
            }}
            getRowId={(row: any) => row.workId}
            sx={{
              "& .super-app-theme--header": {
                backgroundColor: "#ddd",
                color: "black",
              },
            }}
          />
        </div>
      </Grid>

      <div>
        {/* Your table code rendering the columns goes here */}

        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
          <DialogTitle>
            {selectedRow?.taskLink?.includes("therapyaccess")
              ? "Therapy"
              : "Order"}{" "}
            {dialogType === "approve" && t("buttons.approve")}
            {dialogType === "reject" && t("buttons.reject")}
            {dialogType === "comment" && t("buttons.submit")}
          </DialogTitle>
          <DialogContent>
            <Typography>{selectedRow?.description}</Typography>{" "}
            {/* Show the task description */}
            <TextField
              label={t("buttons.comment")}
              fullWidth
              multiline
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              margin="dense"
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleClose}
              className="cancelButton"
              // color="secondary"
            >
              {t("common.cancel")}
            </Button>
            <Button
              onClick={handleSubmit}
              className="saveButton"
              // color="primary"
            >
              {dialogType === "approve" && t("buttons.approve")}
              {dialogType === "reject" && t("buttons.reject")}
              {dialogType === "comment" && t("buttons.submit")}
            </Button>
          </DialogActions>
        </Dialog>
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
          {"Status Updated Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openPreferenceSnackbar}
        autoHideDuration={3000}
        onClose={handleClosePreferenceSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleClosePreferenceSnackbar}
          severity="success"
          variant="filled"
        >
          {"Grid Preference has been saved Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={statusSnackbar}
        autoHideDuration={3000}
        onClose={handleClosePreferenceSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleClosePreferenceSnackbar}
          severity="success"
          variant="filled"
        >
          {`${
            selectedRow?.taskLink?.includes("therapyaccess")
              ? "Therapy"
              : "Order"
          } ${
            dialogType === "approve"
              ? t("buttons.approve")
              : dialogType === "reject"
              ? t("buttons.reject")
              : dialogType === "comment"
              ? "Submitted"
              : ""
          } Successfully`}
        </Alert>
      </Snackbar>
    </>
  );
};

export default WorkList;
