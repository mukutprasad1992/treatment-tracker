
import {
    GridToolbarColumnsButton,
    GridToolbarContainer,
    GridToolbarDensitySelector,
    GridToolbarExport,
    GridToolbarFilterButton,
  } from "@mui/x-data-grid";
import PreferenceButton from "./PreferenceButton";

export const customToolbarStyles = {
    "&.MuiDataGrid-toolbarContainer": {
      marginTop:"4px",
      backgroundColor: 'white',
      paddingBottom: '3px',
      borderRadius: '5px',
      '& button': {
        marginLeft: '8px',
        color: 'black',
      },
    }
};

export function CustomToolbarBase({handleClick=()=>{}, hasPreference=false}: any) {  
    return (
      <GridToolbarContainer sx={customToolbarStyles}>
        <GridToolbarColumnsButton /> 
        <GridToolbarFilterButton  />
        <GridToolbarDensitySelector  />
        <GridToolbarExport />

        {hasPreference && <PreferenceButton onClick={handleClick} />}
      </GridToolbarContainer>
    );
  }

// export default CustomToolbarBase, customToolbarStyles;