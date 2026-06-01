"use client";
import React from "react";
import { Container, Box, Typography, Button } from "@mui/material";
import { AccountCircle, Email, Phone, Edit } from "@mui/icons-material";
import Link from "next/link";
import { useTranslation, UseTranslation } from "next-i18next";

const ProfilePage = () => {
  const { t } = useTranslation();
  return (
    <Container maxWidth="sm" style={{ marginTop: "50px" }}>
      <Box display="flex" mb={2}>
        <AccountCircle fontSize="large" />
        <Box ml={2}>
          <Typography variant="h6">ADAM WALKER</Typography>
        </Box>
      </Box>

      <Box display="flex" alignItems="start" mb={2}>
        <Email fontSize="large" />
        <Box ml={2}>
          <Typography variant="body1">adam@walks.com</Typography>
        </Box>
      </Box>

      <Box display="flex" alignItems="start" mb={2}>
        <Phone fontSize="large" />
        <Box ml={2}>
          <Typography variant="body1">+1234567890</Typography>
        </Box>
      </Box>

      <Box display="flex" justifyContent="center" mt={4}>
        <Link href={"updateProfile"}>
          <Button variant="contained" color="primary" startIcon={<Edit />}>
            {t("buttons.updateProfile")}
          </Button>
        </Link>
      </Box>
    </Container>
  );
};

export default ProfilePage;
