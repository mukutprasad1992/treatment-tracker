import { deDE, frFR, enUS } from '@mui/x-data-grid/locales';
import { useTranslation } from 'react-i18next';

export const useDataGridLocale = () => {
    const { t } = useTranslation();
    const language = t("common.gridLanguage");

    const baseLocaleText = language === "German"
        ? deDE.components.MuiDataGrid.defaultProps.localeText
        : language === "French"
            ? frFR.components.MuiDataGrid.defaultProps.localeText
            : enUS.components.MuiDataGrid.defaultProps.localeText;

    return {
        ...baseLocaleText,
        toolbarDensity: t("common.toolbarDensity"),
        toolbarDensityLabel: t("common.toolbarDensity"),
        toolbarFilters: t("common.filters"),
        toolbarColumns: t("common.columns"),
        toolbarExport: t("common.export"),
         
        
    };
};
