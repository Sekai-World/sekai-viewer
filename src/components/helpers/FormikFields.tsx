import React from "react";
import FormControl, { FormControlProps } from "@mui/material/FormControl";
import FormHelperText, {
  FormHelperTextProps,
} from "@mui/material/FormHelperText";
import InputLabel, { InputLabelProps } from "@mui/material/InputLabel";
import MuiSelect, { SelectProps as MuiSelectProps } from "@mui/material/Select";
import MuiTextField, {
  TextFieldProps as MuiTextFieldProps,
} from "@mui/material/TextField";
import { FieldProps, getIn } from "formik";

// Formik bindings for MUI inputs, used as <Field component={...}>. They
// copy the behaviour of formik-mui 5.0.0-alpha: an error shows once the
// field is touched, inputs are disabled while the form submits, and blur
// marks the field touched.

export type TextFieldProps = FieldProps &
  Omit<MuiTextFieldProps, "name" | "value" | "error">;

export function TextField({
  children,
  disabled,
  field: { onBlur: fieldOnBlur, ...field },
  form: { isSubmitting, touched, errors },
  onBlur,
  helperText,
  ...props
}: TextFieldProps) {
  const fieldError = getIn(errors, field.name);
  const showError = getIn(touched, field.name) && !!fieldError;
  return (
    <MuiTextField
      error={showError}
      helperText={showError ? fieldError : helperText}
      disabled={disabled ?? isSubmitting}
      onBlur={onBlur ?? ((event) => fieldOnBlur(event ?? field.name))}
      {...field}
      {...props}
    >
      {children}
    </MuiTextField>
  );
}

export type SelectProps = FieldProps &
  Omit<MuiSelectProps, "name" | "value"> & {
    formControl?: FormControlProps;
    inputLabel?: InputLabelProps;
    formHelperText?: FormHelperTextProps;
  };

export function Select({
  formControl,
  inputLabel,
  formHelperText,
  disabled,
  field: { onBlur: _onBlur, onChange: fieldOnChange, ...field },
  form: { isSubmitting, touched, errors, setFieldTouched, setFieldValue },
  onClose,
  ...props
}: SelectProps) {
  const fieldError = getIn(errors, field.name);
  const showError = getIn(touched, field.name) && !!fieldError;
  const isDisabled = disabled ?? isSubmitting;
  const { children: helperChildren, ...helperProps } = formHelperText || {};

  return (
    <FormControl disabled={isDisabled} error={showError} {...formControl}>
      <InputLabel id={props.labelId} {...inputLabel}>
        {props.label}
      </InputLabel>
      <MuiSelect
        // MUI reports blur on its own; touched is set when the menu closes.
        onBlur={() => {}}
        onChange={fieldOnChange}
        onClose={
          onClose ??
          (async (event) => {
            const { dataset } = event.target as HTMLElement;
            if (dataset?.value) {
              await setFieldValue(field.name, dataset.value, false);
            }
            void setFieldTouched(field.name, true, true);
          })
        }
        {...field}
        {...props}
      />
      {(showError || helperChildren) && (
        <FormHelperText {...helperProps}>
          {showError ? fieldError : helperChildren}
        </FormHelperText>
      )}
    </FormControl>
  );
}
