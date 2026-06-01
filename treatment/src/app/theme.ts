import { createTheme } from '@mui/material/styles';
import { Poppins, Roboto } from 'next/font/google';
import type { } from '@mui/x-data-grid/themeAugmentation';

const poppins = Poppins({
    weight: ['300', '400', '500', '700'],
    subsets: ['latin'],
    display: 'swap',
});

const roboto = Roboto({
    weight: ['300', '400', '500', '700'],
    subsets: ['latin'],
    display: 'swap',
});

const commonTypography = {
    // fontFamily: roboto.style.fontFamily,
       fontFamily: poppins.style.fontFamily
};

export const lightTheme = createTheme({
    typography: commonTypography,
    palette: {
        mode: 'light',
        primary: {
            main: '#12A0CC;'
        },


    },
    components: {
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    '&:has(.MuiAutocomplete-input[readonly])': {
                        backgroundColor: '#f0f0f0',
                        color: '#666',
                        cursor: 'none',
                    },
                },
            },
        },
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: '#F5F5F5',
                },

            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#fff',
                    color: '#000',
                    boxShadow: 'none',
                    borderBottom: '1px solid #ccc',
                },
            },
        },
        MuiTextField: {
            defaultProps: {
                size: 'small',
            },
            styleOverrides: {
                root: {
                    '&.readonly': {
                        backgroundColor: '#f0f0f0',
                        color: '#666',
                        cursor: 'not-allowed'
                    },

                },
            },
        },
        MuiGrid: {
            styleOverrides: {
                root: {
                    paddingLeft: '0px',
                    paddingRight: '0px',



                },
                item: {
                    backgroundColor: 'white',
                },
                container: {


                    '&.actionContainer': {
                        marginTop: '-23px',
                        paddingLeft: '13px',
                        paddingRight: '13px',
                        backgroundColor: 'white',
                    },
                    '&.pageContainer': {
                        paddingLeft: '13px',
                        paddingRight: '13px',
                    }
                }
            },
        },
        MuiTypography: {
            styleOverrides: {
                // h4: {
                //     '&.title': {
                //         marginTop: '11px'
                //     },
                // }
            }
        }

    },


});

export const darkTheme = createTheme({
    typography: commonTypography,
    palette: {
        mode: 'dark',
        primary: {
            main: '#EE7722'
        },
        secondary: {
            main: '#EE7722'

        }
    },

    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: '#141B2D',
                },

            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    '&:has(.MuiAutocomplete-input[readonly])': {
                        backgroundColor: '#333333',
                        color: '#666',
                        cursor: 'none',
                    },
                },
            },
        },
        MuiSvgIcon: {
            styleOverrides: {
                root: {
                    color: 'white'
                }
            }
        },
        MuiToolbar: {
            styleOverrides: {
                root: {
                    background: '#141B2D',

                }
            }
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#333',
                    color: '#fff',
                    boxShadow: 'none',
                    borderBottom: '1px solid #555',
                },
            },
        },
        MuiTextField: {
            defaultProps: {
                size: 'small',
            },
            styleOverrides: {
                root: {
                    '&.readonly': {
                        backgroundColor: '#333',
                        color: '#ccc',
                        cursor: 'not-allowed'
                    },
                },
            },


        },
        MuiGrid: {
            styleOverrides: {
                root: {
                    color: '#A3A3A3',

                    paddingLeft: '0px',
                    paddingRight: '0px',

                },
                item: {
                    backgroundColor: '#1F2A40',
                },

                container: {


                    '&.actionContainer': {
                        marginTop: '-23px',
                        paddingLeft: '13px',
                        paddingRight: '13px',
                        backgroundColor: '#1F2A40',

                    },
                    '&.pageContainer': {

                        paddingLeft: '13px',
                        paddingRight: '13px',
                    }
                }
            },
        },
        MuiDataGrid: {
            styleOverrides: {
                main: {
                    background: '#1F2A40',
                    color: 'white'
                },
                footerContainer: {
                    background: '#0B4147',
                    color: 'white'
                },
                root: {
                    color: 'black',

                },
                toolbarContainer: {
                    background: '#1F2A40',
                    color: 'white'
                },

            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    color: 'white'
                },
                outlinedSecondary: {
                    color: 'red',
                    backgroundColor: 'black'
                },
                containedPrimary: {
                    color: 'white',
                    backgroundColor: '#EE7722'
                }

            }
        },
        MuiTypography: {
            styleOverrides: {
                root: {
                    color: 'white'
                },
                body2: {
                    color: 'white'
                },
                h4: {
                    color: '#A3A3A3'
                }

            }
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    background: '#141B2D'
                },

            }
        },
        MuiTablePagination: {
            styleOverrides: {
                toolbar: {
                    background: '#0B4147'
                }
            }
        },
        MuiDialogTitle: {
            styleOverrides: {
                root: {
                    background: '#0A0D16'
                }
            }
        },
        MuiDialogActions: {
            styleOverrides: {
                root: {
                    background: '#0A0D16'
                }
            }
        },
        MuiDialogContent: {
            styleOverrides: {
                root: {
                    background: '#0A0D16'
                }
            }
        }


    },

});
