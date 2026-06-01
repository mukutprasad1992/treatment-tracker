"use client"
import React, { useState } from 'react';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'next-i18next';

const ResetPasswordPage = () => {
    const [emailOrUsername, setEmailOrUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const { t } = useTranslation();
    const sendResetLink = () => {
        console.log(`Send reset link to ${emailOrUsername}`);
     };

    const resetPassword = () => {
         const passwordData = {
           emailOrUsername,
           newPassword,
           confirmNewPassword,
         };

        // Add logic to handle password reset
    };

    return (
      <div>
        <Grid container spacing={2}>
          {/* <Grid item xs={12}>
                    <Typography variant="h4" gutterBottom>
                        Reset Password
                    </Typography>
                </Grid> */}
          <Grid item xs={6}>
            <TextField
              autoFocus
              margin="dense"
              id="emailOrUsername"
              label="Email/Username"
              fullWidth
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <Button
              onClick={sendResetLink}
              className="submitButton" // color="primary"
            >
              {t("buttons.sendResetLink")}
            </Button>
          </Grid>
          <Grid item xs={6}>
            <TextField
              margin="dense"
              id="newPassword"
              label="New Password"
              fullWidth
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              margin="dense"
              id="confirmNewPassword"
              label="Confirm New Password"
              fullWidth
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <DialogActions>
              <Button
                className="cancelButton" // variant="outlined" size="large"
              >
                {t("common.cancel")}
              </Button>
              <Button
                onClick={resetPassword}
                className="submitButton"
                //color="primary" variant="contained"
              >
                {t("buttons.submit")}
              </Button>
            </DialogActions>
          </Grid>
        </Grid>
      </div>
    );
};

export default ResetPasswordPage;
