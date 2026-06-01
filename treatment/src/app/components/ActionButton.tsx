import React from 'react';
import { Button, styled, Theme } from '@mui/material';
import { SvgIconComponent } from '@mui/icons-material';
import { SxProps } from '@mui/system';

// Interface for component props
interface ActionButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  sx?: SxProps<Theme>;
  size?: 'small' | 'medium' | 'large';
  icon?: SvgIconComponent;
  text?: string;
  iconColor?: string;
  iconBackgroundColor?: string;
  iconHoverBackgroundColor?: string;
  disableElevation?: boolean;
}

// Type-safe styled components
const StyledButton = styled(Button, {
  shouldForwardProp: (prop) => 
    !['disableElevation', 'size', 'iconBackgroundColor', 'iconHoverBackgroundColor'].includes(String(prop))
})<{
  disableElevation?: boolean;
  size?: 'small' | 'medium' | 'large';
  iconBackgroundColor?: string;
  iconHoverBackgroundColor?: string;
}>(({ theme, size = 'medium', iconBackgroundColor, iconHoverBackgroundColor }) => ({
  padding: 0,
  backgroundColor: '#fff',
  border: `2px solid #3EB65E`,
  borderRadius: theme.shape.borderRadius,
  textTransform: 'none',
  minWidth: 'auto',
  height: size === 'small' ? 24 : size === 'large' ? 44 : 36,
  '&:hover': {
    backgroundColor: '#fff',
    borderColor: theme.palette.grey[400],
    '& .icon-container': {
      backgroundColor: iconHoverBackgroundColor || theme.palette.primary.dark,
    },
  },
  '&.Mui-disabled': {
    backgroundColor: theme.palette.grey[100],
    '& .icon-container': {
      backgroundColor: theme.palette.grey[400],
    },
  },
}));

const IconContainer = styled('div')<{ backgroundColor?: string }>(
  ({ theme, backgroundColor }) => ({
    backgroundColor: backgroundColor || theme.palette.primary.main,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '25%',
    height: '100%',
    transition: theme.transitions.create('background-color', {
      duration: theme.transitions.duration.short,
    }),
    '& .MuiSvgIcon-root': {
      color: '#fff',
    },
  })
);

const TextContainer = styled('span')<{ size?: 'small' | 'medium' | 'large' }>(
  ({ theme, size = 'medium' }) => ({
    padding: theme.spacing(
      0,
      size === 'small' ? 1.5 : size === 'large' ? 3 : 2
    ),
    fontWeight: 500,
    color: theme.palette.text.primary,
    fontSize: size === 'small' ? 15 : size === 'large' ? 20 : 16,
    alignItems: 'center',
  })
);

const ButtonWrapper = styled('div')({
  display: 'flex',
  height: '100%',
  width: '100%',
});

const ActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  disabled = false,
  className,
  sx,
  size = 'medium',
  icon: Icon,
  text = 'Approve',
  iconColor = '#fff',
  iconBackgroundColor,
  iconHoverBackgroundColor,
  disableElevation = true,
}) => {
  const getIconSize = (): 'small' | 'medium' => {
    switch (size) {
      case 'small':
        return 'small';
      case 'large':
        return 'medium';
      default:
        return 'small';
    }
  };

  return (
    <StyledButton
      onClick={onClick}
      disabled={disabled}
      className={className}
      sx={sx}
      size={size}
      variant="contained"
      disableElevation={disableElevation}
      disableRipple
      iconBackgroundColor={iconBackgroundColor}
      iconHoverBackgroundColor={iconHoverBackgroundColor}
    >
      <ButtonWrapper>
        <IconContainer 
          className="icon-container"
          backgroundColor={iconBackgroundColor}
        >
          {Icon && <Icon 
            fontSize={getIconSize()} 
            sx={{ color: iconColor }}
          />}
        </IconContainer>
        <TextContainer size={size}>{text}</TextContainer>
      </ButtonWrapper>
    </StyledButton>
  );
};

export default ActionButton;