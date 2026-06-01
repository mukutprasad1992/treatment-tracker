// components/Button.js
import { Button, Tooltip } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import React from 'react';
import { useTranslation } from 'react-i18next';

const PreferenceButton = ({ onClick }: any) => {
    const { t } = useTranslation();
    return (
        <Tooltip title={t("userPreference.saveGrid")}>
        <Button
            //variant="outlined"
            size="small"
            onClick={onClick}
            startIcon={<SaveIcon />}
        >
            {t("userPreference.grid")}
        </Button>
        </Tooltip>
    );
};

export default PreferenceButton;
