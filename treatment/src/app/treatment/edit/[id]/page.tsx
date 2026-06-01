"use client";
import React, { useEffect, useRef, useState } from "react";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useTranslation } from "next-i18next";
import { useRouter, useSearchParams } from "next/navigation";
import MessageOutlinedIcon from "@mui/icons-material/MessageOutlined";
import CloseIcon from "@mui/icons-material/Close";
import {
  Alert,
  Box,
  CircularProgress,
  Snackbar,
  Tooltip,
  Autocomplete,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  DialogProps,
  DialogContentText,
  Paper,
  Link,
} from "@mui/material";
import { CheckCircleOutline, HighlightOff } from "@mui/icons-material";
import { GridColDef } from "@mui/x-data-grid";
import {
  DATE_FORMAT,
  dateFormat,
  dateTimezoneFormat,
} from "../../../utils/utils";
import { checkPermission } from "@/app/utils/utils";
import dayjs, { Dayjs } from "dayjs";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  AirplaneIcon as ShipIcon,
  PersonIcon as OnboardIcon,
  CellsIcon as ManufactureIcon,
  MonitorIcon as OrderIcon,
  RaceFlagIcon as FinalizeIcon,
  ClickboardIcon as BookShipmentIcon,
  CheckMarkIcon as ApproveIcon,
  CollectIcon,
  InfuseIcon,
} from "../../../components/Icons";

import TreatmentProcessStepper from "@/app/components/TreatmentProcessStepper";
import ApproveDrugOrder from "@/app/components/ApproveDrugOrder";
import { validatePhoneNumber, validateEmail } from "@/app/utils/utils";
import TreatmentChangeHistory from "@/app/components/TreatmentChangeHistory";
import PatientOnboard from "@/app/components/treatment/PatientOnboard";
import DrugProductOrder from "@/app/components/treatment/DrugProductOrder";
import DrugProductOrderReview from "@/app/components/treatment/DrugProductOrderReview";
import SampleShipmentBooking from "@/app/components/treatment/SampleShipmentBooking";
import SampleCollection from "@/app/components/treatment/SampleCollection";
import SampleShipment from "@/app/components/treatment/SampleShipment";
import Manufacturing from "@/app/components/treatment/Manufacturing";
import DrugProductShipmentBooking from "@/app/components/treatment/DrugProductShipmentBooking";
import DrugProductShipment from "@/app/components/treatment/DrugProductShipment";
import Infusion from "@/app/components/treatment/Infusion";



interface StepData {
  image: string;
  key: number;
  label: string;
  icon: JSX.Element;
}

const OrderInfoBox = ({
  orderId,
  coiNumber,
  t,
  labels,
  viewWidth = "100%",
}: any) => {
  return (
    <Box
      width={viewWidth}
      sx={{
        // display: "flex",
        // justifyContent: "space-evenly",
        padding: "10px 15px",
        backgroundColor: "#EFEFEF",
        borderRadius: "11px",
      }}
    >
      <Box>
        <strong style={{ fontSize: "17px" }}>{t("Treatment.OrderInfo")}</strong>
      </Box>
      <Box
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "2px 0px",
        }}
      >
        <Box>
          <strong style={{ fontSize: "14px" }}>
            {labels.drugOrderId || `${t("order.drugOrderId")}`}
          </strong>
          : {orderId}
        </Box>
        <Box>
          <strong style={{ fontSize: "14px" }}>
            {labels.coiNumber || `${t("order.coiNumber")}`}
          </strong>
          : {coiNumber}
        </Box>
      </Box>
    </Box>
  );
};
const getDateTimeFormat = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT;
const getDateFormat = process.env.NEXT_PUBLIC_DATE_FORMAT;
const steps: StepData[] = [
  {
    image: "../../assets/images/person.svg",
    key: 0,
    label: "onboardPatient",
    icon: <OnboardIcon />,
  },
  {
    image: "../../assets/images/monitor.svg",
    key: 1,
    label: "orderDrug",
    icon: <OrderIcon />,
  },
  {
    image: "../../assets/images/race-flag.svg",
    key: 2,
    label: "finalizeDrugOrder",
    icon: <FinalizeIcon />,
  },
  {
    image: "../../assets/images/check-mark.svg",
    key: 3,
    label: "approveDrugOrder",
    icon: <ApproveIcon />,
  },
  {
    image: "../../assets/images/schedule-shipping.svg",
    key: 4,
    label: "bookSampleShipment",
    icon: <BookShipmentIcon />,
  },
  {
    image: "../../assets/images/collect.svg",
    key: 5,
    label: "collectSample",
    icon: <CollectIcon />,
  },
  {
    image: "../../assets/images/shipping3.svg",
    key: 6,
    label: "shipSample",
    icon: <ShipIcon />,
  },
  {
    image: "../../assets/images/cells.svg",
    key: 7,
    label: "manufactureDrug",
    icon: <ManufactureIcon />,
  },
  {
    image: "../../assets/images/schedule-shipping.svg",
    key: 8,
    label: "bookDrugShipment",
    icon: <BookShipmentIcon />,
  },
  {
    image: "../../../assets/images/shipping3.svg",
    key: 9,
    label: "shipDrug",
    icon: <ShipIcon />,
  },
  {
    image: "../../assets/images/infuse.svg",
    key: 10,
    label: "infuse",
    icon: <InfuseIcon />,
  },
];
/* eslint-disable react-hooks/exhaustive-deps */

// const languages = [
//   {
//     name: "English",
//     value: "en",
//   },
//   {
//     name: "German",
//     value: "de",
//   },
//   {
//     name: "French",
//     value: "fr",
//   },
// ];

type FormField =
  | "collectionDateTime"
  | "din"
  | "dinConfirmation"
  | "dinVolume"
  | "cellCountViability"
  | "cryobagId"
  | "cryobagIDcon";

interface OrderParams {
  orderId: string;
  workId: string;
}

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const EditTreatment = (params: any) => {
  const [loading, setLoading] = useState(false);
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useState<any>(i18n.language);
  const router = useRouter();
  const [value, setValue] = useState("order");
  const [open, setOpen] = useState(false);
  const [openDialogForWaybill, setOpenDialogForWaybill] = useState(false);
  const [
    openDialogForDrugProductOrderHistory,
    setOpenDialogForDrugProductOrderHistory,
  ] = useState(false);

  const [
    openDialogForProductOrderApprovalHistory,
    setOpenDialogForProductOrderApprovalHistory,
  ] = useState(false);

  const [treatmentComment, setAddComment] = useState("");
  const [orderId, setOrderId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [bloodCollectionLocation, setBloodCollectionLocation] =
    useState<any>("");
  const [bloodCollectionDate, setBloodCollectionDate] = useState<any>("");
  const [drugProductDeliveryLocation, setDrugProductDeliveryLocation] =
    useState<any>("");
  const [
    estimatedDrugProductDeliveryDate,
    setEstimatedDrugProductDeliveryDate,
  ] = useState<any>("");
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const journeyStagesLang: any = {
    "Patient Onboard": t("Treatment.ribbon.onboardPatient"),
    "Drug Product Order": t("Treatment.ribbon.orderDrug"),
    "Sample Collection": t("Treatment.ribbon.collectSample"),
    "Drug Production": t("Treatment.ribbon.drugProduction"),
    Infusion: t("Treatment.ribbon.infuse"),
  };
  const attributeFormRef = useRef<any>(null);

  const [orderList, setOrderList] = useState<any>([]);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [openErrorSnackbar, setOpenErrorSnackbar] = useState(false);
  const [openShipSampleSnackbar, setOpenShipSampleSnackbar] = useState(false);
  const [openDrugSnackbar, setOpenDrugSnackbar] = useState(false);
  const [orderUpdatedSnackbar, setOrderUpdatedSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastUpdatedAt, setLastUpdatedAt] = useState<any>(null);

  const [treatmentId, setTreatment] = useState("");
  const [therapyId, setTherapyId] = useState("");
  const [auto_treat_Id, setAuto_treat_Id] = useState("");
  const [siteName, setSiteName] = useState<any>("");
  const [hcpOrgId, setHcpOrgId] = useState<any>("");
  const [hcpOrgName, setHcpOrgName] = useState<any>("");
  const [subjectId, setSubjectId] = useState("");
  const [errorMessageOnSampleBook, setErrorMessageOnSampleBook] =
    useState(null);
  const [errorMessageOnProductBook, setErrorMessageOnProductBook] =
    useState(null);

  const [patientId, setPatientId] = useState("");
  const [therapyName, setTherapyName] = useState("");
  const [drugAvailabilityTime, setDrugAvailabilityTime] = useState<number>(0);
  const [productName, setProductName] = useState("");
  const [productBatchId, setProductBatchId] = useState("");
  const [originSiteData, setOriginSiteData] = useState<any>([]);
  const [manufacturerList, setManufacturerList] = useState<any>([]);
  const [cdmoOrgList, setCdmoOrgList] = useState<any>([]);

  const [orderDrugErrorMessage, setOrderDrugErrorMessage] = useState("");
  const [patientData, setPatientData] = useState<any>([]);
  const [isUniqueId, setIsUniqueId] = useState(false);
  const [isApiCalled, setIsApiCalled] = useState(false);
  const [updateToaster, setUpdateToaster] = useState(false);
  const [errors, setErrors] = useState({
    orderId: "",
    bloodCollectionLocation: "",
    drugProductDeliveryLocation: "",
    bloodCollectionDate: "",
    estimatedDrugProductDeliveryDate: "",
    orgId: "",
    batchId: "",
    manufacturer: "",
  });
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSampleBookEnable, setIsSampleBookEnable] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [orgId, setOrgId] = useState<any>("");
  const [journeySteps, setJourneySteps] = useState<any>([]);
  const [journeyStages, setJourneyStages] = useState<any>([]);
  const [manufacturer, setManufacturer] = useState<any>("");
  const [permission, setPermission] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeStep, setActiveStep] = useState("onboardPatient");
  const [loginUser, setloginUser] = useState<any>(null);
  const [openAddCommentPopup, setOpenAddCommentPopup] = useState(false);
  const [addTreatmentCommentSnackbar, setAddTreatmentCommentSnackbar] =
    useState(false);
  const [isSampleCollectionEnabled, setIsSampleCollectionEnabled] =
    useState(false);
  const [validationErrors, setValidationErrors] = useState<any>({});

  const [openHistoryDialog, setopenHistoryDialog] = React.useState(false);
  const [scroll, setScroll] = React.useState<DialogProps["scroll"]>("paper");

  const getQueryParams = useSearchParams();

  const getStepId = getQueryParams.get("stepId");
  const getOrderId = getQueryParams.get("orderid");
  const getWorkId = getQueryParams.get("workid");
  const [treatmentLoading, setTreatmentLoading] = useState(false);

  const [patientOnboarded, setPatientOnBoarded] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);
  const [sampleShipmentBooked, setSampleShipmentBooked] = useState(false);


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

  useEffect(() => {
    if (getStepId === "ApprovalDrug") {
      setActiveStep("approveDrugOrder");
    } else {
      setActiveStep("onboardPatient");
    }
  }, [getStepId]);

  const initialOrderData = {
    orderId: "",
    orderDate: dayjs(),
    orderStatus: "draft",
    treatmentId: "",
    productOrderId: "",
    sampleType: null,
    collectionLocation: null,
    scheduleCollectionDate: null,
    drugProduct: "",
    deliveryLocation: null,
    estimatedDrugDeliveryDate: null,
    manufacturer: null,
    productBatchId: "",
    targetInfusionDate: null,
    workId: null,
  };

  const initialFormEntries = [
    {
      collectionDateTime: "",
      din: "",
      dinConfirmation: "",
      dinVolume: "",
      cellCountViability: "",
      cryobagId: "",
      cryobagIDcon: "",
    },
  ];

  const [orderData, setOrderData] = useState<any>(initialOrderData);
  const [SchedulePickupDate, setSchedulePickupDate] = useState<any>(null);
  const [ScheduleDeliveryDate, setScheduleDeliveryDate] = useState<any>(null);
  const [drugProductShipmentBookingSaved, setDrugProductShipmentBookingSaved] = useState(false);

  const [SampleType, setsampleType] = useState("Blood");
  const [Content, setContent] = useState("Sample");
  const [UpdatedAt, setUpdatedAt] = useState<any>("");
  const [shippinginstructions, setshippinginstructions] = useState("");
  const [Waybill, setWaybill] = useState("");
  const [WaybillURL, setWaybillURL] = useState("");
  const [TrackingURL, setTrackingURL] = useState("");
  const [packageWeight, setPackageWeight] = useState("");
  const [packageQuantity, setPackageQuantity] = useState("");
  //For Sample
  const [samplePickupContactName, setSamplePickupContactName] = useState("");
  const [samplePickupContactPhone, setSamplePickupContactPhone] = useState("");
  const [samplePickupContactEmail, setSamplePickupContactEmail] = useState("");
  const [sampleDeliveryContactName, setSampleDeliveryContactName] =
    useState("");
  const [sampleDeliveryContactPhone, setSampleDeliveryContactPhone] =
    useState("");
  const [sampleDeliveryContactEmail, setSampleDeliveryContactEmail] =
    useState("");
  const [courierIntegrationDetails, setCourierIntegrationDetails] =
    useState<any>(null);
  //End
  //For Product
  const [productCourierId, setProductCourierId] = useState<any>(null);
  const [productSchedulePickupDate, setProductSchedulePickupDate] =
    useState<any>(null);
  const [productScheduleDeliveryDate, setProductScheduleDeliveryDate] =
    useState<any>(null);
  const [productContent, setProductContent] = useState("Product");
  const [productWaybill, setProductWaybill] = useState("");
  const [productTrackingURL, setProductTrackingURL] = useState("");
  const [productWaybillURL, setProductWaybillURL] = useState("");
  const [productPackageWeight, setProductPackageWeight] = useState("");
  const [productPackageQuantity, setProductPackageQuantity] = useState("");
  const [productShippinginstructions, setProductShippinginstructions] =
    useState("");
  const [productPickupContactName, setProductPickupContactName] = useState("");
  const [productPickupContactPhone, setProductPickupContactPhone] =
    useState("");
  const [productPickupContactEmail, setProductPickupContactEmail] =
    useState("");
  const [productDeliveryContactName, setProductDeliveryContactName] =
    useState("");
  const [productDeliveryContactPhone, setProductDeliveryContactPhone] =
    useState("");
  const [productDeliveryContactEmail, setProductDeliveryContactEmail] =
    useState("");
  const [isProductBookEnable, setIsProductBookEnable] = useState(false);
  const [bookshipmentProddetails, setBookshipmentProddetails] = useState(false);

  //End
  const [shipmentId, setShipmentId] = useState<any>("");
  const [productShipmentId, setProductShipmentId] = useState<any>("");
  const [courierList, setCourierList] = useState<any[]>([]);
  const [courierId, setcourierId] = useState<any>(null);
  const [courierId2, setcourierId2] = useState<any>(null);
  const [sitelist, setSitesList] = useState<any>([]);
  const [manufcaturerSitesList, setManufcaturerSitesList] = useState<any>([]);

  const [openSnackbarbookshipment, setopenSnackbarbookshipment] =
    useState(false);

  const [coiNumber, setcoiNumber] = useState<any>("");
  const [pickUpSiteName, setPickUpSiteName] = useState<any>("");
  const [pickUpStreet1, setPickUpStreet1] = useState("");
  const [pickUpStreet2, setPickUpStreet2] = useState("");
  const [pickUpCity, setPickUpCity] = useState("");
  const [pickUpState, setPickUpState] = useState("");
  const [pickUpZip, setPickUpZip] = useState("");
  const [pickUpCountry, setPickUpCountry] = useState("");
  const [pickSiteId, setPickSiteId] = useState("");
  const [labels, setLabels] = useState<any>({});
  const [allLabels, setAllLabels] = useState<any>([]);
  const [manufactureStartDate, setManufactureStartDate] = useState<any>(null);
  const [infusionDate, setInfusionDate] = useState<any>(null);
  const [productReadyDate, setProductReadyDate] = useState<any>(null);
  const [productExpiryDate, setProductExpiryDate] = useState<any>(null);
  const [manufactureEndDate, setManufactureEndDate] = useState<any>(null);
  const [orderSubmittedSnackbar, setOrderSubmittedSnackbar] = useState(false);
  const [order, setOrder] = useState<any>([]);
  const [Opencollectsample, setOpencollectsample] = useState(false);
  const [formEntries, setFormEntries] = useState(initialFormEntries);
  const [productOrderId, setProductOrderId] = useState<any>("");
  const [sampleId, setsampleId] = useState<any>("");
  const [isSaved, setIsSaved] = useState(false);
  const [hasData, setHasData] = useState(false);
  const [bookDrugSchedulePickupDate, setBookDrugSchedulePickupDate] =
    useState<any>(null);
  const [bookDrugScheduleDeliveryDate, setBookDrugScheduleDeliveryDate] =
    useState<any>(null);
  const [sampleActualPickUpDate, setSampleActualPickUpDate] =
    useState<any>(null);
  const [sampleActualDeliveryDate, setSampleActualDeliveryDate] =
    useState<any>(null);
  const [drugActualPickUpDate, setDrugActualPickUpDate] = useState<any>(null);
  const [drugActualDeliveryDate, setDrugActualDeliveryDate] =
    useState<any>(null);
  const [collectSampleErrors, setCollectSampleErrors] = useState<any>({});
  const [shipSampleError, setShipSampleError] = useState("");
  const [shipDrugError, setShipDrugError] = useState("");
  const [manufactureDrugDateErrors, setManufactureDrugDateErrors] = useState({
    readyDateError: "",
    expiryDateError: "",
    endDateError: "",
  });
  const [selectedSampleLocationSite, setSelectedSampleLocationSite] =
    useState<any>(null);
  const [selectedSampleLocationDetail, setSelectedSampleLocationDetail] =
    useState<any>(null);
  const [
    selectedProductDeliveryLocationSite,
    setSelectedProductDeliveryLocationSite,
  ] = useState<any>(null);
  const [selectedProductLocationSite, setSelectedProductLocationSite] =
    useState<any>(null);
  const [selectedProductLocationDetail, setSelectedProductLocationDetail] =
    useState<any>(null);
  const [sampleTypeOptions, setSampleTypeOptions] = useState([]);
  const [allTreatmentOrderSampleDetails, setAllTreatmentOrderSampleDetails] =
    useState<any>({});
  const [enrollmentDate, setEnrollmentDate] = useState<any>(null);
  const [sampleShipmentId, setSampleShipmentId] = useState("");
  const [productShipmentID, setProductShipmentID] = useState("");

  const [updatedStatusOfTreatment, setUpdatedStatusOfTreatment] =
    useState<any>(null);
    const [isRequired, setIsRequired] = useState<any>(false);

  const [bookshipmenterrors, setbookshipmenterrors] = useState({
    courierId: "",
    SchedulePickupDate: "",
    ScheduleDeliveryDate: "",
    sampleDeliveryLocation: "",
    productPickupLocation: "",
    SampleType: "",
    Content: "",
    UpdatedAt: "",
    shippinginstructions: "",
    Waybill: "",
    TrackingURL: "",
    packageWeight: "",
    packageQuantity: "",
    PickupName: "",
    DeliveryName: "",
    PickupPhone: "",
    PickupEmail: "",
    DeliveryPhone: "",
    DeliveryEmail: "",
    din: "",
    dinConfirmation: "",
    actualCollectionDatetime: "",
    dinleukopakvolume: "",
    CellCountViability: "",
    CryobagID: "",
    CryobagIDcon: "",
    productContent: "",
    productSampleType: "",
    bookDrugSchedulePickupDate: "",
    bookDrugScheduleDeliveryDate: "",
    bookDrugUpdatedAt: "",
    bookDrugshippinginstructions: "",
    courierId2,
    productSchedulePickupDate: "",
    productScheduleDeliveryDate: "",
    productShippinginstructions: "",
    productWaybill: "",
    productTrackingURL: "",
    productWaybillURL: "",
    productPackageWeight: "",
    productPackageQuantity: "",
    productPickupName: "",
    productPickupPhone: "",
    productPickupEmail: "",
    productDeliveryName: "",
    productDeliveryPhone: "",
    productDeliveryEmail: "",
  });

  const [formDataArray, setFormDataArray] = useState<any[]>([]);
  const [entityTypeOrder, setEntityTypeOrder] = useState<any[]>([]);
  const [entityTypeProduct, setEntityTypeProduct] = useState<any[]>([]);
  const [entityTypeSample, setEntityTypeSample] = useState<any[]>([]);
  const [entityProductShipment, setEntityProductShipment] = useState<any[]>([]);
  const [entitySampleShipment, setEntitySampleShipment] = useState<any[]>([]);
  const [entityTypeTreatment, setEntityTypeTreatment] = useState<any[]>([]);

  const [auditChangeAtList, setAuditChangeAtList] = useState<any>([]);
  const [historyDetails, setHistoryDetails] = useState<any>(null);

  const [therapyPhase, setTherapyPhase] = useState<any>(null);

  const handleOpenAddTreatmentComment = () => {
    setOpenAddCommentPopup(true);
  };
  const handleCloseAddCommentPopup = () => {
    setOpenAddCommentPopup(false);
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setopenSnackbarbookshipment(false);
    setOpencollectsample(false);
    setOrderSubmittedSnackbar(false);
    setOrderUpdatedSnackbar(false);
    setOpenShipSampleSnackbar(false);
    setOpenDrugSnackbar(false);
    setAddTreatmentCommentSnackbar(false);
    setOpenErrorSnackbar(false);
    setIsRequired(false);
  };

  const getLatestTreatmentStepsDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}treatment/${params.params.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );
      if (responseTreatment.ok) {
        const data = await responseTreatment.json();
        setEntityTypeOrder(data?.entityTypeOrder);
        setEntityTypeProduct(data?.entityTypeProduct);
        setEntityTypeSample(data?.entityTypeSample);
        setEntityTypeTreatment(data?.entityTypeTreatment);
        setTreatment(data.treatment[0].treatmentId);
        setTherapyName(data.treatment[0].name);
        setDrugAvailabilityTime(data.treatment[0].drugAvailabilityDelayDefault);
        setTherapyId(data?.treatment[0]?.therapyId);
        setAuto_treat_Id(data.treatment[0].id);
        setProductName(data.treatment[0]?.productName);
        setHcpOrgId(data.treatment[0].organizationId);
        setHcpOrgName(data.treatment[0].organizationName);
        setSubjectId(data.treatment[0].subjectId);
        setPatientId(data.treatment[0].patientId);
        setOrgId(data.treatment[0].organizationId);
        setJourneySteps(data.treatment[0].journeySteps);
        setJourneyStages(data.treatment[0].journeyStages);
        setEnrollmentDate(data.treatment[0]?.enrollmentDate);
        setTherapyPhase(data.treatment[0]?.phase);
        setAddComment(data.treatment[0]?.comments);
        setLastUpdatedAt(data.treatment[0]?.lastUpdateAt)
        setLoading(false);
        if (
          data?.treatment[0]?.journeyStages &&
          data?.treatment[0]?.journeyStages.length
        ) {
          const getSampleColletionStage =
            data?.treatment[0]?.journeyStages.find(
              (item: any) => item.stage === "Sample Collection"
            );
          if (getSampleColletionStage.status === 0) {
            setIsSampleCollectionEnabled(false);
          } else {
            setIsSampleCollectionEnabled(true);
          }

          const get40Status = data?.treatment[0]?.journeyStages.filter(
            (item: any) => item.status === 40
          );
          const get30Status = data?.treatment[0]?.journeyStages.filter(
            (item: any) => item.status === 30
          );
          const get20Status = data?.treatment[0]?.journeyStages.filter(
            (item: any) => item.status === 20
          );
          const get10Status = data?.treatment[0]?.journeyStages.filter(
            (item: any) => item.status === 10
          );
          if (get40Status && get40Status.length) {
            setUpdatedStatusOfTreatment(
              `${journeyStagesLang[get40Status[get40Status.length - 1]?.stage]
              } ${t("Treatment.rejected")}`
            );
          } else if (get20Status && get20Status.length) {
            setUpdatedStatusOfTreatment(
              `${journeyStagesLang[get20Status[get20Status.length - 1]?.stage]
              } ${t("Treatment.inProgess")}`
            );
          } else if (get30Status && get30Status.length) {
            console.log(
              "Get Status",
              `${journeyStagesLang[get30Status[get30Status.length - 1]?.stage]
              } ${t("Treatment.completed")}`
            );
            setUpdatedStatusOfTreatment(
              `${journeyStagesLang[get30Status[get30Status.length - 1]?.stage]
              } ${t("Treatment.completed")}`
            );
          } else {
            setUpdatedStatusOfTreatment(
              `${journeyStagesLang[get10Status[get10Status.length - 1]?.stage]
                ? journeyStagesLang[
                get10Status[get10Status.length - 1]?.stage
                ]
                : ""
              } ${t("Treatment.inProgess")}`
            );
          }
        }
      } else if (responseTreatment.status === 401) {
        setLoading(false);
        router.push("/login");
      } else {
        setLoading(false);
        const errorData = await responseTreatment.json();
        setErrorMessage(errorData.message || "An error occurred");
        console.error("An error occurred:", errorData);
      }
    } catch (error) {
      setLoading(false);
      setErrorMessage("Failed to fetch");
    }
  };

  const fetchHistoryChangeList = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const responseTreatment = await fetch(
        `${baseUrl}audit/fetchAuditOnFilter/Treatment/${treatmentId}?entitySubType=Order&entitySubId=${orderId}&changeOn=DrugProductOrderApproval`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          method: "GET",
        }
      );
      if (responseTreatment.ok) {
        const getAuditChangeAtList = await responseTreatment.json();
        setAuditChangeAtList(getAuditChangeAtList?.auditRecord);
        setLoading(false);
      } else if (responseTreatment.status === 401) {
        router.push("/login");
        setLoading(false);
      } else {
        const errorData = await responseTreatment.json();
        setErrorMessage(errorData.message || "An error occurred");
        console.error("An error occurred:", errorData);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      setErrorMessage("Failed to fetch");
    }
  };

  useEffect(() => {
    if (orderId && treatmentId) {
      fetchHistoryChangeList();
    } // Call the async function
  }, [orderId, treatmentId, journeySteps]);

  useEffect(() => {
    const updateJourneySteps = async () => {
      // Assuming `getFilteredSteps` is an async function
      const getUpdatedStepData = await getFilteredSteps(steps, journeySteps);
      if (
        getUpdatedStepData &&
        getUpdatedStepData[0] &&
        getUpdatedStepData[0].label
      ) {
        setActiveStep(getUpdatedStepData[0].label);
      }
    };
    updateJourneySteps(); // Call the async function
  }, [journeySteps]); // Add dependencies for both `journeySteps` and `steps`

  const getTreatmentAllData = async () => {
    try {
      setLoading(false);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        // setTreatmentLoading(true)
        if (params.params.id && orderId) {
          const response = await fetch(
            `${baseUrl}order/getTreatmentOrderWorkStatusDetails/${params.params.id}/${orderId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setTreatmentLoading(false);
            setLoading(false);
            setAllTreatmentOrderSampleDetails(
              data.getTreatmentOrderWorkDetails
            );

            //Set Patient Data
            setPatientData(data.getTreatmentOrderWorkDetails.patientData);
            //End

            setTreatment(
              data?.getTreatmentOrderWorkDetails?.treatmentData?.treatmentId
            );

            setEnrollmentDate(
              data?.getTreatmentOrderWorkDetails?.treatmentData?.enrollmentDate
            );

            setTherapyName(
              data.getTreatmentOrderWorkDetails.treatmentData.name
            );
            setProductName(
              data.getTreatmentOrderWorkDetails.treatmentData?.productName
            );
            setHcpOrgId(
              data.getTreatmentOrderWorkDetails.treatmentData?.organizationId
            );
            setSubjectId(
              data.getTreatmentOrderWorkDetails.treatmentData?.subjectId
            );
            setPatientId(
              data.getTreatmentOrderWorkDetails.treatmentData?.patientId
            );
            setOrgId(
              data.getTreatmentOrderWorkDetails.treatmentData.organizationId
            );
            setLastUpdatedAt(
              data.getTreatmentOrderWorkDetails.treatmentData.lastUpdateAt
            );
            // setJourneySteps(data.getTreatmentOrderWorkDetails.treatmentData.journeySteps)

            //Set Order List From API Response
            setOrder([data.getTreatmentOrderWorkDetails.orderData]);
            setOrderList(data.getTreatmentOrderWorkDetails.orderData);
            setProductOrderId(
              data.getTreatmentOrderWorkDetails.orderData?.productOrderId
            );
            setsampleId(data.getTreatmentOrderWorkDetails.orderData?.sampleId);

            const matchedCollectionLocation =
              sitelist.find(
                (option: any) =>
                  option.siteId ===
                  data.getTreatmentOrderWorkDetails.orderData?.collectionSiteId
              ) || null;
            const matchedDestinationLocation =
              sitelist.find(
                (option: any) =>
                  option.siteId ===
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.drugDeliverySiteId
              ) || null;
            const matchedCDMOOrg =
              cdmoOrgList.find(
                (option: any) =>
                  option.organizationId ===
                  data?.getTreatmentOrderWorkDetails?.orderData?.manufacturer
              ) || null;
            setOrderData({
              orderId: data.getTreatmentOrderWorkDetails.orderData?.orderId,
              workId: data.getTreatmentOrderWorkDetails.orderData?.workId,
              orderStatus: data.getTreatmentOrderWorkDetails.orderData
                ?.orderStatus
                ? data.getTreatmentOrderWorkDetails.orderData?.orderStatus
                : "draft",
              productOrderId:
                data.getTreatmentOrderWorkDetails.orderData?.productOrderId,
              sampleType:
                data.getTreatmentOrderWorkDetails.orderData?.sampleType,
              collectionLocation: matchedCollectionLocation,
              deliveryLocation: matchedDestinationLocation,
              drugProduct:
                data.getTreatmentOrderWorkDetails.orderData?.productName,
              manufacturer: matchedCDMOOrg,
              productBatchId:
                data.getTreatmentOrderWorkDetails.orderData?.batchId,
              orderDate: data.getTreatmentOrderWorkDetails.orderData?.orderDate
                ? dayjs(data.getTreatmentOrderWorkDetails.orderData?.orderDate)
                : orderData.orderDate,
              targetInfusionDate: data.getTreatmentOrderWorkDetails.orderData
                ?.targetCompletionDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.targetCompletionDate
                    ? data.getTreatmentOrderWorkDetails.orderData
                      ?.targetCompletionDate
                    : null
                )
                : null,
              estimatedDrugDeliveryDate: data.getTreatmentOrderWorkDetails
                .orderData?.actualProductArrivalDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.actualProductArrivalDate
                    ? data.getTreatmentOrderWorkDetails.orderData
                      ?.actualProductArrivalDate
                    : null
                )
                : null,
              scheduleCollectionDate: data.getTreatmentOrderWorkDetails
                .orderData?.estimateInfusionDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.estimateInfusionDate
                )
                : null,
            });
            setInfusionDate(
              data.getTreatmentOrderWorkDetails.orderData?.actualInfusionDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.actualInfusionDate
                )
                : null
            );
            setManufactureStartDate(
              data.getTreatmentOrderWorkDetails.orderData?.manufactureStartDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.manufactureStartDate
                )
                : null
            );
            setManufactureEndDate(
              data.getTreatmentOrderWorkDetails.orderData?.manufactureEndDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.manufactureEndDate
                )
                : null
            );
            setProductReadyDate(
              data.getTreatmentOrderWorkDetails.orderData?.productReadyDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.productReadyDate
                )
                : null
            );
            setProductExpiryDate(
              data.getTreatmentOrderWorkDetails.orderData?.productExpiryDate
                ? dayjs(
                  data.getTreatmentOrderWorkDetails.orderData
                    ?.productExpiryDate
                )
                : null
            );
            setProductBatchId(
              data.getTreatmentOrderWorkDetails.orderData?.batchId
            );
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.message || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        } else {
          const url = `${baseUrl}order/treatment/${params.params.id}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            const order = data.order[0];
            setOrderId(order?.orderId);
            setOrder(data.order);
            setOrderList(order);
            setProductOrderId(order?.productOrderId);
            setsampleId(order?.sampleId);
            setLoading(false);
            const matchedCollectionLocation =
              sitelist.find(
                (option: any) => option.siteId === order?.sampleCollectionSiteId
              ) || null;
            const matchedDestinationLocation =
              sitelist.find(
                (option: any) => option.siteId === order?.drugDeliverySiteId
              ) || null;
            const matchedCDMOOrg =
              cdmoOrgList.find(
                (option: any) => option.organizationId === order?.manufacturer
              ) || null;
            setOrderData({
              orderId: order?.orderId,
              workId: order?.workId,
              orderStatus: order?.orderStatus ? order?.orderStatus : "draft",
              productOrderId: order?.productOrderId,
              sampleType: order?.sampleType,
              collectionLocation: matchedCollectionLocation,
              deliveryLocation: matchedDestinationLocation,
              drugProduct: order?.productName,
              manufacturer: matchedCDMOOrg,
              productBatchId: order?.batchId,
              orderDate: order?.orderDate
                ? dayjs(order?.orderDate)
                : orderData.orderDate,
              targetInfusionDate: order?.targetCompletionDate
                ? dayjs(order?.targetCompletionDate)
                : null,
              estimatedDrugDeliveryDate: order?.actualProductArrivalDate
                ? dayjs(order?.actualProductArrivalDate)
                : null,
              scheduleCollectionDate: order?.estimateInfusionDate
                ? dayjs(order?.estimateInfusionDate)
                : null,
            });
            setInfusionDate(
              order?.actualInfusionDate
                ? dayjs(order?.actualInfusionDate)
                : null
            );
            setManufactureStartDate(
              order?.manufactureStartDate
                ? dayjs(order?.manufactureStartDate)
                : null
            );
            setManufactureEndDate(
              order?.manufactureEndDate
                ? dayjs(order?.manufactureEndDate)
                : null
            );
            setProductReadyDate(
              order?.productReadyDate ? dayjs(order?.productReadyDate) : null
            );
            setProductExpiryDate(
              order?.productExpiryDate ? dayjs(order?.productExpiryDate) : null
            );
          } else if (response.status === 401) {
            setLoading(false);
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            setLoading(false);
            // Handle other HTTP errors
            console.error("Failed to fetch roles:", response.statusText);
          }

          if (patientId) {
            const responsePatient = await fetch(
              `${baseUrl}patient/${patientId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
                method: "GET",
              }
            );
            if (responsePatient.ok) {
              const data = await responsePatient.json();
              setPatientData(data.patient[0]);
              setLoading(false);
            } else if (responsePatient.status === 401) {
              setLoading(false);
              router.push("/login");
            } else {
              const errorData = await responsePatient.json();
              setErrorMessage(errorData.message || "An error occurred");
              console.error("An error occurred:", errorData);
              setLoading(false);
            }
          }
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    // getTreatmentAllData();
    //Re Initialize After Tab Change
    setSelectedProductLocationSite(null);
    setSelectedProductLocationDetail(null);
    setProductPickupContactName("");
    setProductPickupContactPhone("");
    setProductPickupContactEmail("");
  }, [
    router,
    params.params.id,
    activeIndex,
    activeStep,
    orderId,
    sitelist,
    cdmoOrgList,
    patientId,
    updatedStatusOfTreatment,
  ]);
  useEffect(() => {
    getTreatmentAllData();
  }, [
    router,
    params.params.id,
    orderId,
    cdmoOrgList,
    activeStep,
    updatedStatusOfTreatment,
    activeIndex,
  ]);

  useEffect(() => {
    getLatestTreatmentStepsDetails();
  }, [i18n.language]);

  useEffect(() => {
    const getOriginSitelist = async () => {
      try {
        setLoading(true);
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
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    getOriginSitelist();
  }, [router]);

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
            setAllLabels(data?.labels);
            const defaultLabels: any = t("Treatment", { returnObjects: true });
            const updatedLabels: any = {};

            data?.labels?.forEach((label: any) => {
              if (!label.defaultLabel) {
                label.defaultLabel = t("therapySpecific." + label.key, {
                  lng: language.value,
                });
              }
              if (label.language === i18n.language) {
                updatedLabels[label.key] = label.newLabel || label.defaultLabel;
              } else {
                updatedLabels["order"] = defaultLabels["order"];
              }
            });
            console.log(updatedLabels);

            setLabels(updatedLabels);
          } else if (response.status === 401) {
            setLoading(false);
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

  // dialog box for waybill
  const handleOpenDialogForWaybill = () => {
    setOpenDialogForWaybill(true);
  };

  const handleCloseDialogForWaybill = () => {
    setOpenDialogForWaybill(false);
  };

  useEffect(() => {
    const getCourierIntegrationDetails = async () => {
      try {
        const getCourierDetail = courierList.find(
          (item: any) => item.courierId === courierId.courierId
        );
        if (getCourierDetail && getCourierDetail.integrationId) {
        } else {
          console.log("No External Found In Courier");
        }
      } catch (error) {
        setLoading(false);
        console.error("An error occurred:", error);
      }
    };
    getCourierIntegrationDetails();

    // After Language Change
  }, [courierId]);

  useEffect(() => {
    const getManufacturerlist = async () => {
      try {
        setLoading(true);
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
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };

    if (therapyId) {
      getManufacturerlist();
    }
  }, [router, therapyId]);

  useEffect(() => {
    const getcourierlist = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}courier/list?therapyId=${therapyId}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setCourierList(data.Courierlist);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };

    if (therapyId) {
      getcourierlist();
    }
  }, [router, therapyId, activeIndex, activeStep]);

  useEffect(() => {
    setPermission(checkPermission("tt_order_drug", "full"));
  }, []);

  useEffect(() => {
    const getManufacturWithTherapyId = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}therapy/manufacturer/${therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );

          if (response.ok) {
            const data = await response.json();
            setCdmoOrgList(data.manufacturerList);
            setLoading(false);
            if (data.manufacturerList.length === 1) {
              orderData;
            }
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("An error occurred:", errorData);
            setLoading(false);
          }
        }
      } catch (error: any) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    if (therapyId) {
      getManufacturWithTherapyId();
    }
  }, [router, therapyId]);

  useEffect(() => {
    const getSitesByOrgId = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        } else {
          const response = await fetch(`${baseUrl}sites/org/${hcpOrgId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });
          if (response.ok) {
            const data = await response.json();
            setSitesList(data.sites); //For Get Both Sites
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed  to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    if (orgId) {
      getSitesByOrgId();
    }
  }, [router, orgId, activeIndex, hcpOrgId, activeStep]);

  useEffect(() => {
    const getSitesByManufacturerOrgId = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        } else {
          const response = await fetch(
            `${baseUrl}sites/org/${orderData?.manufacturer?.organizationId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );
          if (response.ok) {
            const data = await response.json();
            setManufcaturerSitesList(data?.sites);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error: any) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    if (orderData?.manufacturer?.organizationId) {
      getSitesByManufacturerOrgId();
    }
  }, [
    router,
    orderData?.manufacturer?.organizationId,
    activeIndex,
    activeStep,
  ]);

  useEffect(() => {
    const getSamplesByTherapyId = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        } else {
          const response = await fetch(
            `${baseUrl}therapy/sample/${therapyId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );
          if (response.ok) {
            const data = await response.json();
            setSampleTypeOptions(data?.sample);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch samples:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    if (therapyId) {
      getSamplesByTherapyId();
    }
  }, [therapyId]);

  const validateFields = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!orderId.trim()) {
      newErrors.orderId = "Order Id is required";
      isValid = false;
    }

    if (!batchId.trim()) {
      newErrors.batchId = "Batch Id is required";
      isValid = false;
    }

    if (!bloodCollectionLocation.trim()) {
      newErrors.bloodCollectionLocation =
        "Blood Collection Location is required";
      isValid = false;
    }
    if (!drugProductDeliveryLocation.trim()) {
      newErrors.drugProductDeliveryLocation =
        "Drug Product Delivery Location is required";
      isValid = false;
    }
    if (!orgId.trim()) {
      newErrors.orgId = "OrgId is required";
      isValid = false;
    }
    if (!manufacturer.trim()) {
      newErrors.manufacturer = "Manufacturer is required";
      isValid = false;
    }

    if (!bloodCollectionDate || !bloodCollectionDate.$d) {
      newErrors.bloodCollectionDate = "Blood Collection Date is required";
      isValid = false;
    }
    if (
      !estimatedDrugProductDeliveryDate ||
      !estimatedDrugProductDeliveryDate.$d
    ) {
      newErrors.estimatedDrugProductDeliveryDate =
        "Estimated Drug Product Delivery Date is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };
  const formatDate = (date: any) => {
    const month = String(date?.$d.getMonth() + 1).padStart(2, "0");
    const day = String(date?.$d.getDate()).padStart(2, "0");
    const year = date?.$d.getFullYear();

    return `${year}-${month}-${day}`;
  };

  const saveOrder = async () => {
    if (!validateFields()) {
      return;
    }
    const orderData = {
      orderId,
      treatmentId: params.params.id,
      type: "Product",
      collectionLocation: bloodCollectionLocation,
      deliveryLocation: drugProductDeliveryLocation,
      organizationId: orgId,
      manufacturer,
      batchId: batchId,
      productName: "Test",
      bloodCollectionDate: await formatDate(bloodCollectionDate),
      estimatedDrugProductDeliveryDate: await formatDate(
        estimatedDrugProductDeliveryDate
      ),
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const url = isEditMode
          ? `${baseUrl}order/edit/${currentOrder.orderId}`
          : `${baseUrl}order/add`;
        const method = isEditMode ? "PUT" : "POST";

        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method,
          body: JSON.stringify(orderData),
        });

        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          setOpen(false);
          setUpdateToaster(isEditMode ? true : false);
          setIsEditMode(false);
          setCurrentOrder(null);
          setOrderId("");
          setManufacturer("");
          setEstimatedDrugProductDeliveryDate("");
          setBloodCollectionDate("");
          setBatchId("");

          // Reload data here if necessary
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occured");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleEditClick = (order: any) => {
    setIsEditMode(true);
    setCurrentOrder(order);
    setOrderId(order.orderId);
    setBloodCollectionLocation(order.originLocation);
    setBloodCollectionDate(dayjs(order.estimateInfusionDate));
    setDrugProductDeliveryLocation(order.destinationLocation);
    setEstimatedDrugProductDeliveryDate(
      dayjs(order.estimateProductArrivalDate)
    );
    setOpen(true);
  };

  const handleBloodCollectionLocationChange = (event: any, value: any) => {
    errors.bloodCollectionLocation = "";
    setBloodCollectionLocation(value);
    if (errors.bloodCollectionLocation) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          bloodCollectionLocation: "",
        }));
      }
    }
  };
  const handleOrgChange = (event: any, value: any) => {
    errors.orgId = "";

    setOrgId(value);
    let manufacturerName = manufacturerList.find(
      (ele: any) => ele.organizationId == value
    );
    setManufacturer(manufacturerName.name);

    if (errors.orgId) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          orgId: "",
        }));
      }
    }
    if (errors.manufacturer) {
      if ((manufacturerName?.name).trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          manufacturer: "",
        }));
      }
    }
  };

  const handleDrugDeliveryLocationChange = (event: any, value: any) => {
    errors.drugProductDeliveryLocation = "";
    setDrugProductDeliveryLocation(value);
    if (errors.drugProductDeliveryLocation) {
      if (value.trim()) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          drugProductDeliveryLocation: "",
        }));
      }
    }
  };

  const handleBreadcrumbClick = (step: string) => {
    setActiveStep(step);
  };
  const handleOrderChange = (field: any, value: any) => {
    setOrderData((prevState: any) => ({
      ...prevState,
      [field]: value,
    }));

    if (field === "scheduleCollectionDate" && value) {
      const estimatedDeliveryDate = dayjs(value).add(
        drugAvailabilityTime,
        "day"
      );

      setOrderData((prevState: any) => ({
        ...prevState,
        estimatedDrugDeliveryDate: estimatedDeliveryDate,
      }));
    }

    if (value) {
      setValidationErrors({
        ...validationErrors,
        [field]: "",
      });
    }
  };

  const handleSampleDeliveryLocationChange = (event: any, newValue: any) => {
    setSelectedSampleLocationSite(newValue);
    setSelectedSampleLocationDetail(newValue);
    setSampleDeliveryContactName(newValue?.contactName);
    setSampleDeliveryContactPhone(newValue?.contactPhone);
    setSampleDeliveryContactEmail(newValue?.contactEmail);
  };

  const handleDrugPickupLocationChange = (event: any, newValue: any) => {
    setSelectedProductLocationSite(newValue);
    setSelectedProductLocationDetail(newValue);
    // setPickSiteId(newValue?.siteId); // Set Site Id As Site Origin Id
    setProductPickupContactName(newValue?.contactName);
    setProductPickupContactPhone(newValue?.contactPhone);
    setProductPickupContactEmail(newValue?.contactEmail);
  };

  const statusUpdateOnApproveDrug = async () => {
    const payload = {
      treatmentId,
      status: { step: "DrugProductOrderApproval", status: 30 },
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const url = `${baseUrl}treatment/updateStatus/${treatmentId}`;
        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          getTreatmentAllData();
          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setOrderDrugErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLoading(false);
      setIsApiCalled(true);
      setOrderDrugErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const statusUpdateOnRejectDrug = async () => {
    const payload = {
      treatmentId,
      status: { step: "DrugProductOrderApproval", status: 40 },
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const url = `${baseUrl}treatment/updateStatus/${treatmentId}`;
        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          getTreatmentAllData();
          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setOrderDrugErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setIsApiCalled(true);
      setOrderDrugErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const statusUpdateOnDrugOrderSubmit = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const body = {
          treatmentId,
          status: { step: "DrugProductOrderReview", status: 30 },
        };
        const response = await fetch(
          `${baseUrl}treatment/updateStatus/${treatmentId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(body),
          }
        );
        if (response.ok) {
          setOpenSnackbar(true);
          setOrderSubmittedSnackbar(true);
          getTreatmentAllData();
          setLoading(false);
          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
          setLoading(false);
        } else {
          // setLoading(false)
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
          setLoading(false);
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
      setLoading(false);
    }
  };

  const approvePatientOnSubmit = async () => {
    const attributeExtension = await Promise.all(
      formDataArray
        .filter((ele: any) => ele.entityType === "Treatment")
        .map(async (ele: any) => {
          if (ele.dataType === "Date") {
            ele.value = dayjs(ele.value).format(getDateFormat);
          } else if (ele.dataType === "DateTime") {
            ele.value = dayjs(ele.value).format(getDateTimeFormat);
          }
          return ele;
        })
    );

    const payload = {
      treatmentId,
      auto_treat_Id,
      status: { step: "PatientOnboardApproval", status: 30 },
      attributeExtension,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const url = `${baseUrl}treatment/updateStatus/${treatmentId}`;
        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          getTreatmentAllData();
          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setOrderDrugErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setIsApiCalled(true);
      setOrderDrugErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const rejectPatientOnSubmit = async () => {
    const payload = {
      treatmentId,
      status: { step: "PatientOnboardApproval", status: 40 },
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const url = `${baseUrl}treatment/updateStatus/${treatmentId}`;
        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          getTreatmentAllData();
          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setOrderDrugErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLoading(false);
      setIsApiCalled(true);
      setOrderDrugErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const proceedToOrderOnSubmit = async () => {
    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    const attributeExtension = await Promise.all(
      formDataArray
        .filter((ele: any) => ele.entityType === "Treatment")
        .map(async (ele: any) => {
          if (ele.dataType === "Date") {
            ele.value = dayjs(ele.value).format(getDateFormat);
          } else if (ele.dataType === "DateTime") {
            ele.value = dayjs(ele.value).format(getDateTimeFormat);
          }
          return ele;
        })
    );
    const payload = {
      treatmentId,
      auto_treat_Id,
      status: { step: "PatientOnboardRequest", status: 30 },
      attributeExtension,
    };
    console.log(payload);
    setPatientOnBoarded(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const url = `${baseUrl}treatment/updateStatus/${treatmentId}`;
        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          setOpenSnackbar(true);
          setLoading(false);
          setFormDataArray([]);
          getTreatmentAllData();
          setActiveStep("orderDrug");

          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setOrderDrugErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLoading(false);
      setIsApiCalled(true);
      setOrderDrugErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const reviewOrderDrug = async () => {
    if (orderList?.orderStatus === "draft") {
      const payload = {
        treatmentId,
        status: { step: "DrugProductOrder", status: 30 },
      };

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const url = `${baseUrl}treatment/updateStatus/${treatmentId}`;
          const response = await fetch(url, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "PUT",
            body: JSON.stringify(payload),
          });
          if (response.ok) {
            setOrderUpdatedSnackbar(true);
            setLoading(false);
            await getTreatmentAllData();
            await getLatestTreatmentStepsDetails();
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            const errorData = await response.json();
            setOrderDrugErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setLoading(false);
        setIsApiCalled(true);
        setOrderDrugErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    } else {
      const errors = validateReviewToOrderFields();
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
      } else {
        const payload = {
          orderId: orderData.orderId,
          organizationId: orgId,
          collectionLocation: orderData.collectionLocation?.siteId,
          deliveryLocation: orderData.deliveryLocation.siteId,
          productName,
          manufacturer:
            cdmoOrgList.length === 1
              ? cdmoOrgList[0]?.organizationId
              : orderData.manufacturer,
          treatmentId: params.params.id,
          orderStatus: orderData.orderStatus,
          productBatchId: orderData.productBatchId,
          sampleType: orderData.sampleType,
          estimatedDrugDeliveryDate: orderData.estimatedDrugDeliveryDate
            ? await formatDate(orderData.estimatedDrugDeliveryDate)
            : null,
          orderDate: orderData.orderDate
            ? await formatDate(orderData.orderDate)
            : null,
          scheduleCollectionDate: orderData.scheduleCollectionDate
            ? await formatDate(orderData.scheduleCollectionDate)
            : null,
          targetInfusionDate: orderData.targetInfusionDate
            ? await formatDate(orderData.targetInfusionDate)
            : null,
          status: { step: "DrugProductOrder", status: 30 },
        };
        try {
          const token = localStorage.getItem("token");
          if (!token) {
            router.push("/login");
          } else {
            setLoading(true);
            const url = `${baseUrl}order/add`;
            const response = await fetch(url, {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              method: "POST",
              body: JSON.stringify(payload),
            });
            if (response.ok) {
              setOpenSnackbar(true);
              setLoading(false);
              getTreatmentAllData();
              await getLatestTreatmentStepsDetails();
            } else if (response.status === 401) {
              router.push("/login");
            } else {
              setLoading(false);
              const errorData = await response.json();
              setOrderDrugErrorMessage(errorData.error || "An error occurred");
              console.error("An error occurred:", errorData);
            }
          }
        } catch (error: any) {
          setLoading(false);
          setLoading(false);
          setIsApiCalled(true);
          setOrderDrugErrorMessage(error.error || "Failed to fetch");
          console.error("An error occurred:", error);
        }
      }
    }
  };
  const saveTreatmentComment = async () => {
    const payload = {
      treatmentId,
      comment: treatmentComment,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const url = `${baseUrl}treatment/comment/update/${params.params.id}`;

        const response = await fetch(url, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "PUT",
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          setAddTreatmentCommentSnackbar(true);
          setOpenAddCommentPopup(false);
          setLoading(false);
          getTreatmentAllData();
          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setOrderDrugErrorMessage(errorData.error || "An error occurred");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setLoading(false);
      setIsApiCalled(true);
      setOrderDrugErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };
  const saveOrderSubmit = async () => {

    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    if (cdmoOrgList.length === 1) {
      orderData.manufacturer = cdmoOrgList[0];
    }
    if (sampleTypeOptions.length === 1) {
      orderData.sampleType = sampleTypeOptions[0];
    }
    const errors = validateOrderFields();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
    } else {
      const attributeExtension = await Promise.all(
        formDataArray
          .filter((ele: any) => ele.entityType === "Order")
          .map(async (ele: any) => {
            if (ele.dataType === "Date") {
              ele.value = dayjs(ele.value).format(getDateFormat);
            } else if (ele.dataType === "DateTime") {
              ele.value = dayjs(ele.value).format(getDateTimeFormat);
            }
            return ele;
          })
      );
      const payload = {
        orderId: orderData.orderId,
        organizationId: orgId,
        collectionLocation: orderData?.collectionLocation?.siteId
          ? orderData?.collectionLocation?.siteId
          : null,
        deliveryLocation: orderData.deliveryLocation.siteId,
        productName,
        manufacturer: orderData.manufacturer.organizationId, //here
        treatmentId: params.params.id,
        orderStatus: orderData.orderStatus,
        productBatchId: orderData?.productBatchId
          ? orderData?.productBatchId
          : null,
        sampleType: orderData?.sampleType ? orderData?.sampleType : null,
        estimatedDrugDeliveryDate: orderData.estimatedDrugDeliveryDate
          ? await formatDate(orderData.estimatedDrugDeliveryDate)
          : null,
        orderDate: orderData.orderDate
          ? await formatDate(orderData.orderDate)
          : null,
        scheduleCollectionDate: orderData.scheduleCollectionDate
          ? await formatDate(orderData.scheduleCollectionDate)
          : null,
        targetInfusionDate: orderData.targetInfusionDate
          ? await formatDate(orderData.targetInfusionDate)
          : null,
        status: { step: "DrugProductOrder", status: 20 },
        attributeExtension,
      };

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const url = `${baseUrl}order/add`;

          const response = await fetch(url, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "POST",
            body: JSON.stringify(payload),
          });

          if (response.ok) {
            setOpenSnackbar(true);
            setLoading(false);
            setFormDataArray([]);
            getTreatmentAllData();
            setValidationErrors({});
            await getLatestTreatmentStepsDetails();
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            const errorData = await response.json();
            setOrderDrugErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setLoading(false);
        setIsApiCalled(true);
        setOrderDrugErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const updateOrder = async () => {
    const errors = validateOrderFields();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
    } else {
      const payload = {
        orderId: orderData.orderId,
        productOrderId: orderData.productOrderId,
        organizationId: orgId,
        collectionLocation: orderData.collectionLocation?.siteId,
        drugDeliverySiteId: orderData.deliveryLocation.siteId,
        productName,
        manufacturer: orderData.manufacturer.organizationId,
        treatmentId: params.params.id,
        orderStatus: orderData.orderStatus,
        productBatchId: orderData.productBatchId,
        sampleType: orderData.sampleType,
        estimatedDrugDeliveryDate: orderData.estimatedDrugDeliveryDate
          ? formatDate(orderData.estimatedDrugDeliveryDate)
          : null,
        orderDate: orderData.orderDate ? formatDate(orderData.orderDate) : null,
        estimateInfusionDate: orderData.scheduleCollectionDate
          ? formatDate(orderData.scheduleCollectionDate)
          : null,
        targetInfusionDate: orderData.targetInfusionDate
          ? formatDate(orderData.targetInfusionDate)
          : null,
        status: { step: "DrugProductOrder", status: 20 },
      };
      setOrderCreated(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}order/edit/${orderData.orderId}`,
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
            setOrderUpdatedSnackbar(true);
            setLoading(false);
            setValidationErrors({});
            getTreatmentAllData();

            await getLatestTreatmentStepsDetails();
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            const errorData = await response.json();
            setOrderDrugErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setOrderDrugErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const validateFiledscourier = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!(courierId || "")) {
      newErrors.courierId = "courier Id is required";
      isValid = false;
    }

    if (!(selectedSampleLocationSite || "")) {
      newErrors.sampleDeliveryLocation = "Sample Delivery Location is required";
      isValid = false;
    }
    if (!(SchedulePickupDate || "")) {
      newErrors.SchedulePickupDate = "Schedule Pickup Date is required";
      isValid = false;
    }

    if (!(ScheduleDeliveryDate || "")) {
      newErrors.ScheduleDeliveryDate = "Schedule Delivery Date is required";
      isValid = false;
    }

    if (!(packageWeight || "")) {
      newErrors.packageWeight = "Package Weight is required";
      isValid = false;
    }

    if (!(packageQuantity || "")) {
      newErrors.packageQuantity = "Package Weight is required";
      isValid = false;
    }

    if (!(shippinginstructions || "")) {
      newErrors.shippinginstructions = "Shipping Instructions is required";
      isValid = false;
    }

    if (!(Content || "").trim()) {
      newErrors.Content = "Content is required";
      isValid = false;
    }

    if (!(SampleType || "").trim()) {
      newErrors.SampleType = "Sample Type is required";
      isValid = false;
    }

    if (!samplePickupContactName || !samplePickupContactName.trim()) {
      newErrors.PickupName = "Contact name is required";
      isValid = false;
    }

    if (!samplePickupContactPhone || !samplePickupContactPhone.trim()) {
      newErrors.PickupPhone = "Phone number is required";
      isValid = false;
    } else {
      if (!validatePhoneNumber(samplePickupContactPhone)) {
        newErrors.PickupPhone =
          "Invalid phone number format (e.g., +1 415 555 1234)";
        isValid = false;
      }
    }
    if (!samplePickupContactEmail || !samplePickupContactEmail.trim()) {
      newErrors.PickupEmail = "Email is required";
      isValid = false;
    } else {
      if (!validateEmail(samplePickupContactEmail)) {
        newErrors.PickupEmail = "Invalid email format";
        isValid = false;
      }
    }
    if (!sampleDeliveryContactName || !sampleDeliveryContactName.trim()) {
      newErrors.DeliveryName = "Contact name is required";
      isValid = false;
    }

    if (!sampleDeliveryContactPhone || !sampleDeliveryContactPhone.trim()) {
      newErrors.DeliveryPhone = "Phone number is required";
      isValid = false;
    } else {
      if (!validatePhoneNumber(sampleDeliveryContactPhone)) {
        newErrors.DeliveryPhone =
          "Invalid phone number format (e.g., +1 415 555 1234)";
        isValid = false;
      }
    }

    if (!sampleDeliveryContactEmail || !sampleDeliveryContactEmail.trim()) {
      newErrors.DeliveryEmail = "Email is required";
      isValid = false;
    } else {
      if (!validateEmail(sampleDeliveryContactEmail)) {
        newErrors.DeliveryEmail = "Invalid email format";
        isValid = false;
      }
    }

    setbookshipmenterrors(newErrors);
    return isValid;
  };

  //Dialog for order history for drug product order
  const handleOpenDialogForDrugProductOrderHistory = (
    getHistoryDetails: any
  ) => {
    setOpenDialogForDrugProductOrderHistory(true);
  };

  const handleCloseDialogForDrugProductOrderHistory = () => {
    setOpenDialogForDrugProductOrderHistory(false);
  };

  //Dialog for order history for drug product order review

  //Dialog for order history for product order approval
  const handleOpenDialogForProductOrderApprovalHistory = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "auditChangeAtList",
        JSON.stringify(auditChangeAtList)
      );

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
    // setOpenDialogForProductOrderApprovalHistory(true);
  };

  const handleCloseDialogForProductOrderApprovalHistory = () => {
    setOpenDialogForProductOrderApprovalHistory(false);
  };

  const validateFiledForProduct = () => {
    const newErrors: any = {};
    let isValid = true;

    if (!(courierId || "")) {
      newErrors.courierId = "courier Id is required";
      isValid = false;
    }

    if (!(selectedProductLocationSite || "")) {
      newErrors.productPickupLocation = "Product Pickup Location is required";
      isValid = false;
    }

    if (!(productSchedulePickupDate || "")) {
      newErrors.productSchedulePickupDate = "Schedule Pickup Date is required";
      isValid = false;
    }

    if (!(productScheduleDeliveryDate || "")) {
      newErrors.productScheduleDeliveryDate =
        "Schedule Delivery Date is required";
      isValid = false;
    }

    if (!(productPackageWeight || "")) {
      newErrors.productPackageWeight = "Package Weight is required";
      isValid = false;
    }

    if (!(productPackageQuantity || "")) {
      newErrors.productPackageQuantity = "Package Weight is required";
      isValid = false;
    }

    if (!(productShippinginstructions || "")) {
      newErrors.productShippinginstructions =
        "Shipping Instructions is required";
      isValid = false;
    }

    if (!productPickupContactName.trim()) {
      newErrors.productPickupName = "Contact name is required";
      isValid = false;
    }

    if (!productPickupContactPhone.trim()) {
      newErrors.productPickupPhone = "Phone number is required";
      isValid = false;
    } else {
      if (!validatePhoneNumber(productPickupContactPhone)) {
        newErrors.productPickupPhone =
          "Invalid phone number format (e.g., +1 415 555 1234)";
        isValid = false;
      }
    }

    if (!productPickupContactEmail.trim()) {
      newErrors.productPickupEmail = "Email is required";
      isValid = false;
    } else {
      if (!validateEmail(productPickupContactEmail)) {
        newErrors.productPickupEmail = "Invalid email format";
        isValid = false;
      }
    }

    if (!productDeliveryContactName.trim()) {
      newErrors.productDeliveryName = "Contact name is required";
      isValid = false;
    }

    if (!productDeliveryContactPhone.trim()) {
      newErrors.productDeliveryPhone = "Phone number is required";
      isValid = false;
    } else {
      if (!validatePhoneNumber(productDeliveryContactPhone)) {
        newErrors.productDeliveryPhone =
          "Invalid phone number format (e.g., +1 415 555 1234)";
        isValid = false;
      }
    }

    if (!productDeliveryContactEmail.trim()) {
      newErrors.productDeliveryEmail = "Email is required";
      isValid = false;
    } else {
      if (!validateEmail(productDeliveryContactEmail)) {
        newErrors.productDeliveryEmail = "Invalid email format";
        isValid = false;
      }
    }

    setbookshipmenterrors(newErrors);
    return isValid;
  };

  const getFilteredSteps = async (steps: any, journeySteps: any) => {
    return steps.filter((step: any) => {
      const stepMapping: any = {
        onboardPatient: "PatientOnboardRequest",
        orderDrug: "DrugProductOrder",
        finalizeDrugOrder: "DrugProductOrderReview",
        approveDrugOrder: "DrugProductOrderApproval",
        bookSampleShipment: "SampleShipmentBooking",
        collectSample: "SampleCollection",
        shipSample: "SampleShipment",
        manufactureDrug: "DrugProductManufacturing",
        bookDrugShipment: "DrugProductShipmentBooking",
        shipDrug: "DrugProductShipment",
        infuse: "Infusion",
      };

      const correspondingData = journeySteps.find((data: any) => {
        return (
          stepMapping[step.label] === data.step &&
          (data.status === 10 || data.status === 20)
        );
      });

      return correspondingData;
    });
  };
  // Book shipment sample submit
  const handleSubmit = async () => {

    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    if (!validateFiledscourier()) {
      return;
    }
    const attributeExtension = await Promise.all(
      formDataArray
        .filter((ele: any) => ele.entityType === "Shipment")
        .map(async (ele: any) => {
          if (ele.dataType === "Date") {
            ele.value = dayjs(ele.value).format(getDateFormat);
          } else if (ele.dataType === "DateTime") {
            ele.value = dayjs(ele.value).format(getDateTimeFormat);
          }
          return ele;
        })
    );
    const formData = {
      courierId: courierId.id,
      SchedulePickupDate: SchedulePickupDate
        ? formatDate(SchedulePickupDate)
        : null,
      ScheduleDeliveryDate: ScheduleDeliveryDate
        ? formatDate(ScheduleDeliveryDate)
        : null,
      Content,
      // SampleType,
      shippinginstructions,
      Waybill,
      TrackingURL,
      packageInfo: {
        weight: packageWeight,
        quantity: packageQuantity,
        weightUnit: "kg",
        quantityUnit: "ml",
      },
      sampleId: sampleId.toString(),
      pickSiteId,
      deliverySiteId: selectedSampleLocationSite?.siteId,
      treatmentId,
      bizEntityText: "SampleShipment",
      shipmentId,
      shipperContactName: samplePickupContactName,
      shipperContactPhone: samplePickupContactPhone,
      shipperContactEmail: samplePickupContactEmail,
      consigneeContactName: sampleDeliveryContactName,
      consigneeContactPhone: sampleDeliveryContactPhone,
      consigneeContactEmail: sampleDeliveryContactEmail,
      ...(isSaved || hasData ? { shipmentId } : {}),
      status: { step: "SampleShipmentBooking", status: 30 },
      attributeExtension,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}order/addbooksampleshipment`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(formData),
        });
        if (response.ok) {
          setopenSnackbarbookshipment(true);
          setLoading(false);
          setFormDataArray([]);
          await getTreatmentAllData();
          await getLatestTreatmentStepsDetails();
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
      setLoading(false);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleBookSampleShipment = async () => {
    const formData = {
      packageId: sampleId,
      packageContent: Content,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}order/bookSampleShipmentForBlueSquad`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "POST",
            body: JSON.stringify(formData),
          }
        );
        if (response.ok) {
          const data = await response.json();
          setopenSnackbarbookshipment(true);
          setLoading(false);
          setWaybill(data?.shipment?.waybill_number);
          setWaybillURL(data?.shipment?.waybill_url);
          setTrackingURL(data?.shipment?.shipment_url);
          setIsSampleBookEnable(false);
          setErrorMessageOnSampleBook(null);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          setErrorMessageOnSampleBook(errorData.error);
          setOpenErrorSnackbar(true);
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessageOnSampleBook(error.error);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handleProductBookShipment = async () => {
    const formData = {
      packageId: productOrderId,
      packageContent: productContent,
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}order/bookSampleShipmentForBlueSquad`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            method: "POST",
            body: JSON.stringify(formData),
          }
        );
        if (response.ok) {
          const data = await response.json();
          setopenSnackbarbookshipment(true);
          setLoading(false);
          setProductWaybill(data?.shipment?.waybill_number);
          setProductTrackingURL(data?.shipment?.shipment_url);
          setProductWaybillURL(data?.shipment?.waybill_url);
          setIsProductBookEnable(false);
          setErrorMessageOnProductBook(null);
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          setLoading(false);
          const errorData = await response.json();
          setErrorMessageOnProductBook(errorData.error);
          setErrorMessage(errorData.error || "An error occurred");
          setOpenErrorSnackbar(true);
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      setErrorMessageOnProductBook(error.message);
      setErrorMessage(error.error || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };
  const handleInputChange = (event: any, newValue: any) => {
    if (newValue) {
      setcourierId(newValue);
    } else {
      setcourierId(null);
    }
    if (bookshipmenterrors.courierId) {
      if (value.trim()) {
        setbookshipmenterrors((prevErrors) => ({
          ...prevErrors,
          courierId: "",
        }));
      }
    }
  };

  const handleInputChange2 = (event: any, newValue: any) => {
    if (newValue) {
      setcourierId(newValue);
    } else {
      setcourierId(null);
    }
    if (bookshipmenterrors.courierId) {
      if (value.trim()) {
        setbookshipmenterrors((prevErrors) => ({
          ...prevErrors,
          courierId: "",
        }));
      }
    }
  };

  useEffect(() => {
    const getorderInfo = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const response = await fetch(
            `${baseUrl}order/bookshipmentInfo/${params.params.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );
          if (response.ok) {
            const data = await response.json();
            setLoading(false);
            setOrderId(data?.bookshipmentInfo?.orderId);
            setcoiNumber(data?.bookshipmentInfo?.coiNumber);
            setPickUpSiteName(data?.bookshipmentInfo?.pickuplocation?.siteName);
            setPickUpStreet1(data?.bookshipmentInfo?.pickuplocation?.street1);
            setPickUpStreet2(data?.bookshipmentInfo?.pickuplocation?.street2);
            setPickUpCity(data?.bookshipmentInfo?.pickuplocation?.city);
            setPickUpState(data?.bookshipmentInfo?.pickuplocation?.state);
            setPickUpZip(data?.bookshipmentInfo?.pickuplocation?.zip);
            setPickUpCountry(data?.bookshipmentInfo?.pickuplocation?.country);
            setPickSiteId(data?.bookshipmentInfo?.pickuplocation?.siteId);
            setSamplePickupContactName(
              data?.bookshipmentInfo?.pickuplocation?.contactName
            );
            setSamplePickupContactPhone(
              data?.bookshipmentInfo?.pickuplocation?.contactPhone
            );
            setSamplePickupContactEmail(
              data?.bookshipmentInfo?.pickuplocation?.contactEmail
            );

            // Filled Delivery Location If Sample Shipment Steps Is Disable From Delivery Location
            // Get The Site Location Details From Delivery Location On Based Of Order Created
            const getAllUsedSteps = journeySteps.filter(
              (usedItem: any) => usedItem.used === true
            );
            const getAllUsedStepsNames = getAllUsedSteps.map(
              (item: any) => item.step
            );
            if (!getAllUsedStepsNames["SampleShipmentBooking"]) {
              setPickUpSiteName(
                data?.bookshipmentInfo?.deliverylocation?.siteName
              );
              setPickUpStreet1(
                data?.bookshipmentInfo?.deliverylocation?.street1
              );
              setPickUpStreet2(
                data?.bookshipmentInfo?.deliverylocation?.street2
              );
              setPickUpCity(data?.bookshipmentInfo?.deliverylocation?.city);
              setPickUpState(data?.bookshipmentInfo?.deliverylocation?.state);
              setPickUpZip(data?.bookshipmentInfo?.deliverylocation?.zip);
              setPickUpCountry(
                data?.bookshipmentInfo?.deliverylocation?.country
              );
              setPickSiteId(data?.bookshipmentInfo?.deliverylocation?.siteId);
              setProductDeliveryContactName(
                data?.bookshipmentInfo?.deliverylocation?.contactName
              );
              setProductDeliveryContactPhone(
                data?.bookshipmentInfo?.deliverylocation?.contactPhone
              );
              setProductDeliveryContactEmail(
                data?.bookshipmentInfo?.deliverylocation?.contactEmail
              );
            }
            //End
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.message || "An error occurred");
            console.error("An error occurred:", errorData);
            setLoading(false);
          }
        }
      } catch (error: any) {
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    if (params.params.id && orderId) {
      getorderInfo();
    }
  }, [router, params.params.id, activeIndex, activeStep]);

  const formatDateWithDayjs = (date: any) => {
    const formattedDate = dateFormat(date);
    return formattedDate;
  };

  const submitForApproval = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const body = {
          treatmentId,
          status: { step: "DrugProductOrderReview", status: 30 },
        };
        const response = await fetch(
          `${baseUrl}order/submitOrder?orderId=${orderList.orderId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(body),
          }
        );
        if (response.ok) {
          setOpenSnackbar(true);
          setOrderSubmittedSnackbar(true);
          getTreatmentAllData();
          setLoading(false);
          await getLatestTreatmentStepsDetails();
        } else if (response.status === 401) {
          router.push("/login");
          setLoading(false);
        } else {
          setLoading(false)
          const errorData: any = await response.json();
          setErrorMessage(errorData.error || "An error occurred");
          setOpenErrorSnackbar(true);
          console.error("An error occurred In Function:", errorData.error);
        }
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
      console.log("An error occurred Catch:", error);
      setLoading(false);
    }
  };

  const validateFieldChange = (
    index: number,
    field: string,
    confirmationField?: string,
    matchErrorMessage?: string
  ) => {
    const entry: any = formEntries[index];
    let isValid = true;
    const newErrors: any = {};

    // Check if the field is empty
    if (!entry[field]) {
      isValid = false;
      newErrors[field] = `${field} is required.`;
    }

    if (
      confirmationField &&
      entry[field] &&
      entry[confirmationField] &&
      entry[field] !== entry[confirmationField]
    ) {
      isValid = false;
      newErrors[confirmationField] =
        matchErrorMessage || `${field} and ${confirmationField} must match.`;
    }

    setCollectSampleErrors((prevErrors: any) => ({
      ...prevErrors,
      [index]: newErrors,
    }));

    return isValid;
  };

  const validateDinChange = (index: number) =>
    validateFieldChange(index, "din");

  const validateDinConfirmationChange = (index: number) =>
    validateFieldChange(
      index,
      "din",
      "dinConfirmation",
      "DIN and DIN Confirmation must match."
    );
  const validateCryobagIdChange = (index: number) =>
    validateFieldChange(index, "cryobagId");
  const validateCryobagIDconfirmationChange = (index: number) =>
    validateFieldChange(
      index,
      "cryobagId",
      "cryobagIDcon",
      "Cryobag ID and Confirmation must match."
    );
  const validateDinVolumeChange = (index: number) =>
    validateFieldChange(index, "dinVolume");
  const validateCellCountViabilityChange = (index: number) =>
    validateFieldChange(index, "cellCountViability");

  const validateCollectSampleForm = (index: number) => {
    const entry = formEntries[index];
    let isValid = true;
    const newErrors: any = {};

    if (!entry.din) {
      isValid = false;
      newErrors.din = "DIN is required.";
    }

    if (!entry.dinConfirmation) {
      isValid = false;
      newErrors.dinConfirmation = "DIN Confirmation is required.";
    } else if (entry.din !== entry.dinConfirmation) {
      isValid = false;
      newErrors.dinConfirmation = "DIN and DIN Confirmation must match.";
    }

    if (!entry.cryobagId) {
      isValid = false;
      newErrors.cryobagId = "Cryobag ID is required.";
    }

    if (!entry.cryobagIDcon) {
      isValid = false;
      newErrors.cryobagIDcon = "Cryobag ID Confirmation is required.";
    } else if (entry.cryobagId !== entry.cryobagIDcon) {
      isValid = false;
      newErrors.cryobagIDcon = "Cryobag ID and Confirmation must match.";
    }

    if (!entry.dinVolume) {
      isValid = false;
      newErrors.dinVolume = "DIN Leukopak Volume is required.";
    }

    if (!entry.cellCountViability) {
      isValid = false;
      newErrors.cellCountViability = "Cell Count Viability is required.";
    }

    if (!entry.collectionDateTime) {
      isValid = false;
      newErrors.collectionDateTime = "Collection DateTime is required.";
    }

    setCollectSampleErrors((prevErrors: any) => ({
      ...prevErrors,
      [index]: newErrors,
    }));

    return isValid;
  };

  const handleAddCollection = () => {
    const isValid = formEntries.every((entry, index) =>
      validateCollectSampleForm(index)
    );

    if (isValid) {
      setFormEntries((prevEntries) => [
        ...prevEntries,
        {
          collectionDateTime: "",
          din: "",
          dinConfirmation: "",
          dinVolume: "",
          cellCountViability: "",
          cryobagId: "",
          cryobagIDcon: "",
        },
      ]);
    }
  };

  const handleUpdate = async () => {

    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    const isValid = formEntries.every((entry, index) =>
      validateCollectSampleForm(index)
    );
    const attributeExtension = await Promise.all(
      formDataArray
        .filter((ele: any) => ele.entityType === "Sample")
        .map(async (ele: any) => {
          if (ele.dataType === "Date") {
            ele.value = dayjs(ele.value).format(getDateFormat);
          } else if (ele.dataType === "DateTime") {
            ele.value = dayjs(ele.value).format(getDateTimeFormat);
          }
          return ele;
        })
    );

    if (isValid) {
      let collectionData = {
        orderId,
        collectionDetails: formEntries,
        treatmentId,
        status: { step: "SampleCollection", status: 30 },
        attributeExtension,
      };

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}order/collectsample/${sampleId}`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              method: "PUT",
              body: JSON.stringify(collectionData),
            }
          );

          if (response.ok) {
            setLoading(false);
            setOpencollectsample(true);
            setFormDataArray([]);
            // setFormEntries(initialFormEntries);
            // setIsReadOnly(true);
            await getTreatmentAllData();
            await getLatestTreatmentStepsDetails();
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
        setLoading(false);
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const handleFieldFocus = (index: number, field: string) => {
    setCollectSampleErrors((prevErrors: any) => {
      const newErrors = { ...prevErrors };
      if (newErrors[index]) {
        delete newErrors[index][field];
        if (Object.keys(newErrors[index]).length === 0) {
          delete newErrors[index];
        }
      }
      return newErrors;
    });
  };
  const handleDateChange = (index: number, value: Dayjs | null) => {
    setCollectSampleErrors((prevErrors: any) => {
      const newErrors = { ...prevErrors };
      if (newErrors[index]) {
        delete newErrors[index]["collectionDateTime"];
        if (Object.keys(newErrors[index]).length === 0) {
          delete newErrors[index];
        }
      }
      return newErrors;
    });
    const newEntries = [...formEntries];
    newEntries[index].collectionDateTime = value
      ? value.format(DATE_FORMAT)
      : "";
    setFormEntries(newEntries);
  };

  const handleInputChange1 = (
    index: number,
    field: FormField,
    value: string
  ) => {
    const newEntries = [...formEntries];
    newEntries[index][field] = value;
    setFormEntries(newEntries);
    if (collectSampleErrors[index]) {
      setCollectSampleErrors((prevErrors: any) => ({
        ...prevErrors,
        [index]: {
          ...prevErrors[index],
          [field]: "",
        },
      }));
    }
  };

  const handleDelete = (index: number) => {
    setFormEntries((prevEntries) => prevEntries.filter((_, i) => i !== index));
  };

  const validateManufactureDrugDates = (
    manufactureDate: any,
    endDate: any,
    readyDate: any,
    expiryDate: any
  ) => {
    let readyDateError = "";
    let expiryDateError = "";
    let endDateError = "";

    if (endDate && manufactureDate && endDate.isBefore(manufactureDate)) {
      endDateError =
        "Manufacture end date should be greater than or equal to manufacture start date";
    }
    if (readyDate && manufactureDate && readyDate.isBefore(manufactureDate)) {
      readyDateError =
        "Product release date should be greater than manufacture start date";
    }
    if (expiryDate && manufactureDate && expiryDate.isBefore(manufactureDate)) {
      expiryDateError =
        "Product expiry date should be greater than manufacture start date";
    }
    if (expiryDate && readyDate && expiryDate.isBefore(readyDate)) {
      expiryDateError =
        "Product expiry date should be greater than product release date";
    }

    setManufactureDrugDateErrors({
      readyDateError,
      expiryDateError,
      endDateError,
    });
  };

  const handleManufactureDateChange = (newValue: any) => {
    setManufactureStartDate(newValue);
    validateManufactureDrugDates(
      newValue,
      manufactureEndDate,
      productReadyDate,
      productExpiryDate
    );
  };

  const handleInfusionDateChange = (newValue: any) => {
    setInfusionDate(newValue);
  };

  const handleManufactureEndDateChange = (newValue: any) => {
    setManufactureEndDate(newValue);
    validateManufactureDrugDates(
      manufactureStartDate,
      newValue,
      productReadyDate,
      productExpiryDate
    );
  };

  const handleReadyDateChange = (newValue: any) => {
    setProductReadyDate(newValue);
    validateManufactureDrugDates(
      manufactureStartDate,
      manufactureEndDate,
      newValue,
      productExpiryDate
    );
  };

  const handleExpiryDateChange = (newValue: any) => {
    setProductExpiryDate(newValue);
    validateManufactureDrugDates(
      manufactureStartDate,
      manufactureEndDate,
      productReadyDate,
      newValue
    );
  };

  const saveManufactureDrug = async () => {

    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    if (
      !manufactureDrugDateErrors.readyDateError &&
      !manufactureDrugDateErrors.expiryDateError &&
      !manufactureDrugDateErrors.endDateError
    ) {
      const attributeExtension = await Promise.all(
        formDataArray
          .filter((ele: any) => ele.entityType === "Product")
          .map(async (ele: any) => {
            if (ele.dataType === "Date") {
              ele.value = dayjs(ele.value).format(getDateFormat);
            } else if (ele.dataType === "DateTime") {
              ele.value = dayjs(ele.value).format(getDateTimeFormat);
            }
            return ele;
          })
      );
      let payload = {
        treatmentId: treatmentId,
        manufactureStartDate: manufactureStartDate
          ? formatDate(manufactureStartDate)
          : null,
        productReadyDate: productReadyDate
          ? formatDate(productReadyDate)
          : null,
        productExpiryDate: productExpiryDate
          ? formatDate(productExpiryDate)
          : null,
        manufactureEndDate: manufactureEndDate
          ? formatDate(manufactureEndDate)
          : null,
        productBatchId,
        status: { step: "DrugProductManufacturing", status: 30 },
        attributeExtension,
      };
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}order/manufactureDrug/${orderList.orderId}/${productOrderId}`,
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
            setOpenDrugSnackbar(true);
            setLoading(false);
            setFormDataArray([]);
            await getTreatmentAllData();
            await getLatestTreatmentStepsDetails();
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
        setLoading(false);
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const saveInfusionDate = async () => {
    let payload = {
      actualInfusionDate: infusionDate ? formatDate(infusionDate) : null,
      treatmentId,
      status: { step: "Infusion", status: 30 },
    };
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(
          `${baseUrl}order/infusion/${orderList.orderId}`,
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
          setOpenDrugSnackbar(true);
          setLoading(false);
          await getTreatmentAllData();
          await getLatestTreatmentStepsDetails();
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
      setLoading(false);
      setErrorMessage(error.message || "Failed to fetch");
      console.error("An error occurred:", error);
    }
  };

  const handlePickupDateChange = (newValue: any) => {
    setSampleActualPickUpDate(newValue);
    validateDates(newValue, sampleActualDeliveryDate);
  };

  const handleDeliveryDateChange = (newValue: any) => {
    setSampleActualDeliveryDate(newValue);
    validateDates(sampleActualPickUpDate, newValue);
  };

  const handleDrugPickupDateChange = (newValue: any) => {
    setDrugActualPickUpDate(newValue);
    validateDrugDates(newValue, drugActualDeliveryDate);
  };

  const handleDrugDeliveryDateChange = (newValue: any) => {
    setDrugActualDeliveryDate(newValue);
    validateDrugDates(drugActualPickUpDate, newValue);
  };

  const validateDrugDates = (pickupDate: any, deliveryDate: any) => {
    if (pickupDate && deliveryDate && deliveryDate.isBefore(pickupDate)) {
      setShipDrugError(
        "Delivery date should be greater than Actual Pickup date"
      );
    } else {
      setShipDrugError("");
    }
  };

  const validateDates = (pickupDate: any, deliveryDate: any) => {
    if (pickupDate && deliveryDate && deliveryDate.isBefore(pickupDate)) {
      setShipSampleError(
        "Delivery date should be greater than Actual Pickup date"
      );
    } else {
      setShipSampleError("");
    }
  };

  const saveSampleShipment = async () => {
    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    if (!shipSampleError) {
      const attributeExtension = await Promise.all(
        formDataArray
          .filter((ele: any) => ele.entityType === "Shipment")
          .map(async (ele: any) => {
            if (ele.dataType === "Date") {
              ele.value = dayjs(ele.value).format(getDateFormat);
            } else if (ele.dataType === "DateTime") {
              ele.value = dayjs(ele.value).format(getDateTimeFormat);
            }
            return ele;
          })
      );
      let payload = {
        treatmentId,
        actualPickupDateTime: sampleActualPickUpDate?.$d
          ? formatDate(sampleActualPickUpDate)
          : null,
        actualDeliveryDateTime: sampleActualDeliveryDate?.$d
          ? formatDate(sampleActualDeliveryDate)
          : null,
        status: { step: "SampleShipment", status: 30 },
        attributeExtension,
        sampleShipmentId,
      };
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(`${baseUrl}order/sample/${sampleId}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          });
          if (response.ok) {
            setOpenShipSampleSnackbar(true);
            setLoading(false);
            setFormDataArray([]);
            await getTreatmentAllData();
            await getLatestTreatmentStepsDetails();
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
        setLoading(false);
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const saveDrugShipment = async () => {
    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    if (!shipDrugError) {
      const attributeExtension = await Promise.all(
        formDataArray
          .filter((ele: any) => ele.entityType === "Shipment")
          .map(async (ele: any) => {
            if (ele.dataType === "Date") {
              ele.value = dayjs(ele.value).format(getDateFormat);
            } else if (ele.dataType === "DateTime") {
              ele.value = dayjs(ele.value).format(getDateTimeFormat);
            }
            return ele;
          })
      );

      let payload = {
        actualPickupDateTime: drugActualPickUpDate
          ? formatDate(drugActualPickUpDate)
          : null,
        actualDeliveryDateTime: drugActualDeliveryDate
          ? formatDate(drugActualDeliveryDate)
          : null,
        shipmentId,
        bizEntityText: "ShipDrug",
        treatmentId,
        status: { step: "DrugProductShipment", status: 30 },
        attributeExtension,
        productShipmentID,
      };

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}order/product/${productOrderId}`,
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
            setOpenDrugSnackbar(true);
            setLoading(false);
            setFormDataArray([]);
            await getTreatmentAllData();
            await getLatestTreatmentStepsDetails();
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
        setLoading(false);
        setErrorMessage(error.message || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const handleProductSubmit = async () => {
    if (attributeFormRef.current?.validateForm()== 'Invalid') {
      setIsRequired(true)
      return;
    }
    if (!validateFiledForProduct()) {
      return;
    }
    const attributeExtension = await Promise.all(
      formDataArray
        .filter((ele: any) => ele.entityType === "Shipment")
        .map(async (ele: any) => {
          if (ele.dataType === "Date") {
            ele.value = dayjs(ele.value).format(getDateFormat);
          } else if (ele.dataType === "DateTime") {
            ele.value = dayjs(ele.value).format(getDateTimeFormat);
          }
          return ele;
        })
    );
    const productFormData = {
      courierId: courierId.id,
      SchedulePickupDate: productSchedulePickupDate
        ? formatDate(productSchedulePickupDate)
        : null,
      ScheduleDeliveryDate: productScheduleDeliveryDate
        ? formatDate(productScheduleDeliveryDate)
        : null,
      shipmentContent: productContent,
      additionalNotes: productShippinginstructions,
      waybill: productWaybill,
      trackingUrl: productTrackingURL,
      packageInfo: {
        weight: productPackageWeight,
        quantity: productPackageQuantity,
        weightUnit: "kg",
        quantityUnit: "ml",
      },
      shipperContactName: productPickupContactName,
      shipperContactPhone: productPickupContactPhone,
      shipperContactEmail: productPickupContactEmail,
      consigneeContactName: productDeliveryContactName,
      consigneeContactPhone: productDeliveryContactPhone,
      consigneeContactEmail: productDeliveryContactEmail,
      productOrderId: productOrderId.toString(),
      PickSiteId: selectedProductLocationSite?.siteId,
      deliverySiteId: pickSiteId ? pickSiteId : null,
      treatmentId,
      bizEntityText: "DrugShipment",
      productShipmentId,
      ...(isSaved || hasData ? { productShipmentId } : {}),
      status: { step: "DrugProductShipmentBooking", status: 30 },
      attributeExtension,
    };

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}order/addBookProductShipment`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          method: "POST",
          body: JSON.stringify(productFormData),
        });

        if (response.ok) {
          setDrugProductShipmentBookingSaved(true);
          setopenSnackbarbookshipment(true);
          setLoading(false);
          setFormDataArray([]);
          // await getTreatmentAllData();
          // await getLatestTreatmentStepsDetails();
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
      setLoading(false);
      setErrorMessage(error.error || "Failed to fettch");
      console.error("An error occurred:", error);
    }
  };

  useEffect(() => {
    const getCollectSample = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}order/getcollectsample/${orderId}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setLoading(false);
            if (data?.collectsample?.length > 0) {
              setFormEntries(data?.collectsample);
            }
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        setLoading(false);
        console.error("An error occurred:", error);
      }
    };
    if (orderId) {
      getCollectSample();
    }
  }, [router, orderId]);

  useEffect(() => {
    const getbookshipmentdetails = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}order/getbookshipmentdetails/${sampleId}/${therapyId}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setLoading(false);
            if (data?.entityTypeShipment.length > 0) {
              setEntitySampleShipment(data?.entityTypeShipment);
            }
            if (data.bookshipmentdetails.length > 0) {
              const selectedCourier = courierList.find(
                (courier) =>
                  courier.courierId === data.bookshipmentdetails[0].courierId
              );

              setSampleShipmentId(data?.bookshipmentdetails[0].shipmentId);
              setWaybill(data?.bookshipmentdetails[0].waybill);
              setWaybillURL(data?.bookshipmentdetails[0].waybillUrl);
              setTrackingURL(data?.bookshipmentdetails[0].trackingUrl);

              if (courierId && courierId.courierId) {
                const getCourierDetail = courierList.find(
                  (item: any) => item.courierId === courierId.courierId
                );
                if (
                  getCourierDetail &&
                  getCourierDetail.integrationId &&
                  !data.bookshipmentdetails[0].waybill &&
                  !data.bookshipmentdetails[0].trackingUrl
                ) {
                  setIsSampleBookEnable(true);
                } else {
                  setIsSampleBookEnable(false);
                }
              }

              if (manufcaturerSitesList && manufcaturerSitesList.length) {
                const sampleDelivery = manufcaturerSitesList.find(
                  (ele: any) =>
                    ele.siteId == data.bookshipmentdetails[0]?.destinationSiteId
                );

                if (
                  manufcaturerSitesList &&
                  manufcaturerSitesList.length &&
                  sampleDelivery
                ) {
                  setSelectedSampleLocationSite({
                    sampleDeliveryLocation: sampleDelivery,
                  });
                  setSelectedSampleLocationDetail(sampleDelivery);
                }
              }

              if (selectedCourier) {
                setcourierId(selectedCourier);
              }
              data.bookshipmentdetails[0].schedulePickupDate
                ? setSchedulePickupDate(
                  dayjs(data.bookshipmentdetails[0].schedulePickupDate)
                )
                : setSchedulePickupDate(null);

              data.bookshipmentdetails[0].scheduleDeliveryDate
                ? setScheduleDeliveryDate(
                  dayjs(data.bookshipmentdetails[0].scheduleDeliveryDate)
                )
                : setScheduleDeliveryDate(null);
              //Auto Populate Schedule Delivery Date From Shipment

              // data.bookshipmentdetails[0].schedulePickupDate
              //   ? setBookDrugSchedulePickupDate(
              //     dayjs(data.bookshipmentdetails[0].schedulePickupDate)
              //   )
              //   : setBookDrugSchedulePickupDate(null);
              // data.bookshipmentdetails[0].scheduleDeliveryDate
              //   ? setBookDrugScheduleDeliveryDate(
              //     dayjs(data.bookshipmentdetails[0].scheduleDeliveryDate)
              //   )
              //   : setBookDrugScheduleDeliveryDate(null);

              setUpdatedAt(data.bookshipmentdetails[0].lastUpdateAt);
              setshippinginstructions(
                data.bookshipmentdetails[0].additionalNotes
              );
              setShipmentId(data.bookshipmentdetails[0].shipmentId);

              setSampleShipmentBooked(true);
              setSampleActualPickUpDate(
                data.bookshipmentdetails[0].actualPickupDateTime
                  ? dayjs(data.bookshipmentdetails[0].actualPickupDateTime)
                  : null
              );
              setSampleActualDeliveryDate(
                data.bookshipmentdetails[0].actualDeliveryDateTime
                  ? dayjs(data.bookshipmentdetails[0].actualDeliveryDateTime)
                  : null
              );

              // let getParsedPackageInfo = JSON.parse(
              //   data?.bookshipmentdetails[0]?.packageInfo
              // ); //Parsed Package Info
              let getParsedPackageInfo =
                data?.bookshipmentdetails[0]?.packageInfo;
              if (getParsedPackageInfo instanceof String) {
                getParsedPackageInfo = JSON.parse(
                  data?.bookshipmentdetails[0]?.packageInfo
                ); //Parsed Package Info
              }
              setPackageWeight(getParsedPackageInfo?.weight);
              setPackageQuantity(getParsedPackageInfo?.quantity);
              //In Sample
              setSamplePickupContactName(
                data?.bookshipmentdetails[0]?.shipperContactName
              );
              setSamplePickupContactPhone(
                data?.bookshipmentdetails[0]?.shipperContactPhone
              );
              setSamplePickupContactEmail(
                data?.bookshipmentdetails[0]?.shipperContactEmail
              );
              setSampleDeliveryContactName(
                data?.bookshipmentdetails[0]?.consigneeContactName
              );
              setSampleDeliveryContactPhone(
                data?.bookshipmentdetails[0]?.consigneeContactPhone
              );
              setSampleDeliveryContactEmail(
                data?.bookshipmentdetails[0]?.consigneeContactEmail
              );

              setHasData(true);
            } else {
              setHasData(false);
            }
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    if (sampleId && therapyId) {
      getbookshipmentdetails();
    }
  }, [router, sampleId, activeIndex, activeStep, therapyId]);

  useEffect(() => {
    const getbookshipmentdetailsofproduct = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          const url = `${baseUrl}order/getbookshipmentProddetails/${productOrderId}/${therapyId}`;
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            setBookshipmentProddetails(data.bookshipmentProddetails[0]);
            setLoading(false);
            if (data?.entityTypeShipment.length > 0) {
              setEntityProductShipment(data?.entityTypeShipment);
            }

            if (data.bookshipmentProddetails.length > 0) {
              const selectedCourier = courierList.find(
                (courier) =>
                  courier.courierId ===
                  data.bookshipmentProddetails[0].courierId
              );
              setProductShipmentID(data?.bookshipmentProddetails[0].shipmentId);
              setProductWaybill(data?.bookshipmentProddetails[0].waybill);
              setProductTrackingURL(
                data?.bookshipmentProddetails[0].trackingUrl
              );

              if (courierId && courierId.courierId) {
                const getCourierDetail = courierList.find(
                  (item: any) => item.courierId === courierId.courierId
                );
                if (
                  getCourierDetail &&
                  getCourierDetail.integrationId &&
                  !data.bookshipmentProddetails[0].waybill &&
                  !data.bookshipmentProddetails[0].trackingUrl
                ) {
                  setIsProductBookEnable(true);
                } else {
                  setIsProductBookEnable(false);
                }
              }

              const productPickUp = manufcaturerSitesList.find(
                (ele: any) =>
                  ele.siteId == data.bookshipmentProddetails[0]?.originSiteId
              );

              if (
                manufcaturerSitesList &&
                manufcaturerSitesList.length &&
                productPickUp
              ) {
                if (
                  journeySteps.find(
                    (ele: any) => ele.step === "DrugProductShipmentBooking"
                  )?.status == 30
                ) {
                  setSelectedProductLocationSite({
                    productPickupLocation: productPickUp,
                  });
                }
                setSelectedProductLocationDetail(productPickUp);
              }

              if (selectedCourier) {
                setcourierId(selectedCourier);
              }
              data.bookshipmentProddetails[0].schedulePickupDate
                ? setProductSchedulePickupDate(
                  dayjs(data.bookshipmentProddetails[0].schedulePickupDate)
                )
                : setProductSchedulePickupDate(null);

              data.bookshipmentProddetails[0].scheduleDeliveryDate
                ? setProductScheduleDeliveryDate(
                  dayjs(data.bookshipmentProddetails[0].scheduleDeliveryDate)
                )
                : setProductScheduleDeliveryDate(null);
              //Auto Populate Schedule Delivery Date From Shipment

              data.bookshipmentProddetails[0].schedulePickupDate
                ? setBookDrugSchedulePickupDate(
                  dayjs(data.bookshipmentProddetails[0].schedulePickupDate)
                )
                : setBookDrugSchedulePickupDate(null);
              data.bookshipmentProddetails[0].scheduleDeliveryDate
                ? setBookDrugScheduleDeliveryDate(
                  dayjs(data.bookshipmentProddetails[0].scheduleDeliveryDate)
                )
                : setBookDrugScheduleDeliveryDate(null);

              setDrugActualPickUpDate(
                data.bookshipmentProddetails[0].actualPickupDateTime
                  ? dayjs(data.bookshipmentProddetails[0].actualPickupDateTime)
                  : null
              );
              setDrugActualDeliveryDate(
                data.bookshipmentProddetails[0].actualDeliveryDateTime
                  ? dayjs(
                    data.bookshipmentProddetails[0].actualDeliveryDateTime
                  )
                  : null
              );

              setUpdatedAt(data.bookshipmentProddetails[0]?.lastUpdateAt);
              setProductShippinginstructions(
                data.bookshipmentProddetails[0]?.additionalNotes
              );
              setProductShipmentId(data.bookshipmentProddetails[0].shipmentId);

              let getParsedPackageInfo = data?.bookshipmentProddetails[0]
                ?.packageInfo
                ? data?.bookshipmentProddetails[0]?.packageInfo
                : JSON.parse(data?.bookshipmentProddetails[0]?.packageInfo);
              setProductPackageWeight(getParsedPackageInfo?.weight);
              setProductPackageQuantity(getParsedPackageInfo?.quantity);

              //Set In Product
              if (
                journeySteps.find(
                  (ele: any) => ele.step === "DrugProductShipmentBooking"
                )?.status == 30
              ) {
                setProductPickupContactName(
                  data?.bookshipmentProddetails[0]?.shipperContactName
                );
                setProductPickupContactPhone(
                  data?.bookshipmentProddetails[0]?.shipperContactPhone
                );
                setProductPickupContactEmail(
                  data?.bookshipmentProddetails[0]?.shipperContactEmail
                );
              }
              setProductDeliveryContactEmail(
                data?.bookshipmentProddetails[0]?.consigneeContactEmail
              );
              setProductDeliveryContactName(
                data?.bookshipmentProddetails[0]?.consigneeContactName
              );
              setProductDeliveryContactPhone(
                data?.bookshipmentProddetails[0]?.consigneeContactPhone
              );

              setHasData(true);
            } else {
              setHasData(false);
            }
          } else if (response.status === 401) {
            router.push("/login");
            setLoading(false);
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("Failed to fetch roles:", response.statusText);
            setLoading(false);
          }
        }
      } catch (error) {
        setErrorMessage("Failed to fetch");
        console.error("An error occurred:", error);
        setLoading(false);
      }
    };
    if (productOrderId && therapyId) {
      getbookshipmentdetailsofproduct();
    }
  }, [router, productOrderId, activeIndex, activeStep, therapyId, courierList]);

  const handleDuplicateId = async (): Promise<void> => {
    // if (!orderData["orderId"]) {
    //   setValidationErrors({
    //     ...validationErrors,
    //     orderId: "orderId is required",
    //   });
    // }

    if (orderData["orderId"]?.trim() === "") {
      console.log("this is OK");
    }
    // if (orderData["orderId"] !== "")
    else {
      setIsApiCalled(false);
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
        } else {
          setLoading(true);
          const response = await fetch(
            `${baseUrl}order/verifyid/${orderData["orderId"]}`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              method: "GET",
            }
          );
          const data = await response.json();
          if (!data.isDuplicate) {
            setOrderDrugErrorMessage("");
          }
          if (response.ok) {
            setIsApiCalled(true);
            setIsUniqueId(!data.isDuplicate);
            setLoading(false);
          } else if (response.status === 401) {
            router.push("/login");
          } else {
            setLoading(false);
            setIsApiCalled(true);
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occurred");
            console.error("An error occurred:", errorData);
          }
        }
      } catch (error: any) {
        setLoading(false);
        setIsApiCalled(true);
        setErrorMessage(error.error || "Failed to fetch");
        console.error("An error occurred:", error);
      }
    }
  };

  const renderEndAdornment = () => {
    if (!orderData["orderId"] || !isApiCalled || order.length > 0) return null;

    return isUniqueId ? (
      <CheckCircleOutline color="success" />
    ) : (
      <Tooltip title={t("common.idalreadyexists")}>
        <HighlightOff color="error" />
      </Tooltip>
    );
  };

  const validateOrderFields = () => {
    const errors: any = {};

    //    if (!orderData.orderId) errors.orderId = "Order ID is required";
    if (!orderData.orderDate) errors.orderDate = "Order Date is required";
    if (isSampleCollectionEnabled) {
      if (!orderData.sampleType) {
        errors.sampleType = "Sample Type is required";
      }
      if (!orderData.collectionLocation) {
        errors.collectionLocation = "Collection Location is required";
      }
    }

    // if (!orderData.scheduleCollectionDate)
    //   errors.scheduleCollectionDate = "Schedule Collection Date is required";
    if (!orderData.deliveryLocation)
      errors.deliveryLocation = "Delivery Location is required";
    // if (!orderData.estimatedDrugDeliveryDate)
    //   errors.estimatedDrugDeliveryDate =
    //     "Estimated Drug Delivery Date is required";
    if (!orderData.manufacturer)
      errors.manufacturer = "Manufacturer is required";

    if (orderData.targetInfusionDate && orderData.estimatedDrugDeliveryDate) {
      const targetInfusionDate = new Date(orderData.targetInfusionDate);
      const estimatedDrugDeliveryDate = new Date(
        orderData.estimatedDrugDeliveryDate
      );

      if (targetInfusionDate < estimatedDrugDeliveryDate) {
        errors.targetInfusionDate =
          "Target Infusion Date must be greater than or equal to Estimated Drug Delivery Date";
      }
    }

    return errors;
  };

  const validateReviewToOrderFields = () => {
    const errors: any = {};
    if (!orderData.orderDate) errors.orderDate = "Order Date is required";
    if (isSampleCollectionEnabled) {
      if (!orderData.sampleType) {
        errors.sampleType = "Sample Type is required";
      }
      if (!orderData.collectionLocation) {
        errors.collectionLocation = "Collection Location is required";
      }
    }
    if (!orderData.deliveryLocation) {
      errors.deliveryLocation = "Delivery Location is required";
    }
    if (orderData.targetInfusionDate && orderData.estimatedDrugDeliveryDate) {
      const targetInfusionDate = new Date(orderData.targetInfusionDate);
      const estimatedDrugDeliveryDate = new Date(
        orderData.estimatedDrugDeliveryDate
      );
      if (targetInfusionDate < estimatedDrugDeliveryDate) {
        errors.targetInfusionDate =
          "Target Infusion Date must be greater than or equal to Estimated Drug Delivery Date";
      }
    }
    return errors;
  };

  const handleOrderBlur = (field: any) => {
    if (!orderData[field]) {
      setValidationErrors({
        ...validationErrors,
        [field]: `${field} is required`,
      });
    }
  };

  const handleHistoryClick = (scrollType: DialogProps["scroll"]) => () => {
    setopenHistoryDialog(true);
    setScroll(scrollType);
  };

  const handleHistoryClose = () => {
    setopenHistoryDialog(false);
  };

  const descriptionElementRef = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    if (openHistoryDialog) {
      const { current: descriptionElement } = descriptionElementRef;
      if (descriptionElement !== null) {
        descriptionElement.focus();
      }
    }
  }, [openHistoryDialog]);

  const columns: GridColDef<(typeof rows)[number]>[] = [
    {
      field: "firstName",
      headerName: "Field",
      width: 150,
      editable: true,
    },
    {
      field: "lastName",
      headerName: "From Value",
      width: 150,
      editable: true,
    },
    {
      field: "age",
      headerName: "To Value",
      type: "number",
      width: 110,
      editable: true,
    },
    {
      field: "fullName",
      headerName: "By User",
      description: "This column has a value getter and is not sortable.",
      sortable: false,
      width: 160,
      valueGetter: (value, row) =>
        `${row.firstName || ""} ${row.lastName || ""}`,
    },
    {
      field: "date",
      headerName: "Date Time of change",
      description: "This column has a value getter and is not sortable.",
      sortable: false,
      width: 160,
    },
  ];

  const rows = [
    { id: 1, lastName: "Snow", firstName: "Jon", age: 14, date: 25 },
    { id: 2, lastName: "Lannister", firstName: "Cersei", age: 31, date: 25 },
    { id: 3, lastName: "Lannister", firstName: "Jaime", age: 31, date: 25 },
    { id: 4, lastName: "Stark", firstName: "Arya", age: 11, date: 25 },
    {
      id: 5,
      lastName: "Targaryen",
      firstName: "Daenerys",
      age: null,
      date: 25,
    },
    { id: 6, lastName: "Melisandre", firstName: null, age: 150, date: 25 },
    { id: 7, lastName: "Clifford", firstName: "Ferrara", age: 44, date: 25 },
    { id: 8, lastName: "Frances", firstName: "Rossini", age: 36, date: 25 },
    { id: 9, lastName: "Roxie", firstName: "Harvey", age: 65, date: 25 },
  ];
  return (
    <div>
      {loading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <CircularProgress />
        </div>
      )}

      <Grid
        container
        className="actionContainer"
        spacing={2}
        style={{ marginTop: "-2px" }}
      >
        <Grid item xs={2}>
          <Typography variant="body1">
            <strong>{labels.treatmentId || `${t("order.treatmentId")}`}</strong>
            : <br />
            {treatmentId}
          </Typography>
        </Grid>
        <Grid item xs={2}>
          <Typography variant="body1">
            <strong>{labels.therapyName || `${t("order.therapyName")}`}</strong>
            : <br />
            {therapyName}
          </Typography>
        </Grid>
        <Grid item xs={2}>
          <Typography variant="body1">
            <strong>{labels.HCPOrg || `${t("order.HCPOrg")}`}</strong>: <br />
            {hcpOrgName}
          </Typography>
        </Grid>
        <Grid item xs={2}>
          <Typography variant="body1">
            <strong>{labels.subjectId || `${t("order.subjectId")}`}</strong>:{" "}
            <br />
            {subjectId}
          </Typography>
        </Grid>
        <Grid item xs={2}>
          <Typography variant="body1">
            <strong>{t("Treatment.status")}</strong>: <br />
            {updatedStatusOfTreatment}
          </Typography>
        </Grid>
        <Grid item xs={2} container justifyContent="center">
          <Tooltip title={t("common.addAComment")}>
            <MessageOutlinedIcon
              onClick={handleOpenAddTreatmentComment}
              style={{
                cursor: "pointer",
              }}
            />
          </Tooltip>
        </Grid>
      </Grid>

      <Grid
        container
        spacing={2}
        className="actionContainer"
        style={{ marginTop: "1rem" }}
      >
        <Grid item xs={12}>
          <TreatmentProcessStepper
            stepKey={activeIndex}
            stepDataKey={activeStep}
            stepsData={journeySteps}
            handleOnClick={handleBreadcrumbClick}
          />
          {activeStep === "onboardPatient" && (
            <div>
              {Object.keys(labels).length > 0 && (
                <PatientOnboard
                  patientData={patientData}
                  subjectId={subjectId}
                  formatDateWithDayjs={formatDateWithDayjs}
                  enrollmentDate={enrollmentDate}
                  journeySteps={journeySteps}
                  rejectPatientOnSubmit={rejectPatientOnSubmit}
                  approvePatientOnSubmit={approvePatientOnSubmit}
                  proceedToOrderOnSubmit={proceedToOrderOnSubmit}
                  therapyId={therapyId}
                  patientOnboarded={patientOnboarded}
                  treatmentId={treatmentId}
                  formDataArray={formDataArray}
                  setFormDataArray={setFormDataArray}
                  entityTypeTreatment={entityTypeTreatment}
                  labels={labels}
                  allLabels={allLabels}
                  lastUpdatedAt={lastUpdatedAt}
                  therapyPhase={therapyPhase}
                  attributeFormRef={attributeFormRef}
                />
              )}
            </div>
          )}

          {activeStep === "orderDrug" &&
            (journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
              ?.status == 10 ||
              journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                ?.status == 20 ||
              journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                ?.status == 30 ||
              journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
                ?.status == 40 ? (
              <div>
                {Object.keys(labels).length > 0 && (
                  <DrugProductOrder
                    orderId={orderId}
                    journeySteps={journeySteps}
                    orderDrugErrorMessage={orderDrugErrorMessage}
                    orderData={orderData}
                    labels={labels}
                    handleOrderChange={handleOrderChange}
                    order={order}
                    handleDuplicateId={handleDuplicateId}
                    validationErrors={validationErrors}
                    renderEndAdornment={renderEndAdornment}
                    isSampleCollectionEnabled={isSampleCollectionEnabled}
                    sampleTypeOptions={sampleTypeOptions}
                    handleOrderBlur={handleOrderBlur}
                    sitelist={sitelist}
                    productName={productName}
                    cdmoOrgList={cdmoOrgList}
                    orderList={orderList}
                    saveOrderSubmit={saveOrderSubmit}
                    orderCreated={orderCreated}
                    updateOrder={updateOrder}
                    setActiveStep={setActiveStep}
                    reviewOrderDrug={reviewOrderDrug}
                    handleOpenDialogForDrugProductOrderHistory={
                      handleOpenDialogForDrugProductOrderHistory
                    }
                    lastUpdatedAt={lastUpdatedAt}
                    dateTimezoneFormat={dateTimezoneFormat}
                    therapyId={therapyId}
                    patientOnboarded={patientOnboarded}
                    treatmentId={treatmentId}
                    setFormDataArray={setFormDataArray}
                    entityTypeOrder={entityTypeOrder}
                    allLabels={allLabels}
                    attributeFormRef={attributeFormRef}
                  />
                )}
              </div>

            ) : journeySteps.find((ele: any) => ele.step === "DrugProductOrder")
              ?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "finalizeDrugOrder" &&
            (journeySteps.find(
              (ele: any) => ele.step === "DrugProductOrderReview"
            )?.status == 10 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderReview"
              )?.status == 20 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderReview"
              )?.status == 30 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderReview"
              )?.status == 40 ? (
              <DrugProductOrderReview
                journeySteps={journeySteps}
                order={order}
                labels={labels}
                treatmentId={treatmentId}
                therapyId={therapyId}
                therapyName={therapyName}
                subjectId={subjectId}
                patientId={patientId}
                patientData={patientData}
                isSampleCollectionEnabled={isSampleCollectionEnabled}
                formatDateWithDayjs={formatDateWithDayjs}
                orderList={orderList}
                sitelist={sitelist}
                setActiveStep={setActiveStep}
                submitForApproval={submitForApproval}
                statusUpdateOnDrugOrderSubmit={statusUpdateOnDrugOrderSubmit}
                enrollmentDate={enrollmentDate}
                dateFormat={dateFormat}
                lastUpdatedAt={lastUpdatedAt}
                entityTypeOrder={entityTypeOrder}
                entityTypeTreatment={entityTypeTreatment}
                allLabels={allLabels}
                getLatestTreatmentStepsDetails={getLatestTreatmentStepsDetails}
                getTreatmentAllData={getTreatmentAllData}
              />
            ) : journeySteps.find(
              (ele: any) => ele.step === "DrugProductOrderReview"
            )?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "approveDrugOrder" &&
            (["submitted", "approved", "cancelled"].includes(
              orderList?.orderStatus
            ) &&
              (journeySteps.find(
                (ele: any) => ele.step === "DrugProductOrderApproval"
              )?.status == 10 ||
                journeySteps.find(
                  (ele: any) => ele.step === "DrugProductOrderApproval"
                )?.status == 20 ||
                journeySteps.find(
                  (ele: any) => ele.step === "DrugProductOrderApproval"
                )?.status == 30 ||
                journeySteps.find(
                  (ele: any) => ele.step === "DrugProductOrderApproval"
                )?.status == 40) ? (
              <div>
                <Box display="flex" justifyContent="center">
                  <Box
                    sx={{
                      width: "65%",
                      mt: 2,
                      border: "1px solid",
                      borderColor: "grey.400",
                      borderRadius: 2,
                      p: 5,
                      position: "relative",
                      boxShadow: 3,
                      backgroundColor: "background.paper",
                    }}
                  >
                    <ApproveDrugOrder
                      params={[
                        loginUser?.userId,
                        getOrderId
                          ? getOrderId
                          : (order[0] as OrderParams)?.orderId,
                        (order[0] as OrderParams)?.workId,
                      ]}
                      getAllTreatmentOrderDetails={
                        allTreatmentOrderSampleDetails
                      }
                      labels={labels}
                      journeySteps={journeySteps}
                      setActiveStep={setActiveStep}
                      statusUpdateOnApproveDrug={statusUpdateOnApproveDrug}
                      statusUpdateOnRejectDrug={statusUpdateOnRejectDrug}
                      getLatestTreatmentStepsDetails={getLatestTreatmentStepsDetails}
                      getTreatmentAllData={getTreatmentAllData}
                      entityTypeOrder={entityTypeOrder}
                      entityTypeTreatment={entityTypeTreatment}
                    />
                    <Grid container sx={{ mt: 2 }} alignItems="center">
                      {allTreatmentOrderSampleDetails?.treatmentData?.status
                        ?.step === "DrugProductOrderApproval" &&
                        allTreatmentOrderSampleDetails?.treatmentData?.status
                          ?.status === 30 && (
                          <Grid item xs={12}>
                            <Typography variant="h6" color="textPrimary">
                              {/* Order NO. <strong>{orderList?.orderId}</strong> is{" "} */}
                              The Order has been approved at{" "}
                              {formatDateWithDayjs(
                                allTreatmentOrderSampleDetails.orderData
                                  .submitteddate
                              )}{" "}
                              by{" "}
                              {
                                allTreatmentOrderSampleDetails.orderData
                                  .approver
                              }
                            </Typography>
                          </Grid>
                        )}

                      {/* {orderList?.orderStatus === "approved" ? (
                      <Grid item xs={6}>
                        <div style={{ textAlign: "right" }}>
                          <Button
                            variant="contained"
                            color="primary"
                            style={{
                              marginRight: "8px",
                              padding: "8px 16px",
                              fontSize: "14px",
                            }}
                            onClick={() => setActiveStep("bookSampleShipment")}
                          >
                            BOOK SAMPLE SHIPMENT
                          </Button>
                        </div>
                      </Grid>
                    ) : (
                      ""
                    )} */}

                      {(journeySteps.find(
                        (ele: any) => ele.step === "DrugProductOrderApproval"
                      )?.status === 10 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "DrugProductOrderApproval"
                        )?.status === 20) &&
                        loginUser?.userId !=
                        allTreatmentOrderSampleDetails?.orderData
                          ?.approver && (
                          <Grid item xs={12}>
                            <Typography variant="h6" color="textPrimary">
                              {`${t("messages.orderWaitingForApproval")}${allTreatmentOrderSampleDetails?.orderData
                                  ?.submitter
                                }.`}
                            </Typography>
                          </Grid>
                        )}
                    </Grid>

                    <Grid container sx={{ mt: 2 }} alignItems="center">
                      {allTreatmentOrderSampleDetails?.treatmentData?.status
                        ?.step === "DrugProductOrderApproval" &&
                        allTreatmentOrderSampleDetails?.treatmentData?.status
                          ?.status === 40 && (
                          <Grid item xs={12}>
                            <Typography variant="h6" color="textPrimary">
                              The Order has been{" "}
                              <span style={{ color: "red" }}>rejected</span> at{" "}
                              {formatDateWithDayjs(
                                allTreatmentOrderSampleDetails.orderData
                                  .submitteddate
                              )}{" "}
                              by{" "}
                              {
                                allTreatmentOrderSampleDetails.orderData
                                  .approver
                              }
                            </Typography>
                          </Grid>
                        )}
                    </Grid>
                    {
                      (journeySteps.find(
                        (ele: any) => ele.step === "DrugProductOrderApproval"
                      )?.status === 30 ||
                        journeySteps.find(
                          (ele: any) => ele.step === "DrugProductOrderApproval"
                        )?.status === 40) && (
                        <Grid item xs={12} container justifyContent="flex-end">
                          <Link
                            onClick={
                              handleOpenDialogForProductOrderApprovalHistory
                            }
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
                      )

                      // <Grid item xs={12} container justifyContent="flex-end">
                      //   <a
                      //     onClick={
                      //       handleOpenDialogForProductOrderApprovalHistory
                      //     }
                      //     target="_blank"
                      //     rel="noopener noreferrer"
                      //     style={{
                      //       textDecoration: "underline",
                      //       cursor: "pointer",
                      //       color: "blue",
                      //     }}
                      //   >
                      //     Updated at {dateTimezoneFormat(lastUpdatedAt)}
                      //   </a>
                      // </Grid>
                    }
                  </Box>
                </Box>
              </div>
            ) : journeySteps.find(
              (ele: any) => ele.step === "DrugProductOrderApproval"
            )?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "bookSampleShipment" &&
            (journeySteps.find(
              (ele: any) => ele.step === "SampleShipmentBooking"
            )?.status == 10 ||
              journeySteps.find(
                (ele: any) => ele.step === "SampleShipmentBooking"
              )?.status == 20 ||
              journeySteps.find(
                (ele: any) => ele.step === "SampleShipmentBooking"
              )?.status == 30 ||
              journeySteps.find(
                (ele: any) => ele.step === "SampleShipmentBooking"
              )?.status == 40 &&
              Object.keys(labels).length > 0 ? (
              <SampleShipmentBooking
                treatmentId={treatmentId}
                therapyId={therapyId}
                journeySteps={journeySteps}
                orderId={orderId}
                coiNumber={coiNumber}
                labels={labels}
                errorMessageOnSampleBook={errorMessageOnSampleBook}
                manufcaturerSitesList={manufcaturerSitesList}
                courierList={courierList}
                courierId={courierId}
                sampleId={sampleId}
                handleInputChange={handleInputChange}
                bookshipmenterrors={bookshipmenterrors}
                setbookshipmenterrors={setbookshipmenterrors}
                selectedSampleLocationSite={selectedSampleLocationSite}
                handleSampleDeliveryLocationChange={
                  handleSampleDeliveryLocationChange
                }
                SchedulePickupDate={SchedulePickupDate}
                setSchedulePickupDate={setSchedulePickupDate}
                ScheduleDeliveryDate={ScheduleDeliveryDate}
                setScheduleDeliveryDate={setScheduleDeliveryDate}
                packageWeight={packageWeight}
                setPackageWeight={setPackageWeight}
                packageQuantity={packageQuantity}
                setPackageQuantity={setPackageQuantity}
                shippinginstructions={shippinginstructions}
                setshippinginstructions={setshippinginstructions}
                Content={Content}
                SampleType={SampleType}
                handleOpenDialogForWaybill={handleOpenDialogForWaybill}
                Waybill={Waybill}
                TrackingURL={TrackingURL}
                pickUpSiteName={pickUpSiteName}
                pickUpStreet1={pickUpStreet1}
                pickUpStreet2={pickUpStreet2}
                pickUpCity={pickUpCity}
                pickUpState={pickUpState}
                pickUpZip={pickUpZip}
                pickUpCountry={pickUpCountry}
                samplePickupContactName={samplePickupContactName}
                setSamplePickupContactName={setSamplePickupContactName}
                samplePickupContactPhone={samplePickupContactPhone}
                setSamplePickupContactPhone={setSamplePickupContactPhone}
                validatePhoneNumber={validatePhoneNumber}
                samplePickupContactEmail={samplePickupContactEmail}
                setSamplePickupContactEmail={setSamplePickupContactEmail}
                validateEmail={validateEmail}
                selectedSampleLocationDetail={selectedSampleLocationDetail}
                sampleDeliveryContactName={sampleDeliveryContactName}
                setSampleDeliveryContactName={setSampleDeliveryContactName}
                sampleDeliveryContactPhone={sampleDeliveryContactPhone}
                setSampleDeliveryContactPhone={setSampleDeliveryContactPhone}
                sampleDeliveryContactEmail={sampleDeliveryContactEmail}
                setSampleDeliveryContactEmail={setSampleDeliveryContactEmail}
                handleBookSampleShipment={handleBookSampleShipment}
                isSampleBookEnable={isSampleBookEnable}
                handleSubmit={handleSubmit}
                WaybillURL={WaybillURL}
                sampleShipmentBooked={sampleShipmentBooked}
                shipmentId={shipmentId}
                lastUpdatedAt={lastUpdatedAt}
                setFormDataArray={setFormDataArray}
                sampleShipmentId={sampleShipmentId}
                entitySampleShipment={entitySampleShipment}
                allLabels={allLabels}
                attributeFormRef={attributeFormRef}
              />
            ) : journeySteps.find(
              (ele: any) => ele.step === "SampleShipmentBooking"
            )?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "collectSample" &&
            (journeySteps.find((ele: any) => ele.step === "SampleCollection")
              ?.status == 10 ||
              journeySteps.find((ele: any) => ele.step === "SampleCollection")
                ?.status == 20 ||
              journeySteps.find((ele: any) => ele.step === "SampleCollection")
                ?.status == 30 ||
              journeySteps.find((ele: any) => ele.step === "SampleCollection")
                ?.status == 40 &&
              Object.keys(labels).length > 0 ? (
              <div>
                <SampleCollection
                  treatmentId={treatmentId}
                  journeySteps={journeySteps}
                  orderId={orderId}
                  coiNumber={coiNumber}
                  labels={labels}
                  sampleId={sampleId}
                  formEntries={formEntries}
                  handleUpdate={handleUpdate}
                  therapyId={therapyId}
                  handleDateChange={handleDateChange}
                  collectSampleErrors={collectSampleErrors}
                  handleInputChange1={handleInputChange1}
                  validateDinChange={validateDinChange}
                  handleFieldFocus={handleFieldFocus}
                  validateDinConfirmationChange={validateDinConfirmationChange}
                  validateDinVolumeChange={validateDinVolumeChange}
                  validateCellCountViabilityChange={
                    validateCellCountViabilityChange
                  }
                  validateCryobagIdChange={validateCryobagIdChange}
                  validateCryobagIDconfirmationChange={
                    validateCryobagIDconfirmationChange
                  }
                  handleAddCollection={handleAddCollection}
                  handleDelete={handleDelete}
                  lastUpdatedAt={lastUpdatedAt}
                  setFormDataArray={setFormDataArray}
                  entityTypeSample={entityTypeSample}
                  allLabels={allLabels}
                  attributeFormRef={attributeFormRef}
                />
              </div>
            ) : journeySteps.find((ele: any) => ele.step === "SampleCollection")
              ?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "shipSample" &&
            (journeySteps.find((ele: any) => ele.step === "SampleShipment")
              ?.status == 10 ||
              journeySteps.find((ele: any) => ele.step === "SampleShipment")
                ?.status == 20 ||
              journeySteps.find((ele: any) => ele.step === "SampleShipment")
                ?.status == 30 ||
              journeySteps.find((ele: any) => ele.step === "SampleShipment")
                ?.status == 40 &&
              Object.keys(labels).length > 0 ? (
              <div>
                <SampleShipment
                  treatmentId={treatmentId}
                  journeySteps={journeySteps}
                  orderId={orderId}
                  coiNumber={coiNumber}
                  labels={labels}
                  sampleId={sampleId}
                  shipSampleError={shipSampleError}
                  handlePickupDateChange={handlePickupDateChange}
                  sampleActualPickUpDate={sampleActualPickUpDate}
                  handleDeliveryDateChange={handleDeliveryDateChange}
                  sampleActualDeliveryDate={sampleActualDeliveryDate}
                  SchedulePickupDate={SchedulePickupDate}
                  ScheduleDeliveryDate={ScheduleDeliveryDate}
                  saveSampleShipment={saveSampleShipment}
                  lastUpdatedAt={lastUpdatedAt}
                  sampleShipmentId={sampleShipmentId}
                  setFormDataArray={setFormDataArray}
                  therapyId={therapyId}
                  entitySampleShipment={entitySampleShipment}
                  allLabels={allLabels}
                  attributeFormRef={attributeFormRef}
                />
              </div>
            ) : journeySteps.find((ele: any) => ele.step === "SampleShipment")
              ?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "manufactureDrug" &&
            (journeySteps.find(
              (ele: any) => ele.step === "DrugProductManufacturing"
            )?.status == 10 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductManufacturing"
              )?.status == 20 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductManufacturing"
              )?.status == 30 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductManufacturing"
              )?.status == 40 &&
              Object.keys(labels).length > 0 ? (
              <div>
                <Manufacturing
                  treatmentId={treatmentId}
                  journeySteps={journeySteps}
                  orderId={orderId}
                  coiNumber={coiNumber}
                  labels={labels}
                  productOrderId={productOrderId}
                  manufactureStartDate={manufactureStartDate}
                  handleManufactureDateChange={handleManufactureDateChange}
                  manufactureEndDate={manufactureEndDate}
                  handleManufactureEndDateChange={
                    handleManufactureEndDateChange
                  }
                  manufactureDrugDateErrors={manufactureDrugDateErrors}
                  productReadyDate={productReadyDate}
                  handleReadyDateChange={handleReadyDateChange}
                  productExpiryDate={productExpiryDate}
                  handleExpiryDateChange={handleExpiryDateChange}
                  productBatchId={productBatchId}
                  setProductBatchId={setProductBatchId}
                  validationErrors={validationErrors}
                  saveManufactureDrug={saveManufactureDrug}
                  lastUpdatedAt={lastUpdatedAt}
                  setFormDataArray={setFormDataArray}
                  therapyId={therapyId}
                  entityTypeProduct={entityTypeProduct}
                  allLabels={allLabels}
                  attributeFormRef={attributeFormRef}
                />
              </div>
            ) : journeySteps.find(
              (ele: any) => ele.step === "DrugProductManufacturing"
            )?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "bookDrugShipment" &&
            (journeySteps.find(
              (ele: any) => ele.step === "DrugProductShipmentBooking"
            )?.status == 10 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductShipmentBooking"
              )?.status == 20 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductShipmentBooking"
              )?.status == 30 ||
              journeySteps.find(
                (ele: any) => ele.step === "DrugProductShipmentBooking"
              )?.status == 40 &&
              Object.keys(labels).length > 0 ? (
              <div>
                <DrugProductShipmentBooking
                  treatmentId={treatmentId}
                  journeySteps={journeySteps}
                  orderId={orderId}
                  coiNumber={coiNumber}
                  labels={labels}
                  manufcaturerSitesList={manufcaturerSitesList}
                  courierList={courierList}
                  courierId={courierId}
                  handleInputChange2={handleInputChange2}
                  bookshipmenterrors={bookshipmenterrors}
                  setbookshipmenterrors={setbookshipmenterrors}
                  selectedProductLocationSite={selectedProductLocationSite}
                  handleDrugPickupLocationChange={
                    handleDrugPickupLocationChange
                  }
                  productSchedulePickupDate={productSchedulePickupDate}
                  setProductSchedulePickupDate={setProductSchedulePickupDate}
                  productScheduleDeliveryDate={productScheduleDeliveryDate}
                  setProductScheduleDeliveryDate={
                    setProductScheduleDeliveryDate
                  }
                  productPackageWeight={productPackageWeight}
                  setProductPackageWeight={setProductPackageWeight}
                  productPackageQuantity={productPackageQuantity}
                  setProductPackageQuantity={setProductPackageQuantity}
                  productShippinginstructions={productShippinginstructions}
                  setProductShippinginstructions={
                    setProductShippinginstructions
                  }
                  productContent={productContent}
                  SampleType={SampleType}
                  productWaybill={productWaybill}
                  productTrackingURL={productTrackingURL}
                  selectedProductLocationDetail={selectedProductLocationDetail}
                  productPickupContactName={productPickupContactName}
                  setProductPickupContactName={setProductPickupContactName}
                  productPickupContactPhone={productPickupContactPhone}
                  setProductPickupContactPhone={setProductPickupContactPhone}
                  validatePhoneNumber={validatePhoneNumber}
                  productDeliveryContactPhone={productDeliveryContactPhone}
                  productPickupContactEmail={productPickupContactEmail}
                  setProductPickupContactEmail={setProductPickupContactEmail}
                  validateEmail={validateEmail}
                  pickUpSiteName={pickUpSiteName}
                  pickUpStreet1={pickUpStreet1}
                  pickUpStreet2={pickUpStreet2}
                  pickUpCity={pickUpCity}
                  pickUpState={pickUpState}
                  pickUpZip={pickUpZip}
                  pickUpCountry={pickUpCountry}
                  productDeliveryContactName={productDeliveryContactName}
                  setProductDeliveryContactName={setProductDeliveryContactName}
                  setProductDeliveryContactPhone={
                    setProductDeliveryContactPhone
                  }
                  setProductDeliveryContactEmail={
                    setProductDeliveryContactEmail
                  }
                  productDeliveryContactEmail={productDeliveryContactEmail}
                  handleProductSubmit={handleProductSubmit}
                  isProductBookEnable={isProductBookEnable}
                  errorMessageOnProductBook={errorMessageOnProductBook}
                  handleProductBookShipment={handleProductBookShipment}
                  waybillUrl={productWaybillURL}
                  lastUpdatedAt={lastUpdatedAt}
                  therapyId={therapyId}
                  setFormDataArray={setFormDataArray}
                  productShipmentID={productShipmentID}
                  entityProductShipment={entityProductShipment}
                  allLabels={allLabels}
                  bookshipmentProddetails={bookshipmentProddetails}
                  drugProductShipmentBookingSaved={
                    drugProductShipmentBookingSaved
                  }
                  attributeFormRef={attributeFormRef}
                />
              </div>
            ) : journeySteps.find(
              (ele: any) => ele.step === "DrugProductShipmentBooking"
            )?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "shipDrug" &&
            (journeySteps.find((ele: any) => ele.step === "DrugProductShipment")
              ?.status == 10 ||
              journeySteps.find((ele: any) => ele.step === "DrugProductShipment")
                ?.status == 20 ||
              journeySteps.find((ele: any) => ele.step === "DrugProductShipment")
                ?.status == 30 ||
              journeySteps.find((ele: any) => ele.step === "DrugProductShipment")
                ?.status == 40 &&
              Object.keys(labels).length > 0 ? (
              <div>
                <DrugProductShipment
                  treatmentId={treatmentId}
                  journeySteps={journeySteps}
                  orderId={orderId}
                  coiNumber={coiNumber}
                  labels={labels}
                  productOrderId={productOrderId}
                  shipDrugError={shipDrugError}
                  drugActualPickUpDate={drugActualPickUpDate}
                  handleDrugPickupDateChange={handleDrugPickupDateChange}
                  drugActualDeliveryDate={drugActualDeliveryDate}
                  handleDrugDeliveryDateChange={handleDrugDeliveryDateChange}
                  bookDrugSchedulePickupDate={bookDrugSchedulePickupDate}
                  bookDrugScheduleDeliveryDate={bookDrugScheduleDeliveryDate}
                  saveDrugShipment={saveDrugShipment}
                  productShipmentID={productShipmentID}
                  lastUpdatedAt={lastUpdatedAt}
                  therapyId={therapyId}
                  setFormDataArray={setFormDataArray}
                  entityProductShipment={entityProductShipment}
                  allLabels={allLabels}
                  attributeFormRef={attributeFormRef}
                />
              </div>
            ) : journeySteps.find(
              (ele: any) => ele.step === "DrugProductShipment"
            )?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}

          {activeStep === "infuse" &&
            (journeySteps.find((ele: any) => ele.step === "Infusion")?.status ==
              10 ||
              journeySteps.find((ele: any) => ele.step === "Infusion")?.status ==
              20 ||
              journeySteps.find((ele: any) => ele.step === "Infusion")?.status ==
              30 ||
              journeySteps.find((ele: any) => ele.step === "Infusion")?.status ==
              40 ? (
              <div>
                <Infusion
                  therapyId={therapyId}
                  treatmentId={treatmentId}
                  journeySteps={journeySteps}
                  orderData={orderData}
                  infusionDate={infusionDate}
                  handleInfusionDateChange={handleInfusionDateChange}
                  saveInfusionDate={saveInfusionDate}
                  orderId={orderId}
                  labels={labels}
                  coiNumber={coiNumber}
                  lastUpdatedAt={lastUpdatedAt}
                />
              </div>
            ) : journeySteps.find((ele: any) => ele.step === "Infusion")
              ?.status === 5 ? (
              <Typography
                variant="h6"
                color="error"
                sx={{
                  mb: 2,
                  p: 4,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <Alert variant="outlined" severity="error">
                  {t("messages.previousStepIncomplete")}
                </Alert>
              </Typography>
            ) : null)}
        </Grid>
      </Grid>
      {/* Dialog Box for add comment  */}
      <Dialog
        open={openAddCommentPopup}
        onClose={handleCloseAddCommentPopup}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Comment</DialogTitle>
        <DialogContent>
          <Grid
            sx={{
              marginTop: "2%",
            }}
          >
            <TextField
              autoFocus
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Add a comment"
              label="Comments"
              type="text"
              value={treatmentComment}
              multiline
              rows={4} // Set the number of rows for the textarea
              InputLabelProps={{
                style: { width: "calc(100% + 20px)" }, // Adjust the width as needed
              }}
              onChange={(e: any) => {
                setAddComment(e.target.value);
              }}
            />
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseAddCommentPopup}
            // variant="contained"
            // color="secondary"
            className="cancelButton"
          >
            {t("buttons.close")}
          </Button>
          <Button
            onClick={saveTreatmentComment}
            // variant="contained"
            // color="primary"
            className="saveButton"
          >
            {t("common.save")}
          </Button>
        </DialogActions>
      </Dialog>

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
          Order Added Successfully
        </Alert>
      </Snackbar>
      {errorMessage ? (
        <Snackbar
          open={openErrorSnackbar}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity="error"
            variant="filled"
          >
            {errorMessage}
          </Alert>
        </Snackbar>
      ) : null}
      <Snackbar
        open={orderUpdatedSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          Order Updated Successfully
        </Alert>
      </Snackbar>
      <Snackbar
        open={addTreatmentCommentSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          Comment Added Successfully
        </Alert>
      </Snackbar>
      <Snackbar
        open={openSnackbarbookshipment}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Book Shipmanet save Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={Opencollectsample}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Collect Sample save Successfully"}
        </Alert>
      </Snackbar>

      <Snackbar
        open={orderSubmittedSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Order Submitted For Approval"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openShipSampleSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Sample Saved Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openDrugSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          variant="filled"
        >
          {"Drug Saved Successfully"}
        </Alert>
      </Snackbar>
      <Snackbar
        open={isRequired} autoHideDuration={3000}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        onClose={handleCloseSnackbar}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={handleCloseSnackbar}
        >
          {"Please fill out all required fields!"}
        </Alert>
      </Snackbar>
      <Dialog
        open={openHistoryDialog}
        onClose={handleHistoryClose}
        scroll={scroll}
        aria-labelledby="scroll-dialog-title"
        aria-describedby="scroll-dialog-description"
        maxWidth="xl"
      >
        <DialogTitle id="scroll-dialog-title">Order History</DialogTitle>
        <DialogContent dividers={scroll === "paper"}>
          <DialogContentText
            id="scroll-dialog-description"
            ref={descriptionElementRef}
            tabIndex={-1}
          >
            <Box sx={{ height: 400, width: "100%" }}>
              {/* <DataGrid
                rows={rows}
                columns={columns}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 5,
                    },
                  },
                }}
                pageSizeOptions={[5]}
                disableRowSelectionOnClick
              /> */}
            </Box>
          </DialogContentText>
        </DialogContent>
      </Dialog>

      <Dialog
        open={openDialogForWaybill}
        onClose={handleCloseDialogForWaybill}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Tracking Details</DialogTitle>
        <DialogContent>
          <Grid
            sx={{
              marginTop: "2%",
            }}
          >
            <strong>
              {labels?.["waybill(infoOnly)"] ||
                `${t("order.waybill(infoOnly)")}`}
              : {Waybill}
            </strong>
            <div style={{ paddingTop: "10px" }}>
              <strong>
                {labels?.["trackingUrl(infoOnly)"] ||
                  `${t("order.trackingUrl(infoOnly)")}`}
              </strong>
              :{" "}
              <a href={TrackingURL} target="_blank" rel="noopener noreferrer">
                {TrackingURL}
              </a>
            </div>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleCloseDialogForWaybill}
            // variant="contained"
            // color="secondary"
            className="cancelButton"
          >
            {t("buttons.close")}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default EditTreatment;
