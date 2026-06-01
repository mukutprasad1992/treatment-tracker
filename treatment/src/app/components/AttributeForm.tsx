"use client";
import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import {
  TextField,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  Autocomplete,
  CircularProgress,
  FormHelperText,
} from "@mui/material";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DATE_FORMAT, DATETIME_FORMAT } from "../utils/utils";

const AttributeForm = forwardRef(function AttributeForm({
  fields,
  onFormDataChange,
  entityId,
  entityAttributeList,
  labels,
  fieldWillBeReadOnly,
  dataSaved,
  allLabels
}: any, ref) {
  console.log(entityAttributeList);

  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState(() => {
    return fields.reduce((acc: any, field: any) => {
      acc[field.name] = field.value || "";
      return acc;
    }, {});
  });

  const [errors, setErrors] = useState<any>({});
  const [validity, setValidity] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (entityAttributeList && labels) {
      populateFormData(entityAttributeList);
      setLoading(false);
    }
  }, [entityAttributeList, labels]);

  const populateFormData = (attributeExtensions: any) => {
    const updatedFormData = { ...formData };

    attributeExtensions.forEach((attribute: any) => {
      const matchingField = fields.find(
        (field: any) => field.attributeDefId === attribute.attributeDefId
      );

      if (matchingField) {
        updatedFormData[matchingField.name] =
          matchingField.dataType === "DateTime"
            ? dayjs(attribute.value)
            : attribute.value;
      }
    });

    setFormData(updatedFormData);

    attributeExtensions.forEach((attribute: any) => {
      const matchingField = fields.find(
        (field: any) => field.attributeDefId === attribute.attributeDefId
      );
      if (matchingField) {
        onFormDataChange({
          name: matchingField.name,
          value: updatedFormData[matchingField.name],
          attributeDefId: matchingField.attributeDefId,
          entityType: matchingField.entityType,
          dataType: matchingField.dataType,
        });
      }
    });
  };

  const handleInputChange = (name: any, value: any, attributeDefId: any, entityType: any) => {
    const updatedField = { name, value, attributeDefId, entityType };

    setFormData((prevData: any) => ({
      ...prevData,
      [name]: value,
    }));
    const isValid = validateField(name, value);
    setValidity((prevValidity) => ({
      ...prevValidity,
      [name]: isValid,
    }));
    onFormDataChange(updatedField);
  };
  const validateField = (name:any, value:any=null) => {
    console.log(name,value);
    
    const field = fields.find((field:any) => field.name === name);
    if (!field) return true;

    const { dataType, constraints, required } = field;
    if (required && (!value || value === '')) {
      setErrors((prevErrors:any) => ({ ...prevErrors, [name]: 'This field is required' }));
      return false;
    }else{
      setErrors({})
    }

    switch (dataType) {
      case "String":
        return typeof value === 'string' && value.trim() !== '';
      case "Number":
        const numberValue = Number(value);
        const minConstraint = constraints?.range?.min ? Number(constraints.range.min) : null;
        const maxConstraint = constraints?.range?.max ? Number(constraints.range.max) : null;

        if (isNaN(numberValue)) return false;
        if (minConstraint !== null && numberValue < minConstraint) return false;
        if (maxConstraint !== null && numberValue > maxConstraint) return false;
        return true;
      default:
        return true;
    }
  };


  const validateForm = () => {
    const allValid = fields.every((field: any) => {
      const value = formData[field.name];
      const isValid = validateField(field.name, value);
      setValidity((prevValidity) => ({ ...prevValidity, [field.name]: isValid }));
      return isValid;
    });
    return allValid ? "Valid" : "Invalid";
  };

  const renderField = (field: any) => {

    const { name, dataType, constraints, attributeDefId, entityType, required } = field;
    const fieldName = field.name;
    const labelObj = allLabels.find((lbl: any) => lbl.key === fieldName);
    const label = labelObj?.newLabel ? labelObj?.newLabel : labelObj?.defaultLabel;

    const isReadOnly = fieldWillBeReadOnly;

    switch (dataType) {
      case "String":
        if (constraints?.selection && constraints.selection.length > 0) {
          return (
            <FormControl fullWidth key={name}>
              <Autocomplete
                value={formData[name] || null}
                onChange={(event, newValue) =>
                  !isReadOnly && handleInputChange(name, newValue, attributeDefId, entityType)
                }
                options={constraints.selection} // Use the array directly
                getOptionLabel={(option) => option.toString()}
                readOnly={isReadOnly}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={`${label}${required ? ' *' : ''}`}
                    inputProps={{
                      ...params.inputProps,
                      readOnly: isReadOnly,
                    }}
                    style={{ cursor: isReadOnly ? 'not-allowed' : 'auto' }}
                  />
                )}
              />
            </FormControl>
          );
        }
        return (
          <TextField
            fullWidth
            key={name}
            label={`${label}${required ? ' *' : ''}`}
            value={formData[name]}
            className={isReadOnly ? "readonly" : ""}
            error={!!errors[name]}
            helperText={errors[name] || ""}
            onChange={(e) =>
              !isReadOnly && handleInputChange(name, e.target.value, attributeDefId, entityType)
            }
            onBlur={() => validateField(name, formData[name])}
            InputProps={{
              readOnly: isReadOnly,
            }}
          />
        );

      case "Number":
        const minConstraint = constraints?.range?.min !== null && constraints?.range?.min !== "null"
          ? Number(constraints?.range?.min)
          : null;
        const maxConstraint = constraints?.range?.max !== null && constraints?.range?.max !== "null"
          ? Number(constraints?.range?.max)
          : null;

        return (
          <>
            <TextField
              fullWidth
              key={name}
              label={`${label}${required ? ' *' : ''}`}
              value={formData[name] !== undefined ? formData[name] : ''}
              className={isReadOnly ? "readonly" : ""}
              error={!!errors[name]}
            helperText={errors[name] || ""}
              onChange={(e) => {
                const value = e.target.value;
                
                if (value === '') {
                  setErrorMessage('');
                  handleInputChange(name, null, attributeDefId, entityType);
                  return;
                }
                const numberValue = Number(value);
                handleInputChange(name, numberValue, attributeDefId, entityType);
              }}
              onBlur={() => {
                const currentValue = formData[name];
                validateField(name, formData[name])
                if (currentValue === '' || currentValue === null) {
                  setErrorMessage('');
                  return;
                }

                if (minConstraint !== null && maxConstraint !== null) {
                  if (currentValue < minConstraint || currentValue > maxConstraint) {
                    setErrorMessage(`Value must be between ${minConstraint} and ${maxConstraint}.`);
                  } else {
                    setErrorMessage('');
                  }
                } else if (minConstraint !== null && maxConstraint === null) {
                  if (currentValue < minConstraint) {
                    setErrorMessage(`Value must be greater than or equal to ${minConstraint}.`);
                  } else {
                    setErrorMessage('');
                  }
                } else if (minConstraint === null && maxConstraint !== null) {
                  if (currentValue > maxConstraint) {
                    setErrorMessage(`Value must be less than or equal to ${maxConstraint}.`);
                  } else {
                    setErrorMessage('');
                  }
                } else {
                  setErrorMessage('');
                }
              }}
              InputProps={{
                readOnly: isReadOnly,
                type: 'number',
                inputProps: {
                  min: minConstraint,
                  max: maxConstraint,
                },
              }}
            />
            {errorMessage && (
              <FormHelperText error>{errorMessage}</FormHelperText>
            )}
          </>
        );



      case "Date":
        let dateValue = formData[name] ? dayjs(formData[name]) : null;
        if (dateValue && !dateValue.isValid()) {
          dateValue = null;
        }

        const minDate = constraints?.dateRange?.min ? dayjs(constraints.dateRange.min) : null;
        const maxDate = constraints?.dateRange?.max ? dayjs(constraints.dateRange.max) : null;

        return (
          <LocalizationProvider dateAdapter={AdapterDayjs} key={name}>
            <DatePicker
              label={`${label}${required ? ' *' : ''}`}
              value={dateValue}
              sx={{ width: "100%" }}
              format={DATE_FORMAT}
              onChange={(newValue: any) =>
                !isReadOnly &&
                handleInputChange(
                  name,
                  newValue ? dayjs(newValue).toISOString() : null,
                  attributeDefId,
                  entityType
                )
              }
              minDate={minDate}
              maxDate={maxDate}
              slotProps={{
                textField: {
                  className: isReadOnly ? "readonly" : "",
                },
              }}
              readOnly={isReadOnly}
            />
          </LocalizationProvider>
        );

      case "DateTime":
        const rawDateValue = formData[name];
        let dateTimeValue = rawDateValue ? dayjs(rawDateValue) : null;

        if (dateTimeValue && !dateTimeValue.isValid()) {
          dateTimeValue = null;
        }

        const minDateTime = constraints?.dateTimeRange?.min ? dayjs(constraints.dateTimeRange.min) : null;
        const maxDateTime = constraints?.dateTimeRange?.max ? dayjs(constraints.dateTimeRange.max) : null;

        return (
          <LocalizationProvider dateAdapter={AdapterDayjs} key={name}>
            <DateTimePicker
              label={`${label}${required ? ' *' : ''}`}
              value={dateTimeValue}
              sx={{ width: "100%" }}
              format={DATETIME_FORMAT}
              onChange={(newValue: any) =>
                !isReadOnly &&
                handleInputChange(
                  name,
                  newValue ? dayjs(newValue).toISOString() : null,
                  attributeDefId,
                  entityType
                )
              }
              minDateTime={minDateTime}
              maxDateTime={maxDateTime}
              slotProps={{
                textField: {
                  className: isReadOnly ? "readonly" : "",
                },
              }}
              readOnly={isReadOnly}
            />
          </LocalizationProvider>
        );

      case "Boolean":
        return (
          <FormControlLabel
            control={
              <Checkbox
                checked={!!formData[name]}
                onChange={(e) =>
                  !isReadOnly && handleInputChange(name, e.target.checked, attributeDefId, entityType)
                }
                readOnly={isReadOnly}
              />
            }
            label={label}
            key={name}
          />
        );

      default:
        return null;
    }
  };

  useImperativeHandle(ref, () => ({
    validateForm,
  }));


  return (
    <>
      {loading ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
          }}
        >
          <CircularProgress />
        </div>
      ) : (
        <form>
          {fields.map((field: any) => (
            <Grid item xs={12} key={field.name} sx={{ marginTop: "8px" }} >
              {renderField(field)}
            </Grid>
          ))}
        </form>
      )}
    </>
  );
});

export default AttributeForm;
