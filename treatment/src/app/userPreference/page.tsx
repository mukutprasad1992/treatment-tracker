"use client";
import React, { useState, useEffect } from 'react';
import { FormControl, InputLabel, Select, MenuItem, Grid, DialogActions, Button, Snackbar, Alert, CircularProgress, Typography, Autocomplete, TextField, Box } from '@mui/material';
import i18n from '../components/i18n';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

const LanguageDropdown = () => {
  const [language, setLanguage] = useState('en');
  const [selectResource, setSelectResource] = useState("");
  const [userId, setUserId] = useState("");
  const [resourceList, setResourceList] = useState<any>([]);
  const router = useRouter();
  const { t } = useTranslation();
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState<any>(null);
  const [landingPage, setLandingPage] = useState<any>(null);
  const [userPreference, setUserPreference] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLanguageChange = (event: any) => {
    const selectedLanguage = event.target.value;
    setLanguage(selectedLanguage);
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedLanguage', selectedLanguage);
    }
    i18n.changeLanguage(selectedLanguage);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const storedPreferences: any = localStorage.getItem('preferences');
        const permissions = localStorage.getItem('access-roles');
        const preferences = localStorage.getItem('userPreferences');
        if (storedPreferences) {
          setPreferences(JSON.parse(storedPreferences));
        }

        if (preferences) {
          setUserPreference(JSON.parse(preferences));
        }

        if (permissions) {
          const parsed = JSON.parse(permissions);
          let filter = parsed.access.filter((ele: any) => ele.action !== 'none' && ele.type == 'page')
          setResourceList(filter);
        }
      } catch (error) {
        console.error('Error accessing localStorage:', error);
      }
    }
  }, [router]);

  useEffect(() => {
    if (userPreference) {
      const initialLandingPage = resourceList.find((item: any) => item.route === userPreference.landingPage);
      setLandingPage(initialLandingPage);
    }
  }, [userPreference]);


  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userPreferences = JSON.parse(localStorage.getItem('userPreferences') || '{}');

      const storedLng = userPreferences.language || 'en';
      if (storedLng) {
        setLanguage(storedLng);
        i18n.changeLanguage(storedLng);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const user: any = localStorage.getItem('user');
        const parsedUser = JSON.parse(user);
        setUserId(parsedUser.userId);
      } catch (error) {
        console.error('Error accessing localStorage:', error);
      }
    }
  }, [router]);

  const onUpdate = async () => {

    const preference = {
      landingPage: landingPage.route,
      language: language,
      therapy: null
    };

    const filteredPreferences = Object.fromEntries(
      Object.entries(preference).filter(([key, value]) => value !== null && value !== "")
    );

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        setLoading(true);
        const response = await fetch(`${baseUrl}user/preferences/${userId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(filteredPreferences),
        });
        setLoading(false);
        if (response.ok) {
          setOpenSnackbar(true);
          const userPreferences = localStorage.getItem('userPreferences');
          if (userPreferences) {
            const parsedPreference = JSON.parse(userPreferences);
            parsedPreference.language = language;
            localStorage.setItem('userPreferences', JSON.stringify(parsedPreference));
          }
          filteredPreferences['grid'] = preferences?.grid;
          filteredPreferences['landingPage'] = filteredPreferences?.landingPage ? filteredPreferences?.landingPage : preferences.landingPage;
          filteredPreferences['language'] = filteredPreferences?.language ? filteredPreferences?.language : preferences.language;
          filteredPreferences['therapy'] = filteredPreferences?.therapy ? filteredPreferences?.therapy : preferences?.therapy;

          localStorage.setItem('preferences', JSON.stringify(filteredPreferences));
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occured");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      setLoading(false);
      console.error('An error occurred:', error);
    }
  };

  const handleCloseSnackbar = async () => {
    setOpenSnackbar(false);
  };

  return (
    <>
      {loading && (
        <div style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1000,
        }}>
          <CircularProgress />
        </div>
      )}

      {errorMessage && (
        <Grid item xs={12}>
          <Box bgcolor={'error.light'} display="inline-block">
            <Alert severity="error">{errorMessage}</Alert>
          </Box>
        </Grid>
      )}

      <Typography variant="h4" gutterBottom>
        {t("users.userPreference")}
      </Typography>
      <Grid container spacing={2}>


        <Grid item xs={4}>
          <FormControl fullWidth margin="dense" size='small'>
            <InputLabel id="language-select-label">{t("userPreference.defaultLanguage")}</InputLabel>
            <Select
              labelId="language-select-label"
              id="language-select"
              value={language}
              onChange={handleLanguageChange}
              label={t("userPreference.defaultLanguage")}
            >
              <MenuItem value="en">English</MenuItem>
              <MenuItem value="de">Deutsch</MenuItem>
              <MenuItem value="fr">Français</MenuItem>
              <MenuItem value="es">Español</MenuItem>
              <MenuItem value="pt">Português</MenuItem>
              <MenuItem value="zh-CN">中文</MenuItem>
              {/* <MenuItem value="en">English</MenuItem>
              <MenuItem value="de">Deutsch</MenuItem>
              <MenuItem value="fr">Français</MenuItem> */}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={4} style={{ paddingTop: '25px' }}>
          <Autocomplete
            id="landingPage"
            options={resourceList}
            getOptionLabel={(option) => option.description}
            fullWidth
            autoHighlight
            value={landingPage}
            onChange={(event, newValue) => {
              setLandingPage(newValue);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t("userPreference.landingPage")}
              />
            )}
          />
        </Grid>
        <Grid item xs={4}>
          <FormControl fullWidth margin="dense" size='small'>
            <InputLabel id="therapy-select-label">{t("userPreference.defaultTherapy")}</InputLabel>
            <Select
              labelId="therapy-select-label"
              id="therapy-select"
              value={selectResource}
              onChange={(e: any) => setSelectResource(e.target.value)}
              label={t("userPreference.defaultTherapy")}
            >
              {/* Add therapy options here */}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            {t("users.gridSetting")} :
          </Typography>
          <Typography variant="body1">
            {t("userPreference.gridPreferenceMessage")}
          </Typography>


        </Grid>
      </Grid>
      <DialogActions>
        <Link href={'/users'}>
          <Button 
            className='cancelButton'
            // variant="outlined" size="large"
            >{t("users.cancel")}</Button>
        </Link>
        <Button 
          className='saveButton'
          // variant="contained" color="primary" 
          onClick={onUpdate}>
          {t("users.update")}
        </Button>
      </DialogActions>
      <Snackbar open={openSnackbar} autoHideDuration={3000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={handleCloseSnackbar} severity="success" variant="filled">
          {'User Preference updated Successfully'}
        </Alert>
      </Snackbar>
    </>
  );
};

export default LanguageDropdown;
