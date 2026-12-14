import { Grid, InputAdornment } from "@mui/material";
import { Email } from "@mui/icons-material";
import { Alert } from "@mui/material";
import { Field, Form, Formik } from "formik";
import { TextField } from "../../components/helpers/FormikFields";
import React, { Fragment, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAlertSnackbar } from "../../utils";
import { useStrapi } from "../../utils/apiClient";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import SubmitButtonRow from "./SubmitButtonRow";

const ResetPassword: React.FC<unknown> = () => {
  const { t } = useTranslation();
  const { postForgotPassword } = useStrapi();
  const { showError, showSuccess } = useAlertSnackbar();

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
            email: "",
          }}
          validate={(values) => {
            const errors: Partial<{ email: string }> = {};
            if (!values.email) {
              errors.email = t("auth:error.required");
            } else if (
              !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(values.email)
            ) {
              errors.email = t("auth:error.emailInvalid");
            }
            return errors;
          }}
          onSubmit={async (values) => {
            try {
              await postForgotPassword(values.email);
              showSuccess(t("auth:reset_password_email_sent"));
            } catch (error) {
              showError(t("auth:reset_password_wrong_email"));
            }
          }}
        >
          {({ submitForm, isSubmitting, dirty, isValid }) => (
            <Grid
              container
              sx={{
                justifyContent: "center",
              }}
            >
              <Form>
                <Field
                  component={TextField}
                  name="email"
                  type="email"
                  label={t("auth:signup.label.email")}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email />
                        </InputAdornment>
                      ),
                    },
                  }}
                ></Field>
                <br />
                <br />
                <SubmitButtonRow
                  label={t("auth:common.sendResetPasswordEmailButton")}
                  disabled={isSubmitting || !dirty || !isValid}
                  isSubmitting={isSubmitting}
                  onClick={submitForm}
                  spacing={1}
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
