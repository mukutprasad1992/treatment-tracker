import * as React from 'react';
import { IconButton } from '@mui/material';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';

import { useTheme } from '../ThemeContext';

export default function ModeSwitch() {
    const { isDarkMode, toggleTheme } = useTheme();

    return (
        <IconButton onClick={toggleTheme} color="inherit">
            {!isDarkMode ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
        </IconButton>
    );
}
