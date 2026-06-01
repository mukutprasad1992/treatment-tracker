"use client"
import { Alert, Autocomplete, Box, Button, DialogActions, Grid, Snackbar, TextField, Tooltip, Typography } from '@mui/material'
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { CheckCircleOutline, HighlightOff } from '@mui/icons-material';
import { checkPermission } from '@/app/utils/utils';
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
const DetailPage = (params: any) => {
  const { t } = useTranslation();
  const router = useRouter();

  const [treatment, setTreatment] = useState({
    treatmentId: "",
    name: "",
    siteName: "",
    subjectId: "",
  });

  const [orgId, setorgId] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [therapyId, setTherapyId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOrderUniqueId, setIsOrderUniqueId] = useState(false);
  const [bloodCollectionLocation, setBloodCollectionLocation] =
    useState<any>("");
  const [bloodCollectionDate, setBloodCollectionDate] = useState<any>("");
  const [drugProductDeliveryLocation, setDrugProductDeliveryLocation] =
    useState<any>("");
  const [productOrderId, setProductOrderId] = useState<any>("");
  const [
    estimatedDrugProductDeliveryDate,
    setEstimatedDrugProductDeliveryDate,
  ] = useState<any>("");
  const [errorMessage, setErrorMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [permission, setPermission] = useState("");
  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };
  //Book Shipment
  const [isUniqueId, setIsUniqueId] = useState(false);
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [duplicateOrderIdApiCalled, setDuplicateOrderIdApiCalled] =
    useState(false);
  const [manufacturerList, setManufacturerList] = useState<any[]>([]);

  const [shipmentId, setShipmentId] = useState("");
  const [courierId, setCourierId] = useState<any>(null);
  const [schedulePickUpDate, setSchedulePickUpDate] = useState<any>("");
  const [scheduleDeliveryDate, setScheduleDeliveryDate] = useState<any>("");
  const [COINumber, setCOINumber] = useState<any>("");
  const [orderStatus, setOrderStatus] = useState<any>("");
  const [originSiteId, setOriginSiteId] = useState<any>(null);
  const [destinationSiteId, setDestinationSiteId] = useState<any>(null);
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [courierData, setCourierData] = useState<any>([]);
  const [destinationSiteName, setDestinationSiteName] = useState<any>("");
  const [originSiteName, setOriginSiteName] = useState<any>("");

  const [originSiteData, setOriginSiteData] = useState<any>([]);
  const [shipmentByOrder, setShipmentByOrder] = useState([]);
  const [shipmentData, setShipmentData] = useState({
    shipmentId: "",
    courierId: "",
    schedulePickupDate: "",
    scheduleDeliveryDate: "",
    originSiteId: "",
    destinationSiteId: "",
    additionalNotes: "",
  });
  const [errors, setErrors] = useState({
    shipmentId: "",
    courierId: "",
    schedulePickUpDate: "",
    scheduleDeliveryDate: "",
    originSiteId: "",
    destinationSiteId: "",
    additionalNotes: "",
  });

  const [orderErrors, setOrderErrors] = useState({
    orderId: "",
    bloodCollectionLocation: "",
    drugProductDeliveryLocation: "",
    bloodCollectionDate: "",
    estimatedDrugProductDeliveryDate: "",
    orgId: "",
    manufacturer: "",
  });

  useEffect(() => {
    const getTreatmentData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}treatment/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setTreatment(data.treatment[0]);
            setTherapyId(data.treatment[0].therapyId);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getTreatmentData();
  }, [router, params.params.id]);

  useEffect(() => {
    const getManufacturerlist = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}therapy/manufacturer/${therapyId}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setManufacturerList(data.manufacturerList);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error(
              "Failed to fetch manufacturer list:",
              response.statusText
            );
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getManufacturerlist();
  }, [therapyId]);

  useEffect(() => {
    const getOrderAndTreatmentByOrderId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}order/treatment/order/${params.params.orderid}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setOrderId(data?.orderAndTreatment[0]?.orderId);
            setBloodCollectionDate(
              dayjs(data?.orderAndTreatment[0]?.estimateInfusionDate)
            );
            setEstimatedDrugProductDeliveryDate(
              dayjs(data?.orderAndTreatment[0]?.estimateProductArrivalDate)
            );
            setCOINumber(data?.orderAndTreatment[0]?.coiNumber);
            setDestinationSiteName(
              data?.orderAndTreatment[0]?.destinationSiteName
            );
            setOriginSiteName(data?.orderAndTreatment[0]?.originSiteName);
            setOrderStatus(data?.orderAndTreatment[0]?.orderStatus);
            setBloodCollectionLocation(
              data?.orderAndTreatment[0]?.originSiteId
            );
            setDrugProductDeliveryLocation(
              data?.orderAndTreatment[0]?.destinationSiteId
            );
            setProductOrderId(data?.orderAndTreatment[0]?.productOrderId);
            setorgId(data?.orderAndTreatment[0]?.organizationId);
            setManufacturer(data?.orderAndTreatment[0]?.manufacturer);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    getOrderAndTreatmentByOrderId();
  }, [router, params.params.orderid, openSnackbar]);

  useEffect(() => {
    const getshipmentByOrderId = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}order/shipment/${productOrderId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setShipmentByOrder(data.order);

            setShipmentData(data.order[0]);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    };
    if (productOrderId) {
      getshipmentByOrderId();
    }
  }, [router, productOrderId]);

  useEffect(() => {
    const getCourierlist = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}courier/list`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setCourierData(data.Courierlist);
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
    getCourierlist();
  }, [router]);

  useEffect(() => {
    const getOriginSitelist = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}sites/list`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setOriginSiteData(data.sitelist);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch")
        console.error("An error occurred:", error);
      }
    };
    getOriginSitelist();
  }, [router]);

  useEffect(() => {
    setPermission(checkPermission("tt_book_shipment_p", "full"));
  }, []);

  const formatedDate = async (date: any) => {
    const month = String(date.$d.getMonth() + 1).padStart(2, "0");
    const day = String(date.$d.getDate()).padStart(2, "0");
    const year = date.$d.getFullYear();

    return `${year}-${month}-${day}`;
  };
  const saveOrder = async () => {
    if (!validateOrderFields()) {
      return;
    }
    let payload = {
      treatmentId: params.params.id,
      type: "Product",
      collectionLocation: bloodCollectionLocation,
      deliveryLocation: drugProductDeliveryLocation,
      manufacturer: manufacturer,
      orgId: orgId,
      bloodCollectionDate: await formatedDate(bloodCollectionDate),
      estimatedDrugProductDeliveryDate: await formatedDate(
        estimatedDrugProductDeliveryDate
      ),
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}order/edit/${params.params.orderid}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );
        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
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
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const submitOrder = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        // setLoading(true)
        await saveOrder();
        const response = await fetch(
          `${baseUrl}order/submitOrder?orderId=${params.params.orderid}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (response.ok) {
          setOpenSnackbar(true);
          router.push(`/treatment/edit/${params.params.id}`);
          // setLoading(false)
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          // setLoading(false)
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };
  const cancel = () => {
    router.push(`/treatment/edit/${params.params.id}`);
  };
  const handleDuplicateId = async (): Promise<void> => {
    if (!shipmentId.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        treatmentId: "Shipmeent Id is required",
      }));
    }

    setIsApiCalled(false);
    if (shipmentId !== "") {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          // setLoading(true)
          const response = await fetch(
            `${baseUrl}order/verifyShipmentid/${shipmentId}`,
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
            setIsApiCalled(true);
            setIsUniqueId(!data.isDuplicate);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setIsApiCalled(true);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setIsApiCalled(true);
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const handleDuplicateOrderId = async (): Promise<void> => {
    if (!orderId.trim()) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        orderId: "Order Id is required",
      }));
    }

    setDuplicateOrderIdApiCalled(false);
    if (orderId !== "") {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}order/verifyid/${orderId}`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          const data = await response.json();
          if (response.ok) {
            setDuplicateOrderIdApiCalled(true);
            setIsOrderUniqueId(!data.isDuplicate);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            setDuplicateOrderIdApiCalled(true);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setDuplicateOrderIdApiCalled(true);
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };
  const handleInputChange = (event: any, value: any) => {
    let data = JSON.stringify(value);

    setCourierId(value);
    if (errors.courierId) {
      if (data.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          courierId: "",
        }));
      }
    }
  };
  const handleOriginSiteChange = (event: any, value: any) => {
    errors.originSiteId = "";
    setOriginSiteId(value);
    if (errors.originSiteId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          originSiteId: "",
        }));
      }
    }
  };

  const handleBloodCollectionLocationChange = (event: any, value: any) => {
    if (value) {
      setBloodCollectionLocation(value.siteId);
    } else {
      setBloodCollectionLocation("");
    }
    orderErrors.bloodCollectionLocation = "";
    setBloodCollectionLocation(value);
    if (orderErrors.bloodCollectionLocation) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          bloodCollectionLocation: "",
        }));
      }
    }
  };

  const handleDrugDeliveryLocationChange = (event: any, value: any) => {
    if (value) {
      setDrugProductDeliveryLocation(value.siteId);
    } else {
      setDrugProductDeliveryLocation("");
    }
    orderErrors.drugProductDeliveryLocation = "";
    setDrugProductDeliveryLocation(value);
    if (orderErrors.drugProductDeliveryLocation) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          drugProductDeliveryLocation: "",
        }));
      }
    }
  };
  const handleDestinationChange = (event: any, value: any) => {
    errors.destinationSiteId = "";
    setDestinationSiteId(value);
    if (errors.destinationSiteId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          destinationSiteId: "",
        }));
      }
    }
  };

  const validateOrderFields = () => {
    //fieldorder
    const newErrors: any = {};
    let isValid = true;

    if (!bloodCollectionLocation) {
      newErrors.bloodCollectionLocation =
        "Blood Collection Location is required";
      isValid = false;
    }

    if (!drugProductDeliveryLocation) {
      newErrors.drugProductDeliveryLocation =
        "Drug Product Delivery Location is required";
      isValid = false;
    }

    if (!orgId) {
      newErrors.orgId = "Organization Id is required";
      isValid = false;
    }

    if (!manufacturer) {
      newErrors.manufacturer = "Manufacturer is required";
      isValid = false;
    }

    if (!bloodCollectionDate) {
      newErrors.bloodCollectionDate = "Blood Collection Date is required";
      isValid = false;
    }

    if (!estimatedDrugProductDeliveryDate) {
      newErrors.estimatedDrugProductDeliveryDate =
        "Estimated Drug Product Delivery Date is required";
      isValid = false;
    }

    setOrderErrors(newErrors);
    return isValid;
  };

  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!shipmentId) {
      newErrors.shipmentId = "shipmentId Id is required";
      isValid = false;
    }
    if (!courierId) {
      newErrors.courierId = "CourierId is required";
      isValid = false;
    }
    if (!originSiteId) {
      newErrors.originSiteId = "OriginSiteId is required";
      isValid = false;
    }
    if (originSiteId === destinationSiteId) {
      newErrors.originSiteId =
        "Origin Id and Destination Id cannot be the same";
      newErrors.destinationSiteId =
        "Origin Id and Destination Id cannot be the same";
      isValid = false;
    }

    if (!destinationSiteId) {
      newErrors.destinationSiteId = "Destination SiteId is required";
      isValid = false;
    }
    if (!additionalNotes) {
      newErrors.additionalNotes = "Additional Notes is required";
      isValid = false;
    }

    if (!schedulePickUpDate?.$d) {
      newErrors.state = "State is required";
      isValid = false;
    }

    if (!scheduleDeliveryDate?.$d) {
      newErrors.country = "Country is required";
      isValid = false;
    }

    if (!orgId) {
      newErrors.orgId = "orgId is required";
      isValid = false;
    }
    if (!manufacturer) {
      newErrors.manufacturer = "Manufacturer is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };
  const saveShipment = async () => {
    if (!validateFields()) {
      return;
    }
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        // setLoading(true)
        const shipmentData = {
          shipmentId: shipmentId,
          orderId: params.params.orderid,
          shipmentContent: "Product",
          sampleId: null,
          courierId: courierId,
          wayBill: "",
          trackingUrl: null,
          status: "Completed",
          originSiteId: originSiteId,
          destinationSiteId: destinationSiteId,
          additionalNotes: additionalNotes,
          schedulePickupDate: schedulePickUpDate,
          scheduleDeliveryDate: scheduleDeliveryDate,
          actualPickupDateTime: schedulePickUpDate,
          actualDeliveryDateTime: scheduleDeliveryDate,
        };

        const response = await fetch(`${baseUrl}order/bookShipment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(shipmentData),
        });
        if (response.ok) {
          setOpenSnackbar(true);
          setShipmentId("");
          setCourierId(null);
          setOriginSiteId(null);
          setDestinationSiteId(null);
          setAdditionalNotes("");
          setSchedulePickUpDate("");
          setScheduleDeliveryDate("");
          setErrorMessage("");
          router.push(`/treatment/edit/${params.params.id}`);

          // setLoading(false)
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          // setLoading(false)
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleOrgChange = (event: any, value: any) => {
    orderErrors.orgId = "";
    setorgId(value);
    let manufacturerName = manufacturerList.find(
      (ele: any) => ele.organizationId == value
    );
    setManufacturer(manufacturerName ? manufacturerName.name : "");

    if (orderErrors.orgId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          orgId: "",
        }));
      }
    }
    if (orderErrors.manufacturer) {
      if (manufacturerName && (manufacturerName.name || "").trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          manufacturer: "",
        }));
      }
    }
  };

  return (
    <>
      <Grid container spacing={2} className="actionContainer">
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Treatment Info
          </Typography>
        </Grid>

        <Grid item xs={12}>
          <Grid item xs={4}>
            <TextField
              style={{ width: "97%" }}
              margin="dense"
              id="treatmentId"
              className="readonly"
              size="small"
              label={t("Treatment.treatmentId")}
              fullWidth
              inputProps={{ readOnly: true }}
              value={treatment.treatmentId}
            />
          </Grid>
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="therapyName"
            size="small"
            className="readonly"
            label={t("Treatment.TherapyName")}
            fullWidth
            inputProps={{ readOnly: true }}
            value={treatment.name}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="sitename"
            size="small"
            className="readonly"
            label={t("Treatment.sitename")}
            fullWidth
            inputProps={{ readOnly: true }}
            value={treatment.siteName}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="subjectId"
            size="small"
            className="readonly"
            label={t("Treatment.subjectId")}
            fullWidth
            inputProps={{ readOnly: true }}
            value={treatment.subjectId}
          />
        </Grid>
      </Grid>

      <Grid
        container
        spacing={2}
        style={{ marginTop: "7px" }}
        className="actionContainer"
      >
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Order Info
          </Typography>
        </Grid>
        {errorMessage && (
          <Grid item xs={12}>
            <Box bgcolor={"error.light"}>
              <Alert severity="error">{errorMessage}</Alert>
            </Box>
          </Grid>
        )}
        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="orderId"
            size="small"
            className="readonly"
            label={t("order.orderId")}
            fullWidth
            value={orderId}
            inputProps={{ readOnly: true }}
          />
        </Grid>

        {orderStatus != "draft" && (
          <Grid item xs={4}>
            <TextField
              margin="dense"
              id="bloodCollectionLocation"
              className="readonly"
              size="small"
              label={t("order.bloodCollectionLocation")}
              fullWidth
              value={originSiteName}
              inputProps={{ readOnly: true }}
            />
          </Grid>
        )}

        {orderStatus === "draft" && (
          <Grid item xs={4} style={{ marginTop: "8px" }}>
            <Autocomplete
              id="bloodCollectionLocation"
              options={originSiteData}
              getOptionLabel={(option) => option.siteName}
              fullWidth
              value={
                originSiteData.find(
                  (option: any) => option.siteId === bloodCollectionLocation
                ) || null
              }
              onChange={(event, newValue) =>
                handleBloodCollectionLocationChange(
                  event,
                  newValue ? newValue.siteId : ""
                )
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("order.bloodCollectionLocation")}
                  error={Boolean(orderErrors.bloodCollectionLocation)}
                  helperText={orderErrors.bloodCollectionLocation}
                />
              )}
              onBlur={() => {
                if (!bloodCollectionLocation) {
                  setOrderErrors((prevErrors) => ({
                    ...prevErrors,
                    bloodCollectionLocation:
                      "Blood Collection Location is required",
                  }));
                } else {
                  setOrderErrors((prevErrors) => ({
                    ...prevErrors,
                    bloodCollectionLocation: "",
                  }));
                }
              }}
            />
          </Grid>
        )}

        {orderStatus != "draft" && (
          <Grid item xs={4}>
            <TextField
              margin="dense"
              id="drugProductDeliveryLocation"
              size="small"
              className="readonly"
              label={t("order.drugProductDeliveryLocation")}
              fullWidth
              value={destinationSiteName}
              inputProps={{ readOnly: true }}
            />
          </Grid>
        )}

        {orderStatus === "draft" && (
          <Grid item xs={4} style={{ marginTop: "8px" }}>
            <Autocomplete
              id="drugProductDeliveryLocation"
              options={originSiteData}
              getOptionLabel={(option) => option.siteName}
              fullWidth
              value={
                originSiteData.find(
                  (option: any) => option.siteId === drugProductDeliveryLocation
                ) || null
              }
              onChange={(event, newValue) =>
                handleDrugDeliveryLocationChange(
                  event,
                  newValue ? newValue.siteId : ""
                )
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("order.drugProductDeliveryLocation")}
                  error={Boolean(orderErrors.drugProductDeliveryLocation)}
                  helperText={orderErrors.drugProductDeliveryLocation}
                />
              )}
              onBlur={() => {
                if (!drugProductDeliveryLocation) {
                  setOrderErrors((prevErrors) => ({
                    ...prevErrors,
                    drugProductDeliveryLocation:
                      "Drug Delivery Location is required",
                  }));
                } else {
                  setOrderErrors((prevErrors) => ({
                    ...prevErrors,
                    drugProductDeliveryLocation: "",
                  }));
                }
              }}
            />
          </Grid>
        )}

        <Grid item xs={4} style={{ marginTop: "8px" }}>
          <Autocomplete
            id="organizationId"
            options={manufacturerList}
            getOptionLabel={(option: any) => option.organizationId}
            fullWidth
            value={
              manufacturerList?.find(
                (option: any) => option.organizationId === orgId
              ) || null
            }
            onChange={(event, newValue: any) =>
              handleOrgChange(event, newValue ? newValue.organizationId : "")
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("order.organizationId")}
                error={Boolean(orderErrors.orgId)}
                helperText={orderErrors.orgId}
              />
            )}
            onBlur={() => {
              if (!orgId) {
                setOrderErrors((prevErrors) => ({
                  ...prevErrors,
                  orgId: "OrgId is required",
                }));
              } else {
                setOrderErrors((prevErrors) => ({
                  ...prevErrors,
                  orgId: "",
                }));
              }
            }}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="description"
            size="small"
            label={t("order.manufacturer")}
            fullWidth
            value={manufacturer}
            onChange={(e) => {
              const newManufacturer = e.target.value;
              setManufacturer(newManufacturer);
              if (orderErrors.manufacturer) {
                if (newManufacturer.trim()) {
                  setOrderErrors((prevErrors) => ({
                    ...prevErrors,
                    manufacturer: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!manufacturer?.trim()) {
                setOrderErrors((prevErrors) => ({
                  ...prevErrors,
                  manufacturer: "Manufacturer is required",
                }));
              }
            }}
            error={Boolean(orderErrors.manufacturer)}
            helperText={orderErrors.manufacturer}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="order"
            size="small"
            className="readonly"
            label={t("order.status")}
            fullWidth
            value={orderStatus}
            inputProps={{ readOnly: true }}
          />
        </Grid>

        <Grid item xs={4}>
          <TextField
            margin="dense"
            id="coiNumber"
            size="small"
            className="readonly"
            label={t("order.coiNumber")}
            fullWidth
            value={COINumber}
            inputProps={{ readOnly: true }}
          />
        </Grid>

        <Grid item xs={4}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                label={t("order.bloodCollectionDate")}
                value={dayjs(bloodCollectionDate)}
                format={getDateFormat}
                onChange={(newValue: any) => {
                  setBloodCollectionDate(newValue);
                }}
                readOnly={orderStatus !== "draft"}
                slotProps={{
                  textField: {
                    error: Boolean(orderErrors.bloodCollectionDate),
                    helperText: orderErrors.bloodCollectionDate,
                  },
                }}
              />
            </DemoContainer>
          </LocalizationProvider>
        </Grid>

        <Grid item xs={4}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={["DatePicker"]}>
              <DatePicker
                label={t("order.estimatedDrugProductDeliveryDate")}
                value={dayjs(estimatedDrugProductDeliveryDate)}
                format="MM/DD/YYYY"
                onChange={(newValue: any) => {
                  setEstimatedDrugProductDeliveryDate(newValue);
                }}
                readOnly={orderStatus !== "draft"}
                slotProps={{
                  textField: {
                    error: Boolean(
                      orderErrors.estimatedDrugProductDeliveryDate
                    ),
                    helperText: orderErrors.estimatedDrugProductDeliveryDate,
                  },
                }}
              />
            </DemoContainer>
          </LocalizationProvider>
        </Grid>
      </Grid>
      {(orderStatus === "draft" || orderStatus === "in progress") && (
        <Grid item xs={12}>
          <DialogActions>
            <Button
              className='cancelButton'//  variant="outlined" size="large" 
               onClick={cancel}>
            {t("common.cancel")}
            </Button>
            <Button
              // color="primary"
              // variant="contained"
              // size="large"
              className='saveButton'
              onClick={saveOrder}
            >
              {t("buttons.saveOrder")}
            </Button>
            <Button 
              // color="primary" variant="contained" 
              className='continueButton'
              onClick={submitOrder}>
            {t("buttons.submitForApproval")}
            </Button>
          </DialogActions>
        </Grid>
      )}

      {permission === "full" && orderStatus == "approved" && (
        <Grid container spacing={2}>
          <Grid item xs={12} style={{ marginTop: "1rem" }}>
            <Typography variant="h6" gutterBottom>
              Book Shipment
            </Typography>
          </Grid>
          {errorMessage && (
            <Grid item xs={12}>
              <Box bgcolor={"error.light"} display="inline-block">
                <Alert severity="error">{errorMessage}</Alert>
              </Box>
            </Grid>
          )}

          <Grid item xs={4}>
            <TextField
              margin="dense"
              id="shipmentId"
              size="small"
              label={t("shipment.shipmentId")}
              fullWidth
              value={
                shipmentData?.shipmentId ? shipmentData?.shipmentId : shipmentId
              }
              onBlur={handleDuplicateId}
              error={Boolean(errors.shipmentId)}
              helperText={errors.shipmentId}
              className={shipmentByOrder.length ? "readonly" : ""}
              inputProps={{
                readOnly: shipmentByOrder.length > 0,
              }}
              onChange={(e) => {
                const newShipmentId = e.target.value;
                setShipmentId(newShipmentId);
                if (errors.shipmentId) {
                  if (newShipmentId.trim()) {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      shipmentId: "",
                    }));
                  }
                }
              }}
              InputProps={{
                endAdornment:
                  shipmentId && isApiCalled ? (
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

          {/* Courier Id When Read Only */}
          {shipmentByOrder.length === 1 && (
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="courierId"
                size="small"
                label={t("shipment.courierId")}
                className="readonly"
                fullWidth
                value={
                  courierData.find(
                    (courier: any) => courier.id === shipmentData?.courierId
                  )?.courierName || ""
                }
                inputProps={{ readOnly: true }}
              />
            </Grid>
          )}

          {/* Courier Id When Adding */}

          {shipmentByOrder.length === 0 && (
            <Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="courierId"
                options={courierData}
                getOptionLabel={(option) => option.courierName}
                fullWidth
                autoHighlight
                value={courierId?.id}
                onChange={(event, newValue) =>
                  handleInputChange(event, newValue ? newValue.id : "")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("shipment.courierId")}
                    error={Boolean(errors.courierId)}
                    helperText={errors.courierId}
                  />
                )}
                onBlur={() => {
                  if (!courierId) {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      courierId: "courier Id is required",
                    }));
                  } else {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      courierId: "",
                    }));
                  }
                }}
              />
            </Grid>
          )}

          {/* originSite Id When Read Only */}

          {shipmentByOrder.length === 1 && (
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="originSiteId"
                size="small"
                className="readonly"
                label={t("shipment.originSiteId")}
                fullWidth
                value={
                  originSiteData.find(
                    (siteId: any) =>
                      siteId.siteId === shipmentData?.originSiteId
                  )?.siteName || ""
                }
                inputProps={{ readOnly: true }}
              />
            </Grid>
          )}

          {/* originSite Id When Adding */}

          {shipmentByOrder.length === 0 && (
            <Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="originSiteId"
                options={originSiteData}
                getOptionLabel={(option) => option.siteName}
                fullWidth
                autoHighlight
                value={originSiteId?.siteId}
                onChange={(event, newValue) =>
                  handleOriginSiteChange(event, newValue ? newValue.siteId : "")
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("shipment.originSiteId")}
                    error={Boolean(errors.originSiteId)}
                    helperText={errors.originSiteId}
                  />
                )}
                onBlur={() => {
                  if (!originSiteId) {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      originSiteId: "origin Site Id is required",
                    }));
                  } else {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      originSiteId: "",
                    }));
                  }
                }}
              />
            </Grid>
          )}

          {/* Destination Id When Read Only */}

          {shipmentByOrder.length === 1 && (
            <Grid item xs={4}>
              <TextField
                margin="dense"
                id="destinationSiteId"
                size="small"
                className="readonly"
                label={t("shipment.destinationSiteId")}
                fullWidth
                value={
                  originSiteData.find(
                    (siteId: any) =>
                      siteId.siteId === shipmentData?.destinationSiteId
                  )?.siteName || ""
                }
                inputProps={{ readOnly: true }}
              />
            </Grid>
          )}

          {/* Destination Id When Adding */}
          {shipmentByOrder.length === 0 && (
            <Grid item xs={4} style={{ marginTop: "7px" }}>
              <Autocomplete
                id="destinationSiteId"
                options={originSiteData}
                getOptionLabel={(option) => option.siteName}
                fullWidth
                value={destinationSiteId?.siteId}
                onChange={(event, newValue) =>
                  handleDestinationChange(
                    event,
                    newValue ? newValue.siteId : ""
                  )
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("shipment.destinationSiteId")}
                    error={Boolean(errors.destinationSiteId)}
                    helperText={errors.destinationSiteId}
                  />
                )}
                onBlur={() => {
                  if (!destinationSiteId) {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      destinationSiteId: "destination Site Id is required",
                    }));
                  } else {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      destinationSiteId: "",
                    }));
                  }
                }}
              />
            </Grid>
          )}

          <Grid item xs={4}>
            <TextField
              margin="dense"
              id="additionalNotes"
              size="small"
              label={t("shipment.additionalNotes")}
              fullWidth
              value={
                shipmentData?.additionalNotes
                  ? shipmentData?.additionalNotes
                  : additionalNotes
              }
              error={Boolean(errors.additionalNotes)}
              helperText={errors.additionalNotes}
              className={shipmentByOrder.length ? "readonly" : ""}
              inputProps={{
                readOnly: shipmentByOrder.length > 0,
              }}
              onChange={(e) => {
                const newNotes = e.target.value;
                setAdditionalNotes(newNotes);
                if (errors.additionalNotes) {
                  if (newNotes.trim()) {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      additionalNotes: "",
                    }));
                  }
                }
              }}
            />
          </Grid>

          <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("shipment.schedulePickUpDate")}
                  value={dayjs(
                    shipmentData?.schedulePickupDate
                      ? shipmentData?.schedulePickupDate
                      : schedulePickUpDate
                  )}
                  format="MM/DD/YYYY"
                  onChange={(newValue: any) => {
                    setSchedulePickUpDate(newValue);
                  }}
                  readOnly={shipmentByOrder.length > 0}
                  slotProps={{
                    textField: {
                      error: Boolean(errors.schedulePickUpDate),
                      helperText: errors.schedulePickUpDate,
                    },
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>
          <Grid item xs={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={["DatePicker"]}>
                <DatePicker
                  label={t("shipment.scheduleDeliveryDate")}
                  value={dayjs(
                    shipmentData?.scheduleDeliveryDate
                      ? shipmentData?.scheduleDeliveryDate
                      : scheduleDeliveryDate
                  )}
                  format="MM/DD/YYYY"
                  onChange={(newValue: any) => {
                    setScheduleDeliveryDate(newValue);
                  }}
                  readOnly={shipmentByOrder.length > 0}
                  slotProps={{
                    textField: {
                      error: Boolean(errors.scheduleDeliveryDate),
                      helperText: errors.scheduleDeliveryDate,
                    },
                  }}
                />
              </DemoContainer>
            </LocalizationProvider>
          </Grid>

          {shipmentByOrder.length === 0 && (
            <Grid item xs={12}>
              <DialogActions>
                <Button 
                  className='cancelButton'
                  // variant="outlined" size="large" 
                  onClick={cancel}>
                {t("common.cancel")}
                </Button>
                <Button
                  // color="primary"
                  // variant="contained"
                  className='saveButton'
                  onClick={saveShipment}
                >
                  {t("common.save")}
                </Button>
              </DialogActions>
            </Grid>
          )}
        </Grid>
      )}

      <Snackbar
        open={openSnackbar}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Submitted Successfully"}
        </Alert>
      </Snackbar>
    </>
  );
};

export default DetailPage