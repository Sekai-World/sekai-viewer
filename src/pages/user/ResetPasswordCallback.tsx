import { Grid, InputAdornment } from "@mui/material";
import { Alert } from "@mui/material";
import { Field, Form, Formik } from "formik";
import { TextField } from "../../components/helpers/FormikFields";
import React, { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useAlertSnackbar, useQuery } from "../../utils";
import { useStrapi } from "../../utils/apiClient";
import PasswordStrengthBar from "react-password-strength-bar";
import { VpnKey } from "@mui/icons-material";
import { useNavigate } from "react-router";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import SubmitButtonRow from "./SubmitButtonRow";

const ResetPassword: React.FC<unknown> = () => {
  const { t } = useTranslation();
  const { postResetPassword } = useStrapi();
  const query = useQuery();
  const navigate = useNavigate();
  const { showError } = useAlertSnackbar();

  // const [isSucceed, setIsSucceed] = useState(false);
  const [passwordScore, setPasswordScore] = useState(0);

  useEffect(() => {
    document.title = t("title:reset_password");
  }, [t]);

  return (
    <Fragment>
      <TypographyHeader>{t("common:reset_password")}</TypographyHeader>
      <Alert
        severity="warning"
        sx={(theme) => ({ margin: theme.spacing(1, 0) })}
      >
        {t("auth:reset_password_no_provider")}
      </Alert>
      <ContainerContent maxWidth="md">
        <Formik
          initialValues={{
            code: query.get("code") || "",
            password: "",
            confirmPassword: "",
          }}
          validate={(values) => {
            const errors: Partial<{
              code: string;
              password: string;
              confirmPassword: string;
            }> = {};

            if (!values.password) {
              errors.password = t("auth:error.required");
            } else if (values.password.length < 6) {
              errors.password = t("auth:error.passwordTooShort");
            } else if (passwordScore < 3) {
              errors.password = t("auth:error.passwordStrength");
            }
            if (!values.confirmPassword) {
              errors.confirmPassword = t("auth:error.required");
            } else if (values.confirmPassword !== values.password) {
              errors.confirmPassword = t("auth:error.confirmPasswordMismatch");
            }

            return errors;
          }}
          onSubmit={async (values) => {
            try {
              await postResetPassword(
                values.code,
                values.password,
                values.confirmPassword
              );
              // setIsSucceed(true);
              void navigate("/user/login", { replace: true });
            } catch (error) {
              showError(t("auth:reset_password_wrong_email"));
            }
          }}
        >
          {({ submitForm, isSubmitting, values, dirty, isValid }) => (
            <Grid
              container
              sx={{
                justifyContent: "center",
              }}
            >
              <Form>
                <Field
                  component={TextField}
                  name="password"
                  type="password"
                  label={t("auth:signup.label.password")}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <VpnKey />
                        </InputAdornment>
                      ),
                    },
                  }}
                ></Field>
                <br />
                <PasswordStrengthBar
                  password={values.password}
                  minLength={6}
                  onChangeScore={(score) => setPasswordScore(score)}
                  scoreWords={[
                    t("auth:password.too_weak"),
                    t("auth:password.weak"),
                    t("auth:password.okay"),
                    t("auth:password.good"),
                    t("auth:password.strong"),
                  ]}
                  shortScoreWord={t("auth:password.too_short")}
                />
                <br />
                <Field
                  component={TextField}
                  name="confirmPassword"
                  type="password"
                  label={t("auth:signup.label.confirm_password")}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <VpnKey />
                        </InputAdornment>
                      ),
                    },
                  }}
                ></Field>
                <br />
                <br />
                <SubmitButtonRow
                  label={t("auth:common.sendResetPasswordButton")}
                  disabled={isSubmitting || !dirty || !isValid}
                  isSubmitting={isSubmitting}
                  onClick={submitForm}
                />
              </Form>
            </Grid>
          )}
        </Formik>
      </ContainerContent>
    </Fragment>
  );
};

export default ResetPassword;
