"use client"

import React from "react";
import { Box } from "@mui/material"; // Import MUI Box from Material-UI
import { useTranslation } from "react-i18next"; // If using i18next for translations

// Define the props for the OrderInfoBox component
interface OrderInfoBoxProps {
  orderId: string;
  coiNumber: string;
  t: any; // t function for translations
  labels: {
    drugOrderId?: string;
    coiNumber?: string;
  };
  viewWidth?: string;
}

const OrderInfoBox: React.FC<OrderInfoBoxProps> = ({
  orderId,
  coiNumber,
  t,
  labels,
  viewWidth = "100%",
}) => {
  return (
    <Box
      width={viewWidth}
      sx={{
        padding: "10px 15px",
        backgroundColor: "#EFEFEF",
        borderRadius: "11px",
      }}
    >
      <Box>
        <strong style={{ fontSize: "17px" }}>{t("Treatment.OrderInfo")}</strong>
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          padding: "2px 0px",
        }}
      >
        <Box>
          <strong style={{ fontSize: "14px" }}>
            {labels.drugOrderId || t("order.drugOrderId")}
          </strong>
          : {orderId}
        </Box>
        <Box>
          <strong style={{ fontSize: "14px" }}>
            {labels.coiNumber || t("order.coiNumber")}
          </strong>
          : {coiNumber}
        </Box>
      </Box>
    </Box>
  );
};

export default OrderInfoBox;
