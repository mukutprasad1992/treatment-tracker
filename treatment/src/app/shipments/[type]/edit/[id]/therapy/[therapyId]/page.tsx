
"use client"
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next';
import {
    Alert,
    Box,
    CircularProgress,
    Snackbar,
    Tooltip,
    Autocomplete,
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Divider,
    backdropClasses,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    DialogProps,
    DialogContentText,
    Grid,
    TextField,
    Button,
    Typography,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { ArrowDropDownIcon, DatePicker } from "@mui/x-date-pickers";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import dayjs from 'dayjs';
import AttributeForm from '@/app/components/AttributeForm';
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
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

const ShipmentEdit = (params: any) => {
    const contentType: any = params.params.type
    const contentId: any = params.params.id;
    const therapyId: any = params.params.therapyId


    const [labels, setLabels] = useState<any>({});
    const [loading, setLoading] = useState(false);
    const [entitySampleShipment, setEntitySampleShipment] = useState<any[]>([]);
    const [formDataArray, setFormDataArray] = useState<any[]>([]);
    const [allLabels, setAllLabels] = useState<any>([]);
    const { t, i18n } = useTranslation();
    const [language, setLanguage] = useState<any>(languages[0]);
    const router = useRouter();
    const [errorMessage, setErrorMessage] = useState("");
    const [openShipmentSnackbar, setOpenShipmentSnackbar] = useState(false);
    const initialShipmentData = {
        courierId: "",
        schedulePickupDate: null,
        scheduleDeliveryDate: null,
        actualPickupDateTime: null,
        actualDeliveryDateTime: null,
        packageWeight: "",
        packageQuantity: "",
        shippingInstructions: "",
        content: "",
        sampleType: "",
        wayBill: "",
        trackingURL: "",
        shipperContactName: "",
        shipperContactPhone: "",
        shipperContactEmail: "",
        consigneeContactPhone: "",
        consigneeContactName: "",
        consigneeContactEmail: "",
        originSiteId: "",
        destinationSiteId: "",
        orderId: "",
        coiNumber: ""

    }
    const locationInitialData = {
        siteName: "",
        address1: "",
        address2: "",
        city: "",
        state: "",
        zipCode: "",
        country: ""
    }
    const [shipmentData, setShipmentData] = useState<any>(initialShipmentData);
    const [pickupLocation, setPickupLocation] = useState<any>(locationInitialData);
    const [deliveryLocation, setDeliveryLocation] = useState<any>(locationInitialData)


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
                                updatedLabels["order"] = defaultLabels["order"];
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
        const getPickUpLocation = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    setLoading(true);

                    const url = `${baseUrl}sites/${shipmentData?.originSiteId}`;
                    const response = await fetch(url, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        setLoading(false);
                        const data = await response.json();
                        const defaultLabels: any = t("Treatment", { returnObjects: true });
                        const updatedLabels: any = {};

                        data?.labels?.forEach((label: any) => {
                            if (label.language === i18n.language) {
                                updatedLabels[label.key] = label.newLabel || label.defaultLabel;
                            } else {
                                updatedLabels["order"] = defaultLabels["order"];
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
            getPickUpLocation();
        }

    }, [router, i18n.language, therapyId, t, language]);

    useEffect(() => {
        const getbookshipmentdetails = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    const url = `${baseUrl}order/getbookshipmentdetails/${contentId}/${therapyId}`;
                    const response = await fetch(url, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        const data = await response.json();
                        if (data?.entityTypeShipment.length > 0) {
                            setEntitySampleShipment(data?.entityTypeShipment);
                        }

                        const sampleData = data.bookshipmentdetails[0];
                        // let getParsedPackageInfo = JSON.parse(sampleData?.packageInfo);

                        let getParsedPackageInfo = sampleData?.packageInfo;

                        if (getParsedPackageInfo instanceof String) {
                            getParsedPackageInfo = JSON.parse(sampleData?.packageInfo); //Parsed Package Info
                        }
                        setShipmentData({
                            courierId: sampleData?.courierId,
                            scheduleDeliveryDate: sampleData?.scheduleDeliveryDate ? dayjs(sampleData?.scheduleDeliveryDate) : null,
                            actualPickupDateTime: sampleData?.actualPickupDateTime ? dayjs(sampleData?.actualPickupDateTime) : null,
                            actualDeliveryDateTime: sampleData?.actualDeliveryDateTime ? dayjs(sampleData?.actualDeliveryDateTime) : null,
                            schedulePickupDate: sampleData.schedulePickupDate ? dayjs(sampleData.schedulePickupDate) : null,
                            packageWeight: getParsedPackageInfo?.weight,
                            packageQuantity: getParsedPackageInfo?.quantity,
                            shippingInstructions: sampleData.additionalNotes,
                            content: contentType,
                            sampleType: "",
                            wayBill: sampleData.waybill,
                            trackingURL: sampleData.trackingUrl,
                            shipperContactName: sampleData.shipperContactName,
                            shipperContactPhone: sampleData.shipperContactPhone,
                            shipperContactEmail: sampleData.shipperContactEmail,
                            consigneeContactPhone: sampleData.consigneeContactPhone,
                            consigneeContactName: sampleData.consigneeContactName,
                            consigneeContactEmail: sampleData.consigneeContactEmail,
                            originSiteId: sampleData.originSiteId,
                            destinationSiteId: sampleData.destinationSiteId,
                            orderId: sampleData.orderId,
                            coiNumber: sampleData.coiNumber

                        })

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
        if (contentType == 'Sample' && contentId && therapyId) {
            getbookshipmentdetails();
        }
    }, [router, contentId, therapyId]);

    useEffect(() => {
        const getbookshipmentdetailsofproduct = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    const url = `${baseUrl}order/getbookshipmentProddetails/${contentId}/${therapyId}`;
                    const response = await fetch(url, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        const data = await response.json();
                        if (data?.entityTypeShipment.length > 0) {
                            setEntitySampleShipment(data?.entityTypeShipment);
                        }
                        const productData = data.bookshipmentProddetails[0];
                        // let getParsedPackageInfo = JSON.parse(productData?.packageInfo);

                        let getParsedPackageInfo = productData?.packageInfo;

                        if (getParsedPackageInfo instanceof String) {
                            getParsedPackageInfo = JSON.parse(productData?.packageInfo); //Parsed Package Info
                        }
                        setShipmentData({
                            courierId: productData?.courierId,
                            scheduleDeliveryDate: productData?.scheduleDeliveryDate ? dayjs(productData?.scheduleDeliveryDate) : null,
                            actualPickupDateTime: productData?.actualPickupDateTime ? dayjs(productData?.actualPickupDateTime) : null,
                            actualDeliveryDateTime: productData?.actualDeliveryDateTime ? dayjs(productData?.actualDeliveryDateTime) : null,
                            schedulePickupDate: productData.schedulePickupDate ? dayjs(productData.schedulePickupDate) : null,
                            packageWeight: getParsedPackageInfo?.weight,
                            packageQuantity: getParsedPackageInfo?.quantity,
                            shippingInstructions: productData.additionalNotes,
                            content: contentType,
                            sampleType: "",
                            wayBill: productData.waybill,
                            trackingURL: productData.trackingUrl,
                            shipperContactName: productData.shipperContactName,
                            shipperContactPhone: productData.shipperContactPhone,
                            shipperContactEmail: productData.shipperContactEmail,
                            consigneeContactPhone: productData.consigneeContactPhone,
                            consigneeContactName: productData.consigneeContactName,
                            consigneeContactEmail: productData.consigneeContactEmail,
                            originSiteId: productData.originSiteId,
                            destinationSiteId: productData.destinationSiteId,
                            orderId: productData.orderId,
                            coiNumber: productData.coiNumber

                        })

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
        if (contentType == 'Product' && contentId && therapyId) {

            getbookshipmentdetailsofproduct();
        }
    }, [router, contentId, therapyId]);

    useEffect(() => {
        const getPickUpLocation = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    setLoading(true);

                    const url = `${baseUrl}sites/siteId/${shipmentData?.originSiteId}`;
                    const response = await fetch(url, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        setLoading(false);
                        const data = await response.json();
                        const site = data.sites[0];
                        setPickupLocation({
                            siteName: site?.siteName,
                            address1: site?.street1,
                            address2: site?.street2,
                            city: site?.city,
                            state: site?.state,
                            zipCode: site?.zip,
                            country: site?.country
                        })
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
        if (shipmentData?.originSiteId) {
            getPickUpLocation();
        }


    }, [router, shipmentData]);

    useEffect(() => {
        const getDeliveryLocation = async () => {
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    router.push("/login");
                } else {
                    setLoading(true);

                    const url = `${baseUrl}sites/siteId/${shipmentData?.destinationSiteId}`;
                    const response = await fetch(url, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        method: "GET",
                    });

                    if (response.ok) {
                        setLoading(false);
                        const data = await response.json();
                        const site = data.sites[0];
                        setDeliveryLocation({
                            siteName: site?.siteName,
                            address1: site?.street1,
                            address2: site?.street2,
                            city: site?.city,
                            state: site?.state,
                            zipCode: site?.zip,
                            country: site?.country
                        })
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
        if (shipmentData?.destinationSiteId) {
            getDeliveryLocation();
        }



    }, [router, shipmentData]);

    const formatDate = (date: any) => {
        const month = String(date?.$d.getMonth() + 1).padStart(2, "0");
        const day = String(date?.$d.getDate()).padStart(2, "0");
        const year = date?.$d.getFullYear();

        return `${year}-${month}-${day}`;
    };
    const handleDateChange = (key: any, newValue: any) => {
        setShipmentData((prevData: any) => ({
            ...prevData,
            [key]: newValue,
        }));
    };
    const handleCloseSnackbar = () => {
        setOpenShipmentSnackbar(false);
    }

    const saveSampleShipment = async () => {

        let payload = {
            actualPickupDateTime: shipmentData?.actualPickupDateTime?.$d
                ? formatDate(shipmentData?.actualPickupDateTime)
                : null,
            actualDeliveryDateTime: shipmentData?.actualDeliveryDateTime?.$d
                ? formatDate(shipmentData?.actualDeliveryDateTime)
                : null,

        };





        try {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
            } else {
                setLoading(true);
                const response = await fetch(`${baseUrl}order/sample/${contentId}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                });
                if (response.ok) {
                    setOpenShipmentSnackbar(true);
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


    const saveDrugShipment = async () => {

        let payload = {
            actualPickupDateTime: shipmentData?.actualPickupDateTime?.$d
                ? formatDate(shipmentData?.actualPickupDateTime)
                : null,
            actualDeliveryDateTime: shipmentData?.actualDeliveryDateTime?.$d
                ? formatDate(shipmentData?.actualDeliveryDateTime)
                : null,
            bizEntityText: "ShipDrug",

        };

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
            } else {
                setLoading(true);
                const response = await fetch(
                    `${baseUrl}order/product/${contentId}`,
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
                    setOpenShipmentSnackbar(true);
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

    return (
      <>
        {/* <Grid container spacing={4}>
          <Grid item xs={12} style={{ paddingBottom: "12px" }}>
            <Typography variant="h4" gutterBottom>
              {t("shipment.shipmentView")}
            </Typography>
          </Grid>
        </Grid> */}
        <Box
          sx={{
            border: "1px solid",
            borderColor: "grey.400",
            borderRadius: 2,
            p: 5,
            position: "relative",
          }}
        >
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6}>
              <Box sx={{ p: 0 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-evenly",
                    padding: "16px 1px",
                    backgroundColor: "#EFEFEF",
                    borderRadius: "11px",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "17px" }}>
                      {t("Treatment.OrderInfo")}
                    </strong>
                  </div>
                  <div>
                    <strong style={{ fontSize: "14px" }}>
                      {labels.drugOrderId || `${t("order.drugOrderId")}`}
                    </strong>{" "}
                    : {shipmentData?.orderId}
                  </div>
                  <div>
                    <strong style={{ fontSize: "14px" }}>
                      {labels.coiNumber || `${t("order.coiNumber")}`}
                    </strong>{" "}
                    : {shipmentData?.coiNumber}
                  </div>
                </div>

                <Grid container spacing={2} style={{ marginTop: "0px" }}>
                  <Grid item xs={6}>
                    <TextField
                      margin="dense"
                      id="courier"
                      size="small"
                      label={labels?.["courier"] || `${t("order.courier")}`}
                      fullWidth
                      required
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                      value={shipmentData.courierId}
                    />
                  </Grid>
                  {contentType === "Sample" && (
                    <Grid item xs={6}>
                      <TextField
                        margin="dense"
                        id="courier"
                        size="small"
                        label={`${
                          labels.shipping || t("order.sampleDeliveryLocation")
                        }*`}
                        fullWidth
                        required
                        value={shipmentData.destinationSiteId || ""}
                        className={"readonly"}
                        InputProps={{
                          readOnly: true,
                        }}
                      />
                    </Grid>
                  )}
                  {contentType === "Product" && (
                    <Grid item xs={6}>
                      <TextField
                        margin="dense"
                        id="courier"
                        size="small"
                        label={`${
                          labels.shipping || t("order.productPickUpLocation")
                        }`}
                        fullWidth
                        required
                        value={shipmentData.originSiteId}
                        className={"readonly"}
                        InputProps={{
                          readOnly: true,
                        }}
                      />
                    </Grid>
                  )}
                </Grid>

                <Grid container spacing={2} style={{ marginTop: "0px" }}>
                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={["DatePicker"]}>
                        <DatePicker
                          label={`${
                            labels.schedulePickUpDate ||
                            t("order.schedulePickUpDate")
                          }*`}
                          value={shipmentData.schedulePickupDate}
                          format={getDateFormat}
                          sx={{ width: "100%" }}
                          readOnly={true}
                          slotProps={{
                            textField: {
                              className: "readonly",
                            },
                          }}
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>

                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={["DatePicker"]}>
                        <DatePicker
                          label={
                            labels.scheduleDeliveryDate ||
                            `${t("order.scheduleDeliveryDate")}`
                          }
                          value={shipmentData.scheduleDeliveryDate}
                          format={getDateFormat}
                          sx={{ width: "100%" }}
                          slotProps={{
                            textField: {
                              required: true,
                              className: "readonly",
                            },
                          }}
                          readOnly={true}
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                </Grid>

                <Grid container spacing={2} style={{ marginTop: "0px" }}>
                  <Grid item xs={6}>
                    <TextField
                      margin="dense"
                      id="packageWeight"
                      size="small"
                      label={
                        labels?.["packageWeight"] ||
                        `${t("order.packageWeight")}`
                      }
                      fullWidth
                      type="number"
                      required
                      value={shipmentData.packageWeight}
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      margin="dense"
                      id="packageQuantity"
                      size="small"
                      label={
                        labels?.["packageQuantity"] ||
                        `${t("order.packageQuantity")}`
                      }
                      fullWidth
                      value={shipmentData.packageQuantity}
                      required
                      type="number"
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </Grid>
                </Grid>

                <Grid container spacing={2} style={{ marginTop: "0px" }}>
                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={["DatePicker"]}>
                        <DatePicker
                          label={`${
                            labels.actualPickUpDate ||
                            t("order.actualPickupDate")
                          }`}
                          value={shipmentData.actualPickupDateTime}
                          onChange={(newValue) =>
                            handleDateChange("actualPickupDateTime", newValue)
                          }
                          format={getDateFormat}
                          sx={{ width: "100%" }}
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>

                  <Grid item xs={6}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DemoContainer components={["DatePicker"]}>
                        <DatePicker
                          label={`${
                            labels.actualDeliveryDate ||
                            t("order.actualDeliveryDate")
                          }`}
                          value={shipmentData.actualDeliveryDateTime}
                          format={getDateFormat}
                          onChange={(newValue) =>
                            handleDateChange("actualDeliveryDateTime", newValue)
                          }
                          sx={{ width: "100%" }}
                        />
                      </DemoContainer>
                    </LocalizationProvider>
                  </Grid>
                </Grid>

                <Grid container spacing={2} style={{ marginTop: "0px" }}>
                  {allLabels.length > 0 &&
                    entitySampleShipment?.map((field: any, index: number) => (
                      <Grid item xs={6} key={index}>
                        <AttributeForm
                          fields={[field]}
                          onFormDataChange={handleFormDataChange}
                          labels={labels}
                          allLabels={allLabels}
                          entityAttributeList={entitySampleShipment}
                          fieldWillBeReadOnly={true}
                        />
                      </Grid>
                    ))}
                </Grid>

                <Grid item xs={12} style={{ marginTop: "6px" }}>
                  <Autocomplete
                    freeSolo
                    options={[]}
                    value={shipmentData.shippingInstructions}
                    readOnly={true}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        margin="dense"
                        id="shippinginstructions"
                        size="small"
                        label={`${
                          labels.shippingInstructions ||
                          t("order.shippingInstructions")
                        }*`}
                        fullWidth
                        className={"readonly"}
                        InputProps={{
                          readOnly: true,
                        }}
                        multiline
                        minRows={3}
                      />
                    )}
                  />
                </Grid>

                <div>
                  <div style={{ padding: "10px" }}>
                    <strong>
                      {labels?.["content(infoOnly)"] ||
                        `${t("order.content(infoOnly)")}`}
                    </strong>
                    : {shipmentData.content}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>
                      {labels?.["sampleType"] || `${t("order.sampleType")}`}
                    </strong>
                    : {"SampleType"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>
                      {labels?.["waybill(infoOnly)"] ||
                        `${t("order.waybill(infoOnly)")}`}
                    </strong>
                    : {shipmentData.waybill ? shipmentData.waybill : "-"}
                  </div>
                  <div style={{ padding: "10px" }}>
                    <strong>
                      {labels?.["trackingUrl(infoOnly)"] ||
                        `${t("order.trackingUrl(infoOnly)")}`}
                    </strong>
                    :{" "}
                    <a
                      href={"TrackingURL"}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {shipmentData.trackingUrl
                        ? shipmentData.trackingUrl
                        : "-"}
                    </a>
                  </div>
                </div>
              </Box>
            </Grid>

            {/* Second section (25% width) */}
            <Grid item xs={12} sm={3}>
              <Box>
                <div
                  style={{
                    backgroundColor: "#EFEFEF",
                    borderRadius: "11px",
                  }}
                >
                  <div style={{ padding: "13px" }}>
                    <strong style={{ fontSize: "17px" }}>
                      {labels.pickupLocation ||
                        `${t("shipment.pickupLocation")}`}
                    </strong>
                  </div>

                  <div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.SiteName")}</strong>:{" "}
                      {pickupLocation?.siteName}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.Address1")}</strong>:{" "}
                      {pickupLocation?.address1}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.Address2")}</strong>:{" "}
                      {pickupLocation?.address2}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.City")}</strong>:
                      {pickupLocation?.city}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.State")}</strong>:
                      {pickupLocation?.state}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.ZipCode")}</strong>:{" "}
                      {pickupLocation?.zipCode}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.Country")}</strong>:{" "}
                      {pickupLocation?.country}
                    </div>
                  </div>

                  <div style={{ padding: "5px 12px" }}>
                    <TextField
                      margin="dense"
                      id="samplePickupContactName"
                      size="small"
                      label={
                        labels?.["shipperContactName"] ||
                        `${t("order.shipperContactName")}`
                      }
                      fullWidth
                      required
                      value={shipmentData.shipperContactName}
                      sx={{ background: "white" }}
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </div>
                  <div style={{ padding: "5px 12px" }}>
                    <TextField
                      margin="dense"
                      id="samplePickupContactPhone"
                      size="small"
                      label={
                        labels?.["shipperContactPhone"] ||
                        `${t("order.shipperContactPhone")}`
                      }
                      fullWidth
                      required
                      value={shipmentData.shipperContactPhone}
                      sx={{ background: "white" }}
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </div>
                  <div style={{ padding: "5px 12px" }}>
                    <TextField
                      margin="dense"
                      id="samplePickupContactEmail"
                      size="small"
                      label={
                        labels?.["shipperContactEmail"] ||
                        `${t("order.shipperContactEmail")}`
                      }
                      fullWidth
                      required
                      value={shipmentData.shipperContactEmail}
                      sx={{ background: "white" }}
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </div>
                </div>
              </Box>
            </Grid>

            {/* Third section (25% width) */}
            <Grid item xs={12} sm={3}>
              <Box>
                <div
                  style={{
                    backgroundColor: "#EFEFEF",
                    borderRadius: "11px",
                  }}
                >
                  <div style={{ padding: "13px" }}>
                    <strong style={{ fontSize: "17px" }}>
                      {labels.deliveryLocation ||
                        `${t("shipment.deliveryLocation")}`}
                    </strong>
                  </div>

                  <div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.SiteName")}</strong>:{" "}
                      {deliveryLocation?.siteName}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.Address1")}</strong>:{" "}
                      {deliveryLocation?.address1}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.Address2")}</strong>:{" "}
                      {deliveryLocation?.address2}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.City")}</strong>:
                      {deliveryLocation?.city}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.State")}</strong>:
                      {deliveryLocation?.state}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.ZipCode")}</strong>:{" "}
                      {deliveryLocation?.zipCode}
                    </div>
                    <div style={{ padding: "10px" }}>
                      <strong>{t("Treatment.Country")}</strong>:{" "}
                      {deliveryLocation?.country}
                    </div>
                  </div>
                  <div style={{ padding: "5px 12px" }}>
                    <TextField
                      margin="dense"
                      id="sampleDeliveryContactName"
                      size="small"
                      label={
                        labels?.["deliveryContactName"] ||
                        `${t("order.deliveryContactName")}`
                      }
                      fullWidth
                      required
                      value={shipmentData.consigneeContactName}
                      sx={{ background: "white" }}
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </div>
                  <div style={{ padding: "5px 12px" }}>
                    <TextField
                      margin="dense"
                      id="sampleDeliveryContactPhone"
                      size="small"
                      label={
                        labels?.["deliveryContactPhone"] ||
                        `${t("order.deliveryContactPhone")}`
                      }
                      fullWidth
                      required
                      value={shipmentData.consigneeContactPhone}
                      sx={{ background: "white" }}
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </div>
                  <div style={{ padding: "5px 12px" }}>
                    <TextField
                      margin="dense"
                      id="sampleDeliveryContactEmail"
                      size="small"
                      label={
                        labels?.["deliveryContactEmail"] ||
                        `${t("order.deliveryContactEmail")}`
                      }
                      fullWidth
                      required
                      value={shipmentData.consigneeContactEmail}
                      sx={{ background: "white" }}
                      className={"readonly"}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </div>
                </div>
              </Box>
            </Grid>
          </Grid>

          <Grid item xs={12}>
            <div style={{ marginTop: "16px", textAlign: "right" }}>
              <Button
                variant="outlined"
                size="large"
                style={{ marginRight: "8px" }}
              >
                {t("common.cancel")}
              </Button>

              <>
                <Button
                  variant="contained"
                  color="primary"
                  style={{ marginRight: "8px" }}
                  onClick={
                    contentType === "Product"
                      ? saveDrugShipment
                      : saveSampleShipment
                  }
                >
                  {t("common.save")}
                </Button>
              </>
            </div>
          </Grid>
        </Box>

        <Snackbar
          open={openShipmentSnackbar}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity="success"
            variant="filled"
          >
            Shipment Updated Successfully
          </Alert>
        </Snackbar>
      </>
    );
}

export default ShipmentEdit