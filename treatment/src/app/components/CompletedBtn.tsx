import React from 'react';
import { FormControlLabel, Switch, ToggleButtonGroup, Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';


const CompleteButton = ({ onClick, switchState, handleSwitchChange }: any) => {
    const { t } = useTranslation();
    return (

        <ToggleButtonGroup>
            <Tooltip title={t("workList.showcompletedtask")}>
                <FormControlLabel
                    control={<Switch checked={switchState} onChange={handleSwitchChange} />}
                    label={t("workList.showcompletedtask")}
                />
            </Tooltip>
        </ToggleButtonGroup>

    );
};

export default CompleteButton;
