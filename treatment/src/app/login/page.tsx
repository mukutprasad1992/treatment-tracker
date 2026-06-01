"use client";
import * as React from 'react';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme } from '@mui/material/styles';
import { useRouter, } from 'next/navigation'
import Image from "next/image";
import logo from "../../../public/B2-LogoT.png";
import { useEffect, useState } from 'react';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Divider from '@mui/material/Divider';
import { Alert, CircularProgress } from '@mui/material';
import { useTranslation } from "react-i18next";
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

function Copyright(props: any) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
      {'Copyright ©'}
      <Link color="inherit" href="#">
        Treatment Tracker
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}

const defaultTheme = createTheme();

export default function SignIn() {

  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [apiResponse, setApiResponse] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState("");
  const [doRemember, setDoRemember] = useState(false);
  const [user, setUser] = useState("");
  const { t } = useTranslation();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    user_email: '',
    password: '',
  });

  useEffect(() => {
    const lastLoggedInUser = localStorage.getItem('lastLoggedInUser')
    if (lastLoggedInUser) {
      setUser(lastLoggedInUser);
      setDoRemember(true);
    }
  }, []);

  // useEffect(() => {
  //   const getDefaultPreferences = async () => {
  //     try {
  //       const token = localStorage.getItem("token");
  //       if (!token) {
  //         router.push("/login");
  //       } else {
  //         const response = await fetch(`${baseUrl}preferences`, {
  //           headers: {
  //             Authorization: `Bearer ${token}`,
  //           },
  //           method: "GET",
  //         });

  //         if (response.ok) {
  //           const data = await response.json();

  //           localStorage.setItem("defaultPreferences", JSON.stringify(data));


  //         } else if (response.status === 401) {
  //           localStorage.removeItem('user');
  //           localStorage.removeItem('defaultPreferences');
  //           localStorage.removeItem('userPreferences');
  //           localStorage.removeItem('token');
  //           localStorage.removeItem('i18nextLng');
  //           localStorage.removeItem('access-roles');
  //           localStorage.removeItem('isDarkMode');
  //           localStorage.removeItem('selectedLanguage');
  //           router.push("/login");
  //         } else {
  //           const errorData = await response.json();
  //           setErrorMessage(errorData.error || "An error occured");
  //           console.error("An error occurred:", errorData);
  //         }
  //       }
  //     } catch (error: any) {
  //       setErrorMessage("Failed to fetch");
  //       console.error("An error occurred:", error);
  //     }
  //   };
  //   getDefaultPreferences();
  // }, [isLoggedIn, router]);

  // useEffect(() => {
  //   const getUserPreferences = async () => {
  //     try {
  //       const token = localStorage.getItem("token");
  //       if (!token) {
  //         router.push("/login");
  //       } else {
  //         const response = await fetch(`${baseUrl}preferences/${userId}`, {
  //           headers: {
  //             Authorization: `Bearer ${token}`,
  //           },
  //           method: "GET",
  //         });

  //         if (response.ok) {
  //           const data = await response.json();
  //           localStorage.setItem("userPreferences", JSON.stringify(data.user));


  //         } else if (response.status === 401) {
  //           localStorage.removeItem('user');
  //           localStorage.removeItem('defaultPreferences');
  //           localStorage.removeItem('userPreferences');
  //           localStorage.removeItem('token');
  //           localStorage.removeItem('i18nextLng');
  //           localStorage.removeItem('access-roles');
  //           localStorage.removeItem('isDarkMode');
  //           localStorage.removeItem('selectedLanguage');
  //           router.push("/login");
  //         } else {
  //           const errorData = await response.json();
  //           setErrorMessage(errorData.error || "An error occured");
  //           console.error("An error occurred:", errorData);
  //         }
  //       }
  //     } catch (error: any) {
  //       setErrorMessage("Failed to fetch");
  //       console.error("An error occurred:", error);
  //     }
  //   };

  //   getUserPreferences();
  // }, [isLoggedIn, router, userId]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateFields()) {
      return;
    }
    const loginData = {
      user,
      password,
      isEmail: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(user),
      isUser: /^[a-zA-Z0-9_-]{3,16}$/.test(user)
    };

    try {
      setLoading(true);
      setErrorMessage('');
      setApiResponse('');
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

      const res = await fetch(`${baseUrl}auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      if (res.ok) {
        setLoading(false);
        const result = await res.json();
        const { token, user, preferences } = result.data;
        setUserId(user.userId);
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("userPreferences", JSON.stringify(preferences));
        document.cookie = `isSuperUser=${encodeURIComponent(JSON.stringify(user.superuser))}; path=/`;
        const decodedToken = JSON.parse(atob(token.split('.')[1]));
        const exp = decodedToken.exp * 1000;
        document.cookie = `isLoggedIn=true; expires=${new Date(exp).toUTCString()}; path=/`;
        setIsLoggedIn(true);
        setLastRememberedUser();

        const accessRoles = JSON.parse(localStorage.getItem("access-roles") ?? "[]");
        if (accessRoles.length > 0) {
          window.location.href = `${preferences.landingPage}`;

        } else {
          const response = await fetch(`${baseUrl}auth/user-access/${user.userId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            method: "GET",
          });

          if (response.ok) {
            const data = await response.json();
            const access = data.access;
            const filter = access.filter((ele: any) => ele.type == 'page')
            localStorage.setItem("access-roles", JSON.stringify(data));
            document.cookie = `access-roles=${encodeURIComponent(JSON.stringify(filter))}; path=/`;
            window.location.href = `${preferences.landingPage}`;
          }
          else if (response.status === 401) {
            router.push("/login");
          } else {
            const errorData = await response.json();
            setErrorMessage(errorData.error || "An error occured");
            console.error("An error occurred:", errorData);
          }
        }
      } else {
        const errorResult = await res.json();
//        setErrorMessage('System may be offline. Please contact Service provider.');
        setApiResponse(errorResult.message);
        setLoading(false);
      }
    } catch (error) {
      setErrorMessage('System may be offline. Please contact Service provider.');
      console.error("Server error", error);
      setLoading(false);
    }
  };

  const setLastRememberedUser = () => {
    if (doRemember) {
      window.localStorage.setItem('lastLoggedInUser', user);
    } else {
      window.localStorage.removeItem('lastLoggedInUser');
    }
  };

  const validateFields = () => {
    const newErrors: any = {};
    let isValid: boolean = true;
    const isEmailValid: boolean = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(user);
    const isUserIdValid: boolean = /^[a-zA-Z0-9_-]{3,16}$/.test(user);
    if (!user) {
      newErrors.user_email = '*Email Address or userId is required';
      isValid = false;
    } else if (!isEmailValid && !isUserIdValid) {
      newErrors.user_email = '*Invalid Email Address or User ID';
      isValid = false;
    }

    if (!password.trim()) {
      newErrors.password = '*Password is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const handleRememberMe = (event: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = event.target.checked;
    setDoRemember(isChecked);
  }

  return (

    <Container component="main" maxWidth="xs">
      {errorMessage && (
        <Grid item xs={12}>
          <Box bgcolor={"error.light"}>
            <Alert severity="error">{errorMessage}</Alert>
          </Box>
        </Grid>
      )}

      {loading && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 1000,
          }}
        >
          <CircularProgress />
        </div>
      )}
      <CssBaseline />
      <Box
        sx={{
          backgroundColor: 'white',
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
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
          <div
            style={{
              backgroundColor: '#f5f5f5',
              width: '50px', // Adjusted to a fixed size for the logo container
              height: '50px', // Adjusted to a fixed size for the logo container
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%'
            }}
          >
            <Image src={logo} alt="Treatment Tracker Logo" width={50} height={50} />
          </div>
          <Typography sx={{ marginLeft: 1, fontSize: '1.5rem', fontWeight: '400' }}>Treatment Tracker</Typography>
        </Box>

        {apiResponse && (
          <div className="alert" role="alert" style={{ color: 'red', marginBottom: '10px', textAlign: 'center' }}>
            {apiResponse}
          </div>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: '100%' }}>
          <TextField
            margin="normal"
            size='medium'
            id="user"
            label="Email Address or UserId"
            fullWidth
            value={user}
            required
            error={Boolean(errors.user_email)}
            helperText={errors.user_email}
            onChange={(e) => {
              const newUser = e.target.value;
              setUser(newUser);
              if (errors.user_email) {
                if (newUser.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    user_email: '',
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!user.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  user_email: 'userId or Email Address is required',
                }));
              } else {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  user_email: '',
                }));
              }
            }}
            sx={{
              marginBottom: '10px', // Added margin bottom for spacing
              borderRadius: '8px',
            }}
          />

          <TextField
            margin="normal"
            id="password"
            size='medium'
            label="Password"
            fullWidth
            type={showPassword ? 'text' : 'password'}
            value={password}
            required
            onChange={(e) => {
              const newPassword = e.target.value;
              setPassword(newPassword);
              if (errors.password) {
                if (newPassword.trim()) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    password: '',
                  }));
                }
              }
            }}
            onBlur={() => {
              if (!password.trim()) {
                setErrors((prevErrors) => ({
                  ...prevErrors,
                  password: 'Password is required',
                }));
              }
            }}
            error={Boolean(errors.password)}
            helperText={errors.password}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                  >
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{
              marginBottom: '10px',
              borderRadius: '8px',
            }}
          />

          <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: '10px' }}>
            <Grid item xs>
              <FormControlLabel
                control={
                  <Checkbox checked={doRemember} onChange={handleRememberMe} color="primary" />
                }
                label="Remember me"
                sx={{
                  fontSize: '1rem',
                }}
              />
            </Grid>
            <Grid item>
              <Link onClick={() => window.location.href = '/login/forgotPassword'} variant="body2" sx={{ fontSize: '1rem', fontWeight: '500', color: '#3131f6', cursor: 'pointer', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            </Grid>
          </Grid>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            sx={{
              height: '50px',
              borderRadius: '8px',
            }}
          >
            {t("buttons.signin")}
          </Button>
        </Box>

        <Divider sx={{ my: '20px' }} />

        <Typography variant="body2" align="center" sx={{ color: 'black', fontSize: '0.875rem', fontWeight: '400' }}>
          © {new Date().getFullYear()} Treatment Tracker. All rights reserved.
        </Typography>
      </Box>
    </Container>

  );
}