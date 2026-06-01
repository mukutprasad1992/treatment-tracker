'use client';

import * as React from 'react';
import { styled, Theme, CSSObject } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import CssBaseline from '@mui/material/CssBaseline';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeftOutlined';
import GridViewRoundedIcon // from '@mui/icons-material/GridViewRounded';
  from '@mui/icons-material/GridViewOutlined';
import LocalShippingIcon from '@mui/icons-material/LocalShippingOutlined';
import Image from "next/image";
//import logo from "../../../public/B2-LogoT.png";
import logo from "../../../public/Blue-Squared-logo.png";

import Badge from "@mui/material/Badge";
import { logout } from '../services/authService';
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react';
import i18n from './i18n';
import PermIdentityIcon // from '@mui/icons-material/PermIdentity';
  from '@mui/icons-material/PermIdentityOutlined';
import LockIcon //from '@mui/icons-material/Lock';
  from '@mui/icons-material/LockOutlined';
import ExitToAppIcon //from '@mui/icons-material/ExitToApp';
  from '@mui/icons-material/ExitToAppOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import GroupsIcon // from '@mui/icons-material/Groups';
  from '@mui/icons-material/GroupsOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import ProtectedRoute from './ProtectedRoute';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import InfoIcon //from '@mui/icons-material/Info';
  from '@mui/icons-material/InfoOutlined';
import TaskIcon //from '@mui/icons-material/Task';
  from '@mui/icons-material/TaskOutlined';
import ListSubheader from '@mui/material/ListSubheader';
import Link from 'next/link';
import { Tooltip, ListItemButton, ListItemIcon, ListItemText, Divider, Menu, MenuItem, Snackbar, Alert, Button, Grid } from '@mui/material';
import MedicalServicesIcon //from '@mui/icons-material/MedicalServices';
  from '@mui/icons-material/MedicalServicesOutlined';
import TaskOutlinedIcon from '@mui/icons-material/TaskOutlined';
import VolunteerActivismIcon //from '@mui/icons-material/VolunteerActivism';
  from '@mui/icons-material/VolunteerActivismOutlined';
import ContentPasteSearchIcon // from '@mui/icons-material/ContentPasteSearch';
  from '@mui/icons-material/ContentPasteSearchOutlined';
import SummarizeIcon // from '@mui/icons-material/Summarize';
  from '@mui/icons-material/SummarizeOutlined';
import { io } from "socket.io-client";
import ModeSwitch from './ModeSwitch';
import { useTranslation } from 'next-i18next';
import {
  TherapyIcon,
  UserIcon,
  RoleIcon,
  OrganizationIcon,
  TreatmentIcon,
  DashboardIcon,
  AuditTrailIcon,
  MyTaskIcon,
  ReportIcon,
  ShipmentIcon
} from './Icons';


const roleFlag = true
const drawerWidth = 240;
const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
const socketURL = process.env.NEXT_PUBLIC_SOCKET_URL;

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})<AppBarProps>(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  }),
);

interface MiniDrawerProps {
  children: React.ReactNode;
}




const MiniDrawer: React.FC<MiniDrawerProps> = ({ children }: any) => {



  const pathname = usePathname().split("/")[1].toUpperCase();
  const currentPath = usePathname().split("/")[1];
  const isLoginPath = pathname === "LOGIN" || pathname === "CHANGEHISTORY";
  const [isClient, setIsClient] = useState(false);

  const router = useRouter();
  const { t } = useTranslation();
  const isActiveRoute = (path: any) => {
    return `/${currentPath}` === path;
  };
  const [open, setOpen] = React.useState(true);
  const [selected, setSelected] = useState("US");
  const [badgeCount, setBadgeCount] = useState(0);
  const handleCloseSnackbar = () => {
    setOpenNotification(false);
  };

  const [totalNotifications, setTotalNotifications] = useState(0);
  const [viewedNotifications, setViewedNotifications] = useState(0);
  const [totalNotificationsData, setTotalNotificationsData] = useState<any[]>(
    []
  );
  const [openNotification, setOpenNotification] = useState(false);

  const [resource, setResource] = useState([]);
  const [user, setUser] = useState<any>(null);
  const [markAll, setMarkAll] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const user: any = localStorage.getItem("user");
        const userPreference = localStorage.getItem("userPreferences");
        if (userPreference) {
          const parsedPreference = JSON.parse(userPreference);
          i18n.changeLanguage(parsedPreference.language);
        }
        if (user) {
          setUser(JSON.parse(user));
          fetchNotificationData();
        }
      } catch (error) {}
    }
  }, [router]);

  useEffect(() => {
    const handleUserLogin = () => {
      const accessRolesString = localStorage.getItem("access-roles");
      const userAccess = accessRolesString ? JSON.parse(accessRolesString) : [];
      if (userAccess) {
        setResource(userAccess.access);
      }
    };

    handleUserLogin();
  }, []);

  useEffect(() => {
    const user: any = localStorage.getItem("user");
    if (user) {
      const socket = io(`${socketURL}`);

      socket.on("notification", (notificationdata) => {
        const userData = localStorage.getItem("user");
        let user_id = "";
        if (userData) {
          user_id = JSON.parse(userData).userId;
        }
        if (notificationdata.userByWorkId.userId == user_id) {
          setTotalNotifications(totalNotifications + 1);
          setBadgeCount((prev) => {
            return prev + 1;
          });
          setOpenNotification(true);
          setTotalNotificationsData((prevNotifications: any) => {
            return [...prevNotifications, notificationdata.userByWorkId];
          });
        }
      });

      return () => {
        socket.disconnect();
      };
    }
  }, []);

  useEffect(() => {
    setIsClient(true); // This will run only on the client side
  }, []);

  const fetchNotificationData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return; // Exit the function if there's no token
      }

      const response = await fetch(`${baseUrl}notification`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        method: "GET",
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.user?.notifications.length > 0) {
          setMarkAll(true);
        }
        handleNotificationData(data?.user?.notifications);
      } else if (response.status === 401) {
        localStorage.removeItem("user");
        localStorage.removeItem("defaultPreferences");
        localStorage.removeItem("userPreferences");
        localStorage.removeItem("token");
        localStorage.removeItem("i18nextLng");
        localStorage.removeItem("access-roles");
        localStorage.removeItem("isDarkMode");
        localStorage.removeItem("selectedLanguage");
        router.push("/login"); // Redirect to login
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.error || "An error occurred");
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
    }
  };

  const handleNotificationData = (data: any) => {
    if (data && Array.isArray(data)) {
      const newNotifications = data;
      const newNotificationsCount = data.length;
      const additionalNotifications =
        newNotificationsCount - viewedNotifications;
      setTotalNotifications(
        totalNotifications +
          (additionalNotifications >= 0 ? additionalNotifications : 0)
      );
      setBadgeCount(totalNotifications + additionalNotifications);
      setTotalNotificationsData(newNotifications);
    }
  };

  const handleBadgeClick = () => {
    setViewedNotifications(0);
    setTotalNotifications(0);
    setBadgeCount(0);
  };

  const [languageMenuAnchor, setLanguageMenuAnchor] = useState(null);

  const handleLanguageCloseMenu = () => {
    setLanguageMenuAnchor(null);
  };

  const handleLanguageOpenMenu = (event: any) => {
    setLanguageMenuAnchor(event.currentTarget);
  };

  const handleLanguageChange = (event: any) => {
    setSelected(event.target.id);
    let languageCode;

    // Map country code to language code
    switch (event.target.id) {
      case "FR":
        languageCode = "fr";
        break;
      case "DE":
        languageCode = "de";
        break;
      case "US":
        languageCode = "en";
        break;
      case "PT":
        languageCode = "pt";
        break;
      case "ES":
        languageCode = "es";
        break;
      case "ZH-CN":
        languageCode = "zh-CN";
        break;
      default:
        languageCode = "en";
    }
    onLanguageUpdate(languageCode);
    i18n.changeLanguage(languageCode);
    setLanguageMenuAnchor(null);
  };

  const handleDrawerOpen = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const [anchorEl, setAnchorEl] = useState(null);
  const [showNotification, setShowNotification] = useState(null);

  const handleClick = (event: any) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotifBox = (event: any) => {
    setShowNotification(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };
  const closeNotifBox = () => {
    setShowNotification(null);
  };

  const handleChangePassword = () => {
    router.push("/changePassword");
    handleClose();
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
    handleClose();
  };

  const markAllAsRead = async () => {
    const body = {
      workId: null,
      userId: user?.userId,
      markAllAsRead: true,
    };
    try {
      const response = await fetch(`${baseUrl}notification/markasread`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          workId: null,
          userId: user?.userId,
          markAllAsRead: true,
        }),
      });
      if (response.ok) {
        setTotalNotificationsData([]);
        setShowNotification(null);
        setBadgeCount(0);
        setMarkAll(false);
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.error || "An error occured");
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to fetch");
    }
  };

  const onLanguageUpdate = async (language: any) => {
    const preference = {
      language: language,
      therapy: null,
    };
    console.log(preference);

    const filteredPreferences = Object.fromEntries(
      Object.entries(preference).filter(
        ([key, value]) => value !== null && value !== ""
      )
    );
    console.log(filteredPreferences);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
      } else {
        const response = await fetch(
          `${baseUrl}user/preferences/${user.userId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(filteredPreferences),
          }
        );
        if (response.ok) {
          const userPreferences = localStorage.getItem("userPreferences");
          if (userPreferences) {
            const parsedPreference = JSON.parse(userPreferences);
            parsedPreference.language = language;
            localStorage.setItem(
              "userPreferences",
              JSON.stringify(parsedPreference)
            );
          }
        } else if (response.status === 401) {
          router.push("/login");
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.error || "An error occured");
          console.error("An error occurred:", errorData);
        }
      }
    } catch (error: any) {
      console.error("An error occurred:", error);
    }
  };

  const routeExists = (routeToFind: any) => {
    const filter = resource?.filter((ele: any) => ele.action != "none");
    const result = filter?.some((route: any) => route.route === routeToFind);

    return result;
  };

  const handleSettingClick = () => {
    router.push("/userPreference");
  };

  const handleNotificationClick = (taskLink: string) => {
    const data = totalNotificationsData.filter(
      (val: any) => val.taskLink !== taskLink
    );
    setTotalNotificationsData(data);
    setBadgeCount(totalNotifications - data.length);
    setShowNotification(null);
    setBadgeCount(data.length);
    router.push(taskLink);
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      {!isLoginPath && (
        <AppBar
          position="fixed"
          open={open}
          sx={{
            width: open ? "calc(100vw - 16.2rem)" : "calc(100vw - 5.3rem)",
          }}
        >
          <Toolbar>
            {/* <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerOpen}
              edge="start"
              sx={{
                marginRight: 5,
                ...(open && { display: 'none' }),
              }}
            >
              <Image src={logo} alt="Treatment Tracker" width={19} height={19} />
            </IconButton> */}
            <Typography
              // component="h1"
              variant="h5"
              // className="title"
              color="inherit"
              noWrap
              sx={{ flexGrow: 1 }}
            >
              {pathname? pathname:"DASHBOARD"}
            </Typography>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div>
                <ModeSwitch />
              </div>

              <Tooltip
                title={
                  t("common.language") + ": " + t("common.currentLanguageName")
                }
                slotProps={{
                  popper: {
                    modifiers: [
                      {
                        name: "offset",
                        options: {
                          offset: [0, -10],
                        },
                      },
                    ],
                  },
                }}
              >
                <IconButton onClick={handleLanguageOpenMenu}>
                  <LanguageOutlinedIcon />
                </IconButton>
              </Tooltip>
              <Menu
                id="language-menu"
                anchorEl={languageMenuAnchor}
                open={Boolean(languageMenuAnchor)}
                onClose={handleLanguageCloseMenu}
              >
                <MenuItem id="EN" value="1" onClick={handleLanguageChange}>
                  English
                </MenuItem>
                <MenuItem id="DE" value="2" onClick={handleLanguageChange}>
                  Deutsch
                </MenuItem>
                <MenuItem id="FR" value="3" onClick={handleLanguageChange}>
                  Français
                </MenuItem>
                <MenuItem id="ES" value="4" onClick={handleLanguageChange}>
                  Español
                </MenuItem>
                <MenuItem id="PT" value="5" onClick={handleLanguageChange}>
                  Português
                </MenuItem>
                <MenuItem id="ZH-CN" value="6" onClick={handleLanguageChange}>
                  中文
                </MenuItem>
              </Menu>

              {/* <ReactFlagsSelect
                selected={selected}
                rfsKey="app-lang"
                className="menu-flags"
                fullWidth={false}
                showSelectedLabel={true}
                countries={["FR", "DE", "US"]}
                optionsSize={20}
                placeholder="Select Language"
                customLabels={{ "FR": "Français", "DE": "Deutsch", "US": "English" }}
                onSelect={handleLanguageChange}
              /> */}
            </div>
            <Tooltip
              title={t("common.notifications")}
              slotProps={{
                popper: {
                  modifiers: [
                    {
                      name: "offset",
                      options: {
                        offset: [0, -10],
                      },
                    },
                  ],
                },
              }}
            >
              <IconButton
                color="inherit"
                style={{
                  color: "gray",
                  borderRadius: "50%",
                  boxShadow: "rgba(0, 0, 0, 0.1) 0px 1px 3px 0px",
                }}
              >
                <Badge
                  badgeContent={badgeCount >= 0 ? badgeCount : 0}
                  color="warning"
                  onClick={handleBadgeClick}
                >
                  <NotificationsNoneOutlinedIcon onClick={handleNotifBox} />
                </Badge>
              </IconButton>
            </Tooltip>

            <Menu
              anchorEl={showNotification}
              open={Boolean(showNotification)}
              onClose={closeNotifBox}
              style={{ marginTop: "1rem" }}
            >
              {totalNotificationsData.length != 0 &&
              Array.isArray(totalNotificationsData) ? (
                totalNotificationsData.map((notification: any) =>
                  notification.taskLink ? (
                    // <Link style={{ textDecoration: 'none', color: 'black' }} key={notification.id} href={`${notification.taskLink}`}>
                    <MenuItem
                      onClick={() =>
                        handleNotificationClick(notification.taskLink)
                      }
                      key={notification.id}
                    >
                      <ListItemIcon>
                        {notification?.type === "task" ? (
                          <TaskIcon fontSize="small" />
                        ) : (
                          <InfoIcon fontSize="small" />
                        )}
                      </ListItemIcon>
                      {notification.userId}
                      <br />
                      {notification.name}
                    </MenuItem>
                  ) : (
                    // </Link>
                    <MenuItem key={notification.id}>
                      <ListItemIcon>
                        {notification?.type === "task" ? (
                          <TaskIcon fontSize="small" />
                        ) : (
                          <InfoIcon fontSize="small" />
                        )}
                      </ListItemIcon>
                      {notification.name
                        ? notification.name
                        : notification.message}{" "}
                      by {notification.userId}
                    </MenuItem>
                  )
                )
              ) : (
                <MenuItem>No notifications</MenuItem>
              )}
              {markAll && (
                <Button
                  onClick={markAllAsRead}
                  sx={{
                    ":hover": { backgroundColor: "#007fe9", color: "white" },
                    marginLeft: "20px",
                  }}
                  variant="text"
                >
                  {t("buttons.markAllAsRead")}
                </Button>
              )}
            </Menu>
            <Tooltip
              title={t("common.userPreference")}
              slotProps={{
                popper: {
                  modifiers: [
                    {
                      name: "offset",
                      options: {
                        offset: [0, -10],
                      },
                    },
                  ],
                },
              }}
            >
              <IconButton color="inherit" style={{ color: "gray" }}>
                <SettingsOutlinedIcon onClick={handleSettingClick} />
              </IconButton>
            </Tooltip>
            <Tooltip
              title={t("common.account") + `: ${user?.userId}`}
              slotProps={{
                popper: {
                  modifiers: [
                    {
                      name: "offset",
                      options: {
                        offset: [0, -10],
                      },
                    },
                  ],
                },
              }}
            >
              <IconButton color="inherit" style={{ color: "gray" }}>
                <PermIdentityIcon onClick={handleClick} />
              </IconButton>
            </Tooltip>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              style={{ marginTop: "1rem" }}
            >
              <MenuItem onClick={handleChangePassword}>
                <ListItemIcon>
                  <LockIcon fontSize="small" />
                </ListItemIcon>
                {t("common.changePassword")}
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <ExitToAppIcon fontSize="small" />
                </ListItemIcon>
                {t("common.logout")}
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>
      )}
      {!isLoginPath && (
        <Drawer
          variant="permanent"
          open={open}
          sx={{
            "& .MuiDrawer-paper": {
              background: "#003F6F",

              borderTopRightRadius: "20px",
              borderBottomRightRadius: "20px",
            },
          }}
        >
          <DrawerHeader
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 8px",
              marginLeft: !open ? "16px" : "11px",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <Image
                src={logo}
                alt="Treatment Tracker"
                width={21}
                height={23}
                style={{ cursor: "pointer" }}
                onClick={handleDrawerOpen}
              />
              {open ? (
                <span
                  style={{
                    fontSize: "1.2em",
                    fontWeight: "600",
                    color: "white",
                    marginLeft: "10px",
                  }}
                >
                  BlueSquared™
                </span>
              ) : (
                ""
              )}
            </div>

            <div
              style={{
                position: "absolute",
                right: open ? "16px" : "-8px", // Adjusted right margin when the drawer is closed
                top: "50%",
                transform: "translateY(-50%)",
                transition: "right 0.3s ease",
              }}
            >
              <IconButton
                onClick={handleDrawerOpen}
                style={{
                  borderRadius: "31px",
                  background: "#0290BC",
                  color: "white",
                  zIndex: 1111111, // Ensure it's on top visually
                  padding: "0px", // Adjust as needed
                }}
              >
                {open ? <ChevronLeftIcon /> : null}
              </IconButton>
            </div>
          </DrawerHeader>

          <Divider
            sx={{
              margin: "0 16px", // Adjust the space on the left and right
              backgroundColor: "#2e6085", // Change the color to light gray
            }}
          />
          <List>
            {routeExists("/") && (
              <Tooltip
                title={t("sidebar.dashboard")}
                arrow
                slotProps={{
                  popper: {
                    modifiers: [
                      {
                        name: "offset",
                        options: {
                          offset: [50, -16],
                        },
                      },
                    ],
                  },
                }}
              >
                <Link
                  href="/"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <ListItemButton
                    style={{
                      backgroundColor: isActiveRoute("/")
                        ? "#144E7B"
                        : "transparent",
                      borderRadius: "10px",
                    }}
                  >
                    <ListItemIcon>
                      {/* GridViewRoundedIcon */}
                      <DashboardIcon
                        style={{
                          marginLeft: "5px",
                          color: isActiveRoute("/") ? "#FDB414" : "#CCDFEE",
                        }}
                      />
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={
                          <span
                            style={{
                              color: isActiveRoute("/") ? "#FDB414" : "#E8E2E7",
                              fontWeight: 400,
                            }}
                          >
                            {t("sidebar.dashboard")}
                          </span>
                        }
                      />
                    )}
                  </ListItemButton>
                </Link>
              </Tooltip>
            )}

            {routeExists("/worklist") && (
              <Tooltip
                title={t("sidebar.myTask")}
                arrow
                slotProps={{
                  popper: {
                    modifiers: [
                      {
                        name: "offset",
                        options: {
                          offset: [50, -16],
                        },
                      },
                    ],
                  },
                }}
              >
                <Link
                  href="/worklist"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <ListItemButton
                    style={{
                      backgroundColor: isActiveRoute("/worklist")
                        ? "#144E7B"
                        : "transparent",
                      borderRadius: "10px",
                    }}
                  >
                    <ListItemIcon>
                      {/* TaskOutlinedIcon */}
                      <MyTaskIcon
                        style={{
                          marginLeft: "5px",
                          color: isActiveRoute("/worklist")
                            ? "#FDB414"
                            : "#CCDFEE",
                        }}
                      />
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={
                          <span
                            style={{
                              color: isActiveRoute("/worklist")
                                ? "#FDB414"
                                : "#E8E2E7",
                              fontWeight: 400,
                            }}
                          >
                            {t("sidebar.myTask")}
                          </span>
                        }
                      />
                    )}
                  </ListItemButton>
                </Link>
              </Tooltip>
            )}

            {routeExists("/treatment") && (
              <Tooltip
                title={t("sidebar.treatment")}
                arrow
                slotProps={{
                  popper: {
                    modifiers: [
                      {
                        name: "offset",
                        options: {
                          offset: [50, -16],
                        },
                      },
                    ],
                  },
                }}
              >
                <Link
                  href="/treatment"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <ListItemButton
                    style={{
                      backgroundColor: isActiveRoute("/treatment")
                        ? "#144E7B"
                        : "transparent",
                      borderRadius: "10px",
                    }}
                  >
                    <ListItemIcon>
                      {/* MedicalServicesIcon */}
                      <TreatmentIcon
                        style={{
                          marginLeft: "5px",
                          color: isActiveRoute("/treatment")
                            ? "#FDB414"
                            : "#CCDFEE",
                        }}
                      />
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={
                          <span
                            style={{
                              color: isActiveRoute("/treatment")
                                ? "#FDB414"
                                : "#E8E2E7",
                              fontWeight: 400,
                            }}
                          >
                            {t("sidebar.treatment")}
                          </span>
                        }
                      />
                    )}
                  </ListItemButton>
                </Link>
              </Tooltip>
            )}

            {routeExists("/coi-coc") && (
              <Tooltip
                title={t("sidebar.coi-coc")}
                arrow
                slotProps={{
                  popper: {
                    modifiers: [
                      {
                        name: "offset",
                        options: {
                          offset: [60, -16],
                        },
                      },
                    ],
                  },
                }}
              >
                <Link
                  href="/coi-coc"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <ListItemButton
                    style={{
                      backgroundColor: isActiveRoute("/coi-coc")
                        ? "#144E7B"
                        : "transparent",
                      borderRadius: "10px",
                    }}
                  >
                    <ListItemIcon>
                      {/* SummarizeIcon */}
                      <ReportIcon
                        style={{
                          marginLeft: "5px",
                          color: isActiveRoute("/coi-coc")
                            ? "#FDB414"
                            : "#CCDFEE",
                        }}
                      />
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={
                          <span
                            style={{
                              color: isActiveRoute("/coi-coc")
                                ? "#FDB414"
                                : "#E8E2E7",
                              fontWeight: 400,
                            }}
                          >
                            {t("sidebar.coi-coc")}
                          </span>
                        }
                      />
                    )}
                  </ListItemButton>
                </Link>
              </Tooltip>
            )}

            {routeExists("/shipments") && (
              <Tooltip
                title={t("sidebar.shipments")}
                arrow
                slotProps={{
                  popper: {
                    modifiers: [
                      {
                        name: "offset",
                        options: {
                          offset: [50, -16],
                        },
                      },
                    ],
                  },
                }}
              >
                <Link
                  href="/shipments"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <ListItemButton
                    style={{
                      backgroundColor: isActiveRoute("/shipments")
                        ? "#144E7B"
                        : "transparent",
                      borderRadius: "10px",
                    }}
                  >
                    <ListItemIcon>
                      {/* LocalShippingIcon */}
                      <ShipmentIcon
                        style={{
                          marginLeft: "5px",
                          color: isActiveRoute("/shipments")
                            ? "#FDB414"
                            : "#CCDFEE",
                        }}
                      />
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={
                          <span
                            style={{
                              color: isActiveRoute("/shipments")
                                ? "#FDB414"
                                : "#E8E2E7",
                              fontWeight: 400,
                            }}
                          >
                            {t("sidebar.shipments")}
                          </span>
                        }
                      />
                    )}
                  </ListItemButton>
                </Link>
              </Tooltip>
            )}

            {(routeExists("/drugProducts") || routeExists("/products")) && (
              <Tooltip title={t("sidebar.drugProducts")} arrow>
                <Link
                  href="/drugProducts"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  <ListItemButton
                    style={{
                      backgroundColor: isActiveRoute("/drugProducts")
                        ? "#144E7B"
                        : "transparent",
                      borderRadius: "10px",
                    }}
                  >
                    <ListItemIcon>
                      <SummarizeIcon
                        style={{
                          marginLeft: "5px",
                          color: isActiveRoute("/drugProducts")
                            ? "#FDB414"
                            : "#CCDFEE",
                        }}
                      />
                    </ListItemIcon>
                    {open && (
                      <ListItemText
                        primary={
                          <span
                            style={{
                              color: isActiveRoute("/drugProducts")
                                ? "#FDB414"
                                : "#E8E2E7",
                              fontWeight: 400,
                            }}
                          >
                            {t("sidebar.drugProducts")}
                          </span>
                        }
                      />
                    )}
                  </ListItemButton>
                </Link>
              </Tooltip>
            )}

            {routeExists("/therapy") && (
              <>
                {/* <Divider style={{ flex: 1, backgroundColor: 'transparent', height: '8px', marginLeft: '9px' }} /> */}
                <Box
                  display="flex"
                  alignItems="center"
                  width="100%"
                  sx={{ marginTop: "20px" }}
                >
                  {open && (
                    <ListItemText
                      style={{
                        padding: "10px 10px",
                        backgroundColor: "transparent",
                        color: "#E8E2E7",
                        fontWeight: 400,
                        textAlign: "center",
                      }}
                    >
                      <span style={{ fontWeight: 400 }}>
                        {t("sidebar.therapyAdministration")}
                      </span>
                    </ListItemText>
                  )}
                  {/* <Divider style={{ flex: 1, backgroundColor: '#C6C7DF', height: '5px', marginRight: '9px' }} /> */}
                </Box>

                <Tooltip
                  title={t("sidebar.therapies")}
                  arrow
                  slotProps={{
                    popper: {
                      modifiers: [
                        {
                          name: "offset",
                          options: {
                            offset: [50, -16],
                          },
                        },
                      ],
                    },
                  }}
                >
                  <Link
                    href="/therapy"
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <ListItemButton
                      style={{
                        backgroundColor: isActiveRoute("/therapy")
                          ? "#144E7B"
                          : "transparent",
                        borderRadius: "10px",
                      }}
                    >
                      <ListItemIcon>
                        {/* <VolunteerActivismIcon /> */}
                        <TherapyIcon
                          style={{
                            marginLeft: "5px",
                            color: isActiveRoute("/therapy")
                              ? "#FDB414"
                              : "#CCDFEE",
                          }}
                        />
                      </ListItemIcon>
                      {open && (
                        <ListItemText
                          primary={
                            <span
                              style={{
                                color: isActiveRoute("/therapy")
                                  ? "#FDB414"
                                  : "#E8E2E7",
                                fontWeight: 400,
                              }}
                            >
                              {t("sidebar.therapies")}
                            </span>
                          }
                        />
                      )}
                    </ListItemButton>
                  </Link>
                </Tooltip>
              </>
            )}

            {(routeExists("/organization") ||
              routeExists("/users") ||
              routeExists("/roles")) && (
              <>
                {/* <Divider style={{ flex: 1, backgroundColor: 'transparent', height: '5px', marginLeft: '9px' }} /> */}

                <Box
                  display="flex"
                  alignItems="center"
                  width="100%"
                  sx={{ marginTop: "20px" }}
                >
                  {open && (
                    <ListItemText
                      style={{
                        padding: "10px 10px",
                        backgroundColor: "transparent",
                        color: "#E8E2E7",
                        fontWeight: 400,
                        textAlign: "center",
                      }}
                    >
                      <span style={{ fontWeight: 400 }}>
                        {t("sidebar.systemAdministration")}
                      </span>
                    </ListItemText>
                  )}
                  {/* <Divider style={{ flex: 1, backgroundColor: '#C6C7DF', height: '5px', marginRight: '9px' }} /> */}
                </Box>

                {routeExists("/organization") && (
                  <Tooltip
                    title={t("sidebar.organization")}
                    arrow
                    slotProps={{
                      popper: {
                        modifiers: [
                          {
                            name: "offset",
                            options: {
                              offset: [60, -16],
                            },
                          },
                        ],
                      },
                    }}
                  >
                    <Link
                      href="/organization"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <ListItemButton
                        style={{
                          backgroundColor: isActiveRoute("/organization")
                            ? "#144E7B"
                            : "transparent",
                          borderRadius: "10px",
                        }}
                      >
                        <ListItemIcon>
                          {/* GroupsIcon */}
                          <OrganizationIcon
                            style={{
                              marginLeft: "5px",
                              color: isActiveRoute("/organization")
                                ? "#FDB414"
                                : "#CCDFEE",
                            }}
                          />
                        </ListItemIcon>
                        {open && (
                          <ListItemText
                            primary={
                              <span
                                style={{
                                  color: isActiveRoute("/organization")
                                    ? "#FDB414"
                                    : "#E8E2E7",
                                  fontWeight: 400,
                                }}
                              >
                                {t("sidebar.organization")}
                              </span>
                            }
                          />
                        )}
                      </ListItemButton>
                    </Link>
                  </Tooltip>
                )}

                {routeExists("/users") && (
                  <Tooltip
                    title={t("sidebar.users")}
                    arrow
                    slotProps={{
                      popper: {
                        modifiers: [
                          {
                            name: "offset",
                            options: {
                              offset: [40, -16],
                            },
                          },
                        ],
                      },
                    }}
                  >
                    <Link
                      href="/users"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <ListItemButton
                        style={{
                          backgroundColor: isActiveRoute("/users")
                            ? "#144E7B"
                            : "transparent",
                          borderRadius: "10px",
                        }}
                      >
                        <ListItemIcon>
                          {/* PermIdentityIcon */}
                          <UserIcon
                            style={{
                              marginLeft: "5px",
                              color: isActiveRoute("/users")
                                ? "#FDB414"
                                : "#CCDFEE",
                            }}
                          />
                        </ListItemIcon>

                        {open && (
                          <ListItemText
                            primary={
                              <span
                                style={{
                                  color: isActiveRoute("/users")
                                    ? "#FDB414"
                                    : "#E8E2E7",
                                  fontWeight: 400,
                                }}
                              >
                                {t("sidebar.users")}
                              </span>
                            }
                          />
                        )}
                      </ListItemButton>
                    </Link>
                  </Tooltip>
                )}

                {routeExists("/roles") && (
                  <Tooltip
                    title={t("sidebar.roles")}
                    arrow
                    slotProps={{
                      popper: {
                        modifiers: [
                          {
                            name: "offset",
                            options: {
                              offset: [40, -16],
                            },
                          },
                        ],
                      },
                    }}
                  >
                    <Link
                      href="/roles"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <ListItemButton
                        style={{
                          backgroundColor: isActiveRoute("/roles")
                            ? "#144E7B"
                            : "transparent",
                          borderRadius: "10px",
                        }}
                      >
                        <ListItemIcon>
                          {/* GroupOutlinedIcon */}
                          <RoleIcon
                            style={{
                              marginLeft: "5px",
                              color: isActiveRoute("/roles")
                                ? "#FDB414"
                                : "#CCDFEE",
                            }}
                          />
                        </ListItemIcon>

                        {open && (
                          <ListItemText
                            primary={
                              <span
                                style={{
                                  color: isActiveRoute("/roles")
                                    ? "#FDB414"
                                    : "#E8E2E7",
                                  fontWeight: 400,
                                }}
                              >
                                {t("sidebar.roles")}
                              </span>
                            }
                          />
                        )}
                      </ListItemButton>
                    </Link>
                  </Tooltip>
                )}

                {routeExists("/auditTrail") && (
                  <Tooltip
                    title={t("sidebar.auditTrail")}
                    arrow
                    slotProps={{
                      popper: {
                        modifiers: [
                          {
                            name: "offset",
                            options: {
                              offset: [50, -16],
                            },
                          },
                        ],
                      },
                    }}
                  >
                    <Link
                      href="/auditTrail"
                      style={{ textDecoration: "none", color: "inherit" }}
                    >
                      <ListItemButton
                        style={{
                          backgroundColor: isActiveRoute("/auditTrail")
                            ? "#144E7B"
                            : "transparent",
                          borderRadius: "10px",
                        }}
                      >
                        <ListItemIcon>
                          {/* ContentPasteSearchIcon */}
                          <AuditTrailIcon
                            style={{
                              marginLeft: "5px",
                              color: isActiveRoute("/auditTrail")
                                ? "#FDB414"
                                : "#CCDFEE",
                            }}
                          />
                        </ListItemIcon>
                        {open && (
                          <ListItemText
                            primary={
                              <span
                                style={{
                                  color: isActiveRoute("/auditTrail")
                                    ? "#FDB414"
                                    : "#E8E2E7",
                                  fontWeight: 400,
                                }}
                              >
                                {t("sidebar.auditTrail")}
                              </span>
                            }
                          />
                        )}
                      </ListItemButton>
                    </Link>
                  </Tooltip>
                )}
              </>
            )}
          </List>
        </Drawer>
      )}
      <Box component="main" sx={{ flexGrow: 1, p: 3, width: "80vw" }}>
        <Snackbar
          open={openNotification}
          autoHideDuration={10000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "top", horizontal: "left" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity="success"
            variant="filled"
          >
            {"You have new Notifications..!"}
          </Alert>
        </Snackbar>
        <DrawerHeader />
        <ProtectedRoute>
          <div>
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
            {children}
          </div>
        </ProtectedRoute>
      </Box>
    </Box>
  );
};

export default MiniDrawer;