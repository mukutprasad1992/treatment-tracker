"use client";

import { Box, Typography, TextField, Button, Container, CssBaseline, Alert, Grid } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;


export default function ForgotPassword() {
    const [forgotEmail, setForgotEmail] = useState("");
    const { t } = useTranslation();
    const [emailField, setEmailField] = useState(true);
    const [passwordField, setPasswordField] = useState(false);
    const [resetValue, setResetValue] = useState("");
    const [emailKey, setEmailKey] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [isVerified, setIsVerified] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [errors, setErrors] = useState({
        resetPassword: '',
        emailField: '',
        newPassword: ''
    });

    const handleVerification = async (event: any) => {
        event.preventDefault();
        if (emailKey != resetValue) {
            setErrors((prev) => ({
                ...prev, resetPassword: "not valid reset key"
            }))
        } else {
            setIsVerified(true);
            setPasswordField(false);
        }
    };

    const handleResetPassword = async (event: any) => {
        event.preventDefault();
        if (!newPassword) {
            setErrors((prev) => ({
                ...prev, newPassword: 'password field is required'
            }))
            return;
        }
        try {
            const payload = {
                email: forgotEmail,
                password: newPassword,
            };
            const response = await fetch(`${baseUrl}auth/changePassword`, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                await response.json();
                setForgotEmail("");
                setResetValue("");
                setNewPassword("");
                setEmailField(true);
                setPasswordField(false);
                setIsVerified(false);
                window.location.href = '/login';
            } else {
                const errorData = await response.json();
                setErrorMessage(errorData.error || "An error occured");
            }
        } catch (error: any) {
            setErrorMessage(error.message || "Failed to fetch");

        }
    }

    const handleForgotPassword = async (event: any) => {
        event.preventDefault();
        if (!forgotEmail) {
            setErrors((prev) => ({
                ...prev, emailField: 'email field is required'
            }))
            return;
        }
        const emailData = {
            email: forgotEmail
        }
        try {
            const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
            const res = await fetch(`${baseUrl}auth/resetPassword`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(emailData)
            });
            if (res.ok) {
                const data = await res.json();
                setEmailField(false);
                setPasswordField(true);
                setEmailKey(data.resetKey);
            } else {
                const errorData = await res.json();
                setErrorMessage(errorData.error || "An error occured");
            }
        } catch (error: any) {
            setErrorMessage(error.message || "Failed to fetch");
        }
    }
    return (
        <Container component="main" maxWidth="xs">
            <CssBaseline />
            {errorMessage && (
                <Grid
                    container
                    spacing={2}
                    p={2}
                    sx={{ backgroundColor: "white", borderRadius: 2 }}
                >
                    <Grid item xs={12}>
                        <Box bgcolor={"error.light"}>
                            <Alert severity="error">{errorMessage}</Alert>
                        </Box>
                    </Grid>
                </Grid>
            )}
            <Box sx={{
                backgroundColor: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                maxWidth: '500px',
                height: 'auto',
                justifyContent: 'center',
                borderRadius: '8px',
                boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.1)',
                padding: '16px'
            }}>
                <Typography id="forgot-password-modal-title" variant="h6" component="h2">
                    Forgot Password?
                </Typography>
                {emailField && <Typography id="forgot-password-modal-description" sx={{ mt: 2 }}>
                    Please enter your email address. We will send you a recovery password to reset your password.
                </Typography>}
                {emailField && <form style={{ width: '100%' }}>
                    <TextField
                        margin="normal"
                        fullWidth
                        size='medium'
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        id="forgot-password-email"
                        label="Email Address"
                        helperText={errors.emailField}
                        error={Boolean(errors.emailField)}
                        variant="outlined"
                        required
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                        <Button onClick={handleForgotPassword} variant="contained" color="primary" sx={{ width: 'calc(50% - 8px)' }}>
                        {t("buttons.sendResetCode")}
                        </Button>
                        <Button onClick={() => window.location.href = '/login'} variant="contained" color="primary" sx={{ width: 'calc(50% - 8px)', marginLeft: 'auto' }}>
                        {t("buttons.goToLogin")}
                        </Button>
                    </Box>
                </form>}
                {passwordField && <Typography id="forgot-password-modal-description" sx={{ mt: 2 }}>
                    Please enter the reset key received to your email.
                </Typography>}
                {passwordField && <form style={{ width: '100%' }}>
                    <TextField
                        margin="normal"
                        fullWidth
                        value={resetValue}
                        onChange={(e) => setResetValue(e.target.value)}
                        id="reset-password-email"
                        label="Reset Value"
                        variant="outlined"
                        error={Boolean(errors.resetPassword)}
                        helperText={errors.resetPassword}
                        required
                    />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                        <Button onClick={handleVerification} variant="contained" color="primary" sx={{ width: 'calc(50% - 8px)' }}>
                        {t("buttons.enterVerificationKey")}
                        </Button>
                        <Button onClick={() => window.location.href = '/login'} variant="contained" color="primary" sx={{ width: 'calc(50% - 8px)', marginLeft: 'auto' }}>
                        {t("buttons.goToLogin")}
                        </Button>
                    </Box>

                </form>}

                {isVerified && <Typography id="forgot-password-modal-description" sx={{ mt: 2 }}>
                    Please enter the new Password.
                </Typography>}
                {isVerified && <form style={{ width: '100%' }}>
                    <TextField
                        margin="normal"
                        fullWidth
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        id="newPassword"
                        label="New Password"
                        variant="outlined"
                        error={Boolean(errors.newPassword)}
                        helperText={errors.newPassword}
                        required
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                        <Button onClick={handleResetPassword} variant="contained" color="primary" sx={{ width: 'calc(50% - 8px)' }}>
                        {t("buttons.setNewPassword")}
                        </Button>
                        <Button onClick={() => window.location.href = '/login'} variant="contained" color="primary" sx={{ width: 'calc(50% - 8px)', marginLeft: 'auto' }}>
                        {t("buttons.goToLogin")}
                        </Button>
                    </Box>
                </form>}
            </Box>
        </Container>
    )
}