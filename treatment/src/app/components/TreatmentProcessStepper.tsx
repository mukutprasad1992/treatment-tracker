import React, { useEffect, useState } from 'react';
import { Stepper, Step, StepLabel, Box, Theme, IconButton } from '@mui/material';
import {
  AirplaneIcon as ShipIcon,
  PersonIcon as OnboardIcon,
  CellsIcon as ManufactureIcon,
  MonitorIcon as OrderIcon,
  RaceFlagIcon as FinalizeIcon,
  ClickboardIcon as BookShipmentIcon,
  CheckMarkIcon as ApproveIcon,
  CollectIcon,
  InfuseIcon
} from "./Icons";
import Image from "next/image";
import { styled } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import CircleIcon from '@mui/icons-material/Circle';
// import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined';
// import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
// import PendingIcon from "@mui/icons-material/Pending";
// import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
interface StepData {
  image: string;
  key: number;
  label: string;
  status: number;
  icon: JSX.Element;
};

interface FlowIndicatorProps {
  status: number;
  active: boolean;
  theme?: Theme;
}

const StyledIconButton = styled(IconButton)({  
  padding: "0px 0px 0px 0px",
  margin: "-2px 0px 0px -2px"
});

const isFirefox = navigator.userAgent.indexOf("Firefox") !== -1 ;
const imagePath = "../../assets/images/";
// const steps: StepData[] = [
//   { image: "person.svg", key: 0, label: 'onboardPatient', status:0, icon: <OnboardIcon /> },
//   { image: "monitor.svg", key: 1, label: 'orderDrug', status:0, icon: <OrderIcon /> },
//   { image: "race-flag.svg", key: 2, label: 'finalizeDrugOrder', status:0, icon: <FinalizeIcon /> },
//   { image: "check-mark.svg", key: 3, label: 'approveDrugOrder', status:0, icon: <ApproveIcon /> },
//   { image: "schedule-shipping.svg", key: 4, label: 'bookSampleShipment', status:0, icon: <BookShipmentIcon /> },
//   { image: "collect.svg", key: 5, label: 'collectSample', status:0, icon: <CollectIcon /> },
//   { image: "shipping3.svg", key: 6, label: 'shipSample', status:0, icon: <ShipIcon /> },
//   { image: "cells.svg", key: 7, label: 'manufactureDrug', status:0, icon: <ManufactureIcon /> },
//   { image: "schedule-shipping.svg", key: 8, label: 'bookDrugShipment', status:0, icon: <BookShipmentIcon /> },
//   { image: "shipping3.svg", key: 9, label: 'shipDrug', status:0, icon: <ShipIcon /> },
//   { image: "infuse.svg", key: 10, label: 'infuse', status:0, icon: <InfuseIcon /> },
// ];

const CustomStepper = styled(Stepper)(({ theme }: { theme: Theme }) => ({
  '& .MuiStep-root': {
    padding: 0,
    marginRight: theme.spacing(4),
  },
  '& .MuiStepConnector-root': {
    top: '60px', //'calc(100% - 11px)', // Center of the FlowIndicator
    left: 'calc(-95%)', // Half of FlowIndicator width
    right: 'calc(50% + 6px)',
  },
  '& .MuiStepConnector-line': {
    borderTopWidth: '2px',
  },
}));

const CustomStepLabel = styled(StepLabel)<any>(({theme, active})=>({
  flexDirection: 'column',
  alignItems: 'center',
//  backgroundColor: active ? '#E0E8F0' : 'white',
  lineHeight: 1.2,
  '& .MuiStepLabel-iconContainer': {
    paddingRight: 0,
  },
  '&:hover': {
    cursor: 'pointer',
    backgroundColor: '#E0FFF0'
  },
}));

const StepContent = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  width: '70px', // Adjust as needed
}));

const FlowIndicator = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active',
})<FlowIndicatorProps>(({ theme, active, status }) => ({
  width: '20px',
  height: '20px',
  borderRadius: '50%',
  backgroundColor: active ? theme.palette.primary.main : '#ccc',
  marginTop: theme.spacing(1),
  zIndex: 1, // Ensure the dot is above the connector line
  '&::after': {
    content: active ? '""' : 'none',
    top: '106%',
    position: "absolute",
    transform: isFirefox?"translateX(-110%)":"translateX(-50%)",
    width: 0,
    height: 0,
    borderLeft: "10px solid transparent",
    borderRight: "10px solid transparent",
    borderBottom: "10px solid grey"
  }
}));

const IconWrapper = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active',
})<any>(({theme, active})=>({
  height: '40px', // Fixed height for icon
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#6080E0',
  fontSize: 'large',
//  backgroundColor: active ? '#E0FFF0' : 'blue',
}));

const ImageWrapper = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active',
})<any>(({theme, active})=>({
  width: '40px',
  height: '40px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#6080E0',
  marginBottom: '2px',
//  backgroundColor: active ? '#E0F0FF' : 'white',
}));

const LabelWrapper = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'active',
})<any>(({theme, active})=>({
  height: '50px', // Fixed height for label
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.65rem',
  fontWeight: '600',
  textAlign: 'center',
  // backgroundColor: active ? '#E0EFF0' : 'white',
  // '&:hover': {
  //   cursor: 'pointer',
  //   backgroundColor: '#E0FFF0'
  // },
}));

const Indicator = ({ s }: any) => {  
  if (s.status === 0) {
    return (
      <CancelIcon sx={{ color: "grey" }} />
    );
  } else if (s.status === 5) {
    return (
          <CircleIcon sx={{ color: "#0290BC" }} />
    );
  } else if (s.status === 10) {
    return (
          <CircleIcon sx={{ color: "#0290BC" }} />
    );
  } else if (s.status === 20) {
    return (
          <CircleIcon sx={{ color: "#003F6F"}}/>
    );
  } else if (s.status === 30) {
    return (
          <CheckCircleIcon sx={{ color: "green" }} />
    );
  } else if (s.status === 40) {
    return (
          <ErrorIcon sx={{ color: "red" }} />
    );
  }
};

const TreatmentProcessStepper = ({ stepKey, handleOnClick, stepsData, stepDataKey }: any) => {
  const activeStep = stepKey; // Set this to the current active step
  const currentStep = stepDataKey;

  const [filteredSteps, setFilteredSteps] = useState<any>([])
  const { t } = useTranslation();

  const stepLabelMapping: any = {
    'onboardPatient': 'PatientOnboardRequest',
    'orderDrug': 'DrugProductOrder',
    'finalizeDrugOrder': 'DrugProductOrderReview',
    'approveDrugOrder': 'DrugProductOrderApproval',
    'bookSampleShipment': 'SampleShipmentBooking',
    'collectSample': 'SampleCollection',
    'shipSample': 'SampleShipment',
    'manufactureDrug': 'DrugProductManufacturing',
    'bookDrugShipment': 'DrugProductShipmentBooking',
    'shipDrug': 'DrugProductShipment',
    'infuse': 'Infusion'
  };

  const imageMapping:any = {
    onboardPatient: "person.svg",
    orderDrug: "monitor.svg",
    finalizeDrugOrder: "review.svg", // "race-flag.svg",
    approveDrugOrder: "approval.svg",//"check-mark.svg",
    bookSampleShipment: "schedule-shipping.svg",
    collectSample: "collect.svg",
    shipSample: "shipping3.svg",
    manufactureDrug: "cells.svg",
    bookDrugShipment: "schedule-shipping.svg",
    shipDrug: "shipping3.svg",
    infuse: "infuse.svg"
  };

  const icons: any = {
    onboardPatient: <OnboardIcon />,
    orderDrug: <OrderIcon />,
    finalizeDrugOrder: <FinalizeIcon />,
    approveDrugOrder: <ApproveIcon />,
    bookSampleShipment: <BookShipmentIcon />,
    collectSample: <CollectIcon />,
    shipSample: <ShipIcon />,
    manufactureDrug: <ManufactureIcon />,
    bookDrugShipment: <BookShipmentIcon />,
    shipDrug: <ShipIcon />,
    infuse: <InfuseIcon />
  };

  const getImagePath = (active: boolean) => {
    return active ? imagePath + 'active/' : imagePath;
  };
  useEffect(() => {
    const data = Object.keys(stepLabelMapping)
      .map((label, key) => {
        const step = stepsData.find((s: any) => s.step === stepLabelMapping[label] && s.status !== 0);
        if (step) {
          return {
            image:  imageMapping[label],
            key,
            label,
            status: step.status,
            icon: icons[label]
          };
        }
        return null;
      })
      .filter(item => item !== null);

    setFilteredSteps(data);
  }, [stepsData]); 

  return (
    <CustomStepper activeStep={stepDataKey} orientation="horizontal" alternativeLabel>
      {filteredSteps?.map((step:any, index:any) => (
        <Step key={step.label}>
          <CustomStepLabel active={step.label === stepDataKey} onClick={() => handleOnClick(step.label)}
            StepIconComponent={() => (
              <StepContent>
                <ImageWrapper active={step.label === stepDataKey} >
                  <Image src={getImagePath(step.label === stepDataKey) + step.image} alt={'Treatment.ribbon.' + step.label} width="32" height="32" style={{ filter: `invert(1) hue-rotate("red")` }}/>
                </ImageWrapper>
                {/* <IconWrapper>{step.icon}</IconWrapper> */}
                <FlowIndicator active={step.label === stepDataKey} status={step.status} >
                  <StyledIconButton >
                  <Indicator s={step} />
                  </StyledIconButton>
                </FlowIndicator>
                <LabelWrapper active={step.label === stepDataKey}>{t('Treatment.ribbon.' + step.label)}</LabelWrapper>
              </StepContent>
            )}
          />
        </Step>
      ))}
    </CustomStepper>
  );
};

export default TreatmentProcessStepper;
