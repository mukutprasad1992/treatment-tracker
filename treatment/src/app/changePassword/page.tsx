"use client";
import React, { useState } from "react";
import Button from "@mui/material/Button";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { Alert, Snackbar } from "@mui/material";
import { logout } from "../services/authService";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const ChangePasswordPage = () => {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const { t } = useTranslation();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState("");
  const [openSuccessSnackbar, setOpenSuccessSnackbar] = useState(false);
  const [openErrorSnackbar, setOpenErrorSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const validateFields = () => {
    const newErrors: any = {};
    let isValid: boolean = true;
    if (!currentPassword.trim()) {
      newErrors.currentPassword = "*Current password is required";
      isValid = false;
    }
    if (!newPassword.trim()) {
      newErrors.newPassword = "New password is required";
      isValid = false;
    } else {
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

      if (!passwordRegex.test(newPassword)) {
        newErrors.newPassword =
          "Password must be between 8 and 20 characters long and include at least one uppercase letter, one lowercase letter, one digit, and one special character (e.g., @$!%*?&).";
        isValid = false;
      }
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Confirm password is required";
      isValid = false;
    } else if (confirmPassword.trim()) {
      if (newPassword !== confirmPassword) {
        newErrors.confirmPassword =
          "Confirm password is not match with new password";
        isValid = false;
      }
    }
    setErrors(newErrors);
    return isValid;
  };
  const handleCloseSuccessSnackbar = () => {
    setOpenSuccessSnackbar(false);
  };

  const handleCloseErrorSnackbar = () => {
    setOpenErrorSnackbar(false);
  };

  const changePassword = async () => {
    if (!validateFields()) {
      return;
    }
    try {
      const getUser = localStorage.getItem("user") ?? "{}";
      const getUserParsed = JSON.parse(getUser);
      const changePasswordData = {
        userId: getUserParsed.userId,
        currentPassword: currentPassword,
        newPassword: newPassword,
      };
      const token = localStorage.getItem("token");
      const response = await fetch(`${baseUrl}auth/changePassword`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        method: "PUT",
        body: JSON.stringify(changePasswordData),
      });
      if (response.ok) {
        const successData = await response.json();
        setSuccess(successData.message);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setOpenSuccessSnackbar(true);
        logout();
        router.push("/login");
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.message || "An error occurred");
        setOpenErrorSnackbar(true);
        console.error("An error occurred:", errorData.message);
      }
    } catch (error: any) {
      setErrorMessage(error.error || "Faile to fetch");
      console.error("An error occurred:", error);
      setOpenErrorSnackbar(true);
    }
  };

  return (
    <div>
      <Grid container spacing={2}>
        {/* <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
          {t("common.changePassword")}
          </Typography>
        </Grid> */}
        <Grid item xs={6}>
          <TextField
            autoFocus
            margin="dense"
            id="currentPassword"
            label="Current Password *"
            fullWidth
            type="password"
            value={currentPassword}
            error={Boolean(errors.currentPassword)}
            helperText={errors.currentPassword}
            onChange={(e) => {
              const getCurrentPassword = e.target.value;
              setCurrentPassword(getCurrentPassword);
              if (errors.currentPassword) {
                if (getCurrentPassword.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    currentPassword: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!currentPassword.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  currentPassword: "Current password is required",
                }));
              }
            }}
          />
        </Grid>
        <Grid item xs={6}></Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="newPassword"
            label="New Password *"
            fullWidth
            type="password"
            value={newPassword}
            error={Boolean(errors.newPassword)}
            helperText={errors.newPassword}
            onChange={(e) => {
              const getNewPassword = e.target.value;
              setNewPassword(getNewPassword);
              if (errors.newPassword) {
                if (newPassword.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    newPassword: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!newPassword.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  newPassword: "New password is required",
                }));
              } else {
                const passwordRegex =
                  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/;

                if (!passwordRegex.test(newPassword)) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    newPassword:
                      "Password must be between 8 and 20 characters long and include at least one uppercase letter, one lowercase letter, one digit, and one special character (e.g., @$!%*?&).",
                  }));
                }
              }
            }}
          />
        </Grid>
        <Grid item xs={6}></Grid>
        <Grid item xs={6}>
          <TextField
            margin="dense"
            id="confirmPassword"
            label="Confirm Password *"
            fullWidth
            type="password"
            value={confirmPassword}
            error={Boolean(errors.confirmPassword)}
            helperText={errors.confirmPassword}
            onChange={(e) => {
              const getConfirmPassword = e.target.value;
              setConfirmPassword(getConfirmPassword);
              if (errors.confirmPassword) {
                if (confirmPassword.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    confirmPassword: "",
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!confirmPassword.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  confirmPassword: "Confirm password is required",
                }));
              } else if (confirmPassword.trim()) {
                if (newPassword !== confirmPassword) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    confirmPassword:
                      "Confirm password is not match with new password",
                  }));
                }
              }
            }}
          />
        </Grid>
        <Grid item xs={6}></Grid>
        <Grid item xs={1}>
          <DialogActions>
            <Button
              onClick={changePassword}
              className="saveButton"
              // color="primary"
              // variant="contained"
            >
              {t("buttons.submit")}
            </Button>
          </DialogActions>
        </Grid>
        <Grid item xs={11}></Grid>
      </Grid>
      <Snackbar
        open={openSuccessSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSuccessSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSuccessSnackbar}
          severity="success"
          variant="filled"
        >
          {success}
        </Alert>
      </Snackbar>
      <Snackbar
        open={openErrorSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseErrorSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseErrorSnackbar}
          severity="error"
          variant="filled"
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default ChangePasswordPage;
