"use client"
import React, { useCallback, useEffect, useState } from 'react';
import { Grid, Typography, Box, Alert, Snackbar, Modal, Button, IconButton, Paper, TableContainer, Table, TableBody, TableRow, TableCell, TableHead } from '@mui/material';
import { DataGrid, GridFilterModel, GridToolbarColumnsButton, GridToolbarContainer, GridToolbarDensitySelector, GridToolbarExport, GridToolbarFilterButton } from '@mui/x-data-grid';
import { useRouter, } from 'next/navigation'
import { useTranslation } from 'next-i18next';
import PreferenceButton from '../components/PreferenceButton';
import CloseIcon from '@mui/icons-material/Close';
import { useDataGridLocale } from '../utils/dataGridLocale'
import { dateTimezoneFormat } from "../utils/utils";
import {CustomToolbarBase} from "../components/CustomToolbarBase";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

interface ModalContent {
  original?: Record<string, any>;
  updated?: Record<string, any>;
  New?: Record<string, any>;
  deleted?: Record<string, any>;
}

interface OpenDiffModal {
  // key?: string;
  original?: Record<string, any>;
  updated?: Record<string, any>;
}

const defaultHeaderList = {
  changeId: true,
  changeAt: true,
  changeBy: true,
  summary: true,
  detail: true,
  event: true,
  Action: true,
  Changes: true,
};

export default function AuditTrail() {
  const router = useRouter();

  const { t } = useTranslation();
  const localeText = useDataGridLocale();

  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [treatmentlist, setTreatmentList] = useState([]);
  const [user, setUser] = useState<any>(null);

  const [columnVisibilityModel, setColumnVisibilityModel] = useState<any>(defaultHeaderList);
  const [sortModel, setSortModel] = useState<any>([
      {
          "field": "organizationId",
          "sort": "asc"
      }
    ]);
  
  const [openPreferenceSnackbar, setOpenPreferenceSnackbar] = useState(false);
  const [userPreferences, setUserPreferences] = useState<any>(null);

  const [totalDataCount, setTotalDataCount] = useState<any>(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const [openModal, setOpenModal] = useState(false);
  const [openDiffModal, setOpenDiffModal] = useState(false);
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);

  const [diffContent, setDiffContent] = useState<OpenDiffModal[] | null>(null);

  const [density, setDensity] = useState<any>("standard");
  const [filterModel, setFilterModel] = useState<any>({
    items: [
      {
        field: "roleId",
        operator: "contains",
        value: "",
      },
    ],
  });

  const formatContent = (content: any) => {
    try {
      return (typeof content === "string" && content.trim().startsWith("[")) ||
        content.trim().startsWith("{")
        ? JSON.stringify(JSON.parse(content), null, 2)
        : content;
    } catch (e) {
      return content;
    }
  };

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

  const getVisibleFieldsFromBackend = useCallback(async () => {
    if (userPreferences) {
      let parsedPreference;

      try {
        if (typeof userPreferences["grid-auditTrail"] === "object") {
          parsedPreference = userPreferences["grid-auditTrail"];
        } else {
          parsedPreference = JSON.parse(userPreferences["grid-auditTrail"]);
        }

        return parsedPreference?.columnVisibility;
      } catch (error) {
        console.error("Failed to parse JSON string:", error);
        return null;
      }
    }
  }, [userPreferences]);

  useEffect(() => {
    const fetchVisibleFields = async () => {
      const visibleFields = await getVisibleFieldsFromBackend();
      const { changeId, changeAt, changeBy, summary, detail, event } =
        visibleFields || {};
      defaultHeaderList.changeId = changeId;
      defaultHeaderList.changeAt = changeAt;
      defaultHeaderList.changeBy = changeBy;
      defaultHeaderList.summary = summary;
      defaultHeaderList.detail = detail;
      defaultHeaderList.Changes = detail;
      defaultHeaderList.event = event;
      defaultHeaderList.Action = true;
    };

    fetchVisibleFields();
  }, [userPreferences, t, getVisibleFieldsFromBackend]);

  useEffect(() => {
    getTreatmentlist(filterModel);
  }, [router, paginationModel, totalDataCount]);

  const getTreatmentlist = async (filterModels: any) => {
    const filterModel = filterModels.items[0];
    let filter = "";
    if (filterModel) {
      const field = filterModel.field.trim();
      const operator = filterModel.operator.slice(0, 3).trim();
      const value = filterModel.value
        ? String(filterModel.value)
          .replace(/\s*:\s*/g, ":")
          .replace(/\s+/g, "")
          .replace(/\s*,\s*/g, ",")
          .trim()
        : "";
      filter = `${field} ${operator} ${value}`;
    }
    const encodedFilter = encodeURIComponent(filter);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const url =
          `${baseUrl}audit/list?page=${paginationModel.page}&pagesize=${paginationModel.pageSize}&filter=(${encodedFilter})` +
          (paginationModel.page >= 1 ? `&totalcount=${totalDataCount}` : "");
        setLoading(true);
        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        });

        if (response.ok) {
          const data = await response.json();
          setTreatmentList(data.auditlist.data);
          setTotalDataCount(data.auditlist.totalcount);
          setLoading(false);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "Ann Error occured");
          setLoading(false);
          // Handle other HTTP errors
          // console.error("Failed to fetch roles:", response.statusText);
        }
      }
    } catch (error: any) {
      setErrorMessage("Failed to fetch");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userPreferences) {
      let gridUserData = userPreferences["grid-auditTrail"];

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

  const handleDiffButtonClick = (params: any) => {
    const formattedContent = params?.value ? JSON.parse(params.value) : null;
    if (
      formattedContent &&
      formattedContent.original &&
      formattedContent.updated
    ) {
      const differences = getDifferences(
        formattedContent.original,
        formattedContent.updated
      );
      setDiffContent(differences);
      setOpenDiffModal(true);
    }
  };

  const allColumns = [
    {
      field: "changeId",
      headerName: t("auditTrail.changeId"),
      flex: 0.1,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "event",
      headerName: t("auditTrail.event"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "bizEntityType",
      headerName: t("auditTrail.bizEntityType"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
    {
      field: "bizEntityId",
      headerName: t("auditTrail.bizEntityId"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },

    {
      field: "detail",
      headerName: t("auditTrail.detail"),
      flex: 0.3,
      headerClassName: "super-app-theme--header centered-header",
      renderCell: (params: any) => {
        const content = params?.value ? JSON.parse(params.value) : null;
        const shouldHideDiffButton = content?.New || content?.deleted;
        return (
          <div style={{ display: "flex", gap: "8px" }}>
            {errorMessage && (
              <Grid item xs={12}>
                <Box bgcolor={"error.light"} display="inline-block">
                  <Alert severity="error">{errorMessage}</Alert>
                </Box>
              </Grid>
            )}
            {shouldHideDiffButton ? (
              <Button
                onClick={() => handleDiffButtonClick(params)}
                variant="text"
                style={{ width: "120px", color: "black" }}
              >
                --
              </Button>
            ) : (
              <Button
                onClick={() => handleDiffButtonClick(params)}
                variant="text"
                color="primary"
                style={{ width: "120px" }}
              >
                {t("auditTrail.viewdiff")} &nbsp; &nbsp; &nbsp;
              </Button>
            )}

            {/* Always render the "View Detail" button */}
            <Button
              onClick={() => {
                setModalContent(content);
                setOpenModal(true);
              }}
              variant="text"
              color="primary"
              style={{ width: "100px" }}
            >
              {t("auditTrail.viewDetail")}
            </Button>
          </div>
        );
      },
    },

    {
      field: "changeAt",
      headerName: t("auditTrail.changeAt"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
      renderCell: (params: any) => {
        //   const day = String(date.getDate()).padStart(2, "0");
        //   const month = String(date.getMonth() + 1).padStart(2, "0");
        //   const year = date.getFullYear();
        //   const hours = String(date.getHours()).padStart(2, "0");
        //   const minutes = String(date.getMinutes()).padStart(2, "0");
        //   const seconds = String(date.getSeconds()).padStart(2, "0");
        //   const formattedDate = `${month}/${day}/${year} ${hours}:${minutes}:${seconds}`;
        const formattedDate = dateTimezoneFormat(params.value);
        return formattedDate;
      },
    },
    {
      field: "changeBy",
      headerName: t("auditTrail.changeBy"),
      flex: 0.15,
      headerClassName: "super-app-theme--header",
    },
  ];

  function getDifferences(original: any, updated: any) {
    const differences = [];

    function areArraysEqual(arr1: any[], arr2: any[]) {
      if (arr1.length !== arr2.length) return false;
      for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) return false;
      }
      return true;
    }

    function deepEqual(obj1: any, obj2: any) {
      if (obj1 === obj2) return true;
      if (
        typeof obj1 !== "object" ||
        typeof obj2 !== "object" ||
        obj1 === null ||
        obj2 === null
      ) {
        return obj1 === obj2;
      }
      const keys1 = Object.keys(obj1);
      const keys2 = Object.keys(obj2);
      if (keys1.length !== keys2.length) return false;

      for (const key of keys1) {
        if (!deepEqual(obj1[key], obj2[key])) return false;
      }
      return true;
    }

    for (const key in original) {
      if (original.hasOwnProperty(key)) {
        const originalValue = original[key];
        const updatedValue = updated[key];

        if (Array.isArray(originalValue) && Array.isArray(updatedValue)) {
          if (!areArraysEqual(originalValue, updatedValue)) {
            differences.push({
              key,
              original: JSON.stringify(originalValue, null, 2),
              updated: JSON.stringify(updatedValue, null, 2),
            });
          }
        } else if (
          typeof originalValue === "object" &&
          typeof updatedValue === "object"
        ) {
          if (!deepEqual(originalValue, updatedValue)) {
            differences.push({
              key,
              original: JSON.stringify(originalValue, null, 2),
              updated: JSON.stringify(updatedValue, null, 2),
            });
          }
        } else if (originalValue !== updatedValue) {
          differences.push({
            key,
            original:
              typeof originalValue === "object"
                ? JSON.stringify(originalValue, null, 2)
                : originalValue,
            updated:
              updatedValue !== undefined
                ? typeof updatedValue === "object"
                  ? JSON.stringify(updatedValue, null, 2)
                  : updatedValue
                : "Not present",
          });
        }
      }
    }

    for (const key in updated) {
      if (updated.hasOwnProperty(key) && !original.hasOwnProperty(key)) {
        differences.push({
          key,
          original: "Not present",
          updated:
            typeof updated[key] === "object"
              ? JSON.stringify(updated[key], null, 2)
              : updated[key],
        });
      }
    }

    return differences;
  }

  function CustomToolbar() {
    return <CustomToolbarBase handleClick={handleButtonClick} hasPreference={true}/>;
  }; 

  // function CustomToolbar() {
  //   return (
  //     <GridToolbarContainer>
  //       <GridToolbarColumnsButton />
  //       <GridToolbarFilterButton />
  //       <GridToolbarDensitySelector />
  //       <GridToolbarExport />

  //       <PreferenceButton onClick={handleButtonClick} />
  //     </GridToolbarContainer>
  //   );
  // }

  const handleButtonClick = async () => {
    const payload: any = {
      "grid-auditTrail": JSON.stringify({
        columnVisibility: columnVisibilityModel,
        // sort: {
        //   column: "changeId",
        //   order: "desc",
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
        setLoading(true);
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

          currentData["grid-auditTrail"] = payload["grid-auditTrail"];

          localStorage.setItem("userPreferences", JSON.stringify(currentData));
          setOpenPreferenceSnackbar(true);

          setLoading(false);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
        }
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.error || "An error occurred");
      console.error("An error occurred:", error);
    }
  };

  const handleFilterModelChange = async (newModel: GridFilterModel) => {
    setFilterModel(newModel);
    getTreatmentlist(newModel);
  };

  const handleClosePreferenceSnackbar = () => {
    setOpenPreferenceSnackbar(false);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setOpenDiffModal(false);
  };

  return (
    <>
      <Grid container>
        <Grid xs={8}>
          {/* <Typography variant="h4" gutterBottom>
            {t("sidebar.auditTrail")}
          </Typography> */}
        </Grid>

        <Grid xs={12}>
          {errorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"}>
                <Alert severity="error">{errorMessage}</Alert>
              </Box>
            </Grid>
          )}
          <div style={{ height: "calc(100vh - 12rem)", width: "100%" }}>
            <DataGrid
              rows={treatmentlist}
              columns={allColumns}
              columnHeaderHeight={40}
              rowHeight={40}
              filterMode="server"
              pageSizeOptions={[5, 10, 25, 50, 100]}
              paginationModel={paginationModel}
              rowCount={totalDataCount}
              paginationMode="server"
              onPaginationModelChange={setPaginationModel}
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
              density={density}
              onDensityChange={(value) => setDensity(value)}
              filterModel={filterModel}
              onFilterModelChange={handleFilterModelChange}
              columnVisibilityModel={columnVisibilityModel}
              onColumnVisibilityModelChange={(newModel) =>
                setColumnVisibilityModel(newModel)
              }
              sortModel={sortModel}
              onSortModelChange={(newModel) => {
                setSortModel(newModel);
              }}
              getRowId={(row: any) => row.changeId}
              sx={{
                "& .super-app-theme--header": {
                  backgroundColor: "#ddd",
                  color: "black",
                },
              }}
            />
          </div>
        </Grid>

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

        <Modal open={openModal} onClose={handleCloseModal}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 900,
              maxHeight: "80vh",
              bgcolor: "background.paper",
              boxShadow: 24,
              p: 2,
              display: "flex",
              flexDirection: "column",
              borderRadius: 2,
              border: "1px solid #ccc",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography
                variant="h4"
                component="h2"
                sx={{ fontWeight: "bold", color: "primary.main" }}
              >
                Detail
              </Typography>
              <IconButton onClick={handleCloseModal} color="secondary">
                <CloseIcon />
              </IconButton>
            </Box>

            <Box
              sx={{
                flex: 1,
                overflowY: "auto",
                p: 2,
                bgcolor: "#f9f9f9",
                borderRadius: 1,
                border: "1px solid #e0e0e0",
              }}
            >
              {modalContent ? (
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-all",
                    backgroundColor: "#fafafa",
                    borderRadius: "4px",
                    overflowX: "auto",
                  }}
                >
                  {modalContent.New ? (
                    <TableContainer
                      component={Paper}
                      sx={{ maxHeight: "100vh" }}
                    >
                      <Table stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: "bold" }}>
                              Old
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold" }}>
                              New
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow>
                            <TableCell sx={{ verticalAlign: "top" }}>
                              <code>Null</code>
                            </TableCell>
                            <TableCell sx={{ verticalAlign: "top" }}>
                              <code>
                                {JSON.stringify(modalContent.New, null, 2)}
                              </code>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : modalContent.deleted ? (
                    <TableContainer
                      component={Paper}
                      sx={{ maxHeight: "100vh" }}
                    >
                      <Table stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: "bold" }}>
                              Deleted
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow>
                            <TableCell sx={{ verticalAlign: "top" }}>
                              <code>
                                {JSON.stringify(modalContent.deleted, null, 2)}
                              </code>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <TableContainer
                      component={Paper}
                      sx={{ maxHeight: "100vh" }}
                    >
                      <Table stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: "bold" }}>
                              Original
                            </TableCell>
                            <TableCell sx={{ fontWeight: "bold" }}>
                              Updated
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow>
                            <TableCell sx={{ verticalAlign: "top" }}>
                              {/* here */}
                              <code>
                                {JSON.stringify(modalContent.original, null, 2)}
                              </code>
                            </TableCell>
                            <TableCell sx={{ verticalAlign: "top" }}>
                              <code>
                                {JSON.stringify(modalContent.updated, null, 2)}
                              </code>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </pre>
              ) : (
                <Typography variant="body1" color="text.secondary">
                  Loading...
                </Typography>
              )}
            </Box>
          </Box>
        </Modal>

        <Modal open={openDiffModal} onClose={handleCloseModal}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 900,
              maxHeight: "80vh",
              bgcolor: "background.paper",
              boxShadow: 24,
              p: 2,
              display: "flex",
              flexDirection: "column",
              borderRadius: 2,
              border: "1px solid #ccc",
            }}
          >
            <Typography variant="h6" gutterBottom>
              Differences
            </Typography>
            <IconButton
              aria-label="close"
              onClick={() => setOpenDiffModal(false)}
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon />
            </IconButton>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Key</TableCell>
                    <TableCell>Original</TableCell>
                    <TableCell>Updated</TableCell>
                  </TableRow>
                </TableHead>
                {/* <TableBody>
                                    {diffContent && diffContent.map((diff: any, index: number) => (
                                        <TableRow key={index}>
                                            <TableCell>{diff.key}</TableCell>
                                            <TableCell>{diff.original}</TableCell>
                                            <TableCell>{diff.updated}</TableCell>
                                        </TableRow>
                                    ))}

                                </TableBody> */}
                <TableBody>
                  {diffContent &&
                    diffContent.map((diff: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{diff.key}</TableCell>
                        {/* <TableCell><pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{JSON.stringify(JSON.parse(diff.original, null, 2))}</pre></TableCell>
                                            <TableCell><pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{JSON.stringify(JSON.parse(diff.updated, null, 2))}</pre></TableCell> */}
                        <TableCell>
                          <code
                            style={{
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            {formatContent(diff.original)}
                          </code>
                        </TableCell>
                        <TableCell>
                          <code
                            style={{
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            {formatContent(diff.updated)}
                          </code>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Modal>
      </Grid>
    </>
  );
}