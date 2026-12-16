import {
  Button,
  Divider,
  Grid,
  InputAdornment,
  Link,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { AccountCircle, Twitter, VpnKey } from "@mui/icons-material";
import { Field, Form, Formik } from "formik";
import { TextField } from "../../components/helpers/FormikFields";
import Discord from "~icons/mdi/discord";
import React, { Fragment, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { LoginValues } from "../../strapi-model";
import {
  apiUserInfoToStoreUserInfo,
  useAlertSnackbar,
  useQuery,
} from "../../utils";
import { useStrapi } from "../../utils/apiClient";
import { observer } from "mobx-react-lite";
import { useRootStore } from "../../stores/root";
import { IUserMetadata } from "../../stores/user";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import LinkNoDecoration from "../../components/styled/LinkNoDecoration";
import { getErrorId } from "../../utils/errors";
import SubmitButtonRow from "./SubmitButtonRow";

import ColumnGrid from "../../components/styled/ColumnGrid";

const Login: React.FC<unknown> = observer(() => {
  const theme = useTheme();
  const { t } = useTranslation();
  const query = useQuery();
  const navigate = useNavigate();
  const { postLoginLocal, getRedirectConnectLoginUrl, getUserMetadataMe } =
    useStrapi();
  const { showError } = useAlertSnackbar();
  const {
    decodedToken,
    user: { setToken, setUserInfo, setMetadata },
  } = useRootStore();

  useEffect(() => {
    if (query.get("error")) showError(query.get("error")!);
  }, [query, showError]);

  const matchMdUp = useMediaQuery(theme.breakpoints.up("md"));

  useEffect(() => {
    document.title = t("title:login");
  }, [t]);

  return (
    <Fragment>
      <TypographyHeader>{t("common:login")}</TypographyHeader>
      <ContainerContent maxWidth="md">
        <Formik
          initialValues={{
            identifier: (decodedToken?.identifier ?? "") as string,
            password: "",
          }}
          validate={(values) => {
            const errors: Partial<LoginValues> = {};
            if (!values.identifier) {
              errors.identifier = t("auth:error.required");
            }
            if (!values.password) {
              errors.password = t("auth:error.required");
            }
            return errors;
          }}
          onSubmit={async (values, { setErrors }) => {
            try {
              const data = await postLoginLocal(values);
              // jwtAuth.token = data.jwt;
              // jwtAuth.user = data.user;
              // jwtAuth.usermeta = await getUserMetadataMe(data.jwt);
              setToken(data.jwt);
              setUserInfo(apiUserInfoToStoreUserInfo(data.user));
              setMetadata((await getUserMetadataMe(data.jwt)) as IUserMetadata);
              // updateSekaiProfile(await getSekaiProfileMe(data.jwt));
              // updateSekaiCardTeam(await getSekaiCardTeamMe(data.jwt));
              void navigate("/user", { replace: true });
              // window.location.reload();
              localStorage.setItem(
                "lastUserCheck",
                String(new Date().getTime())
              );
            } catch (error: unknown) {
              // console.log(error.response.data);
              const errorId = getErrorId(error);
              if (errorId === "Auth.form.error.invalid")
                setErrors({
                  identifier: t("auth:login.error.invalid"),
                  password: t("auth:login.error.invalid"),
                });
              else if (errorId === "Auth.form.error.confirmed")
                setErrors({
                  identifier: t("auth:login.error.email_not_confirmed"),
                });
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
              <Grid
                container
                size={{ xs: 12, md: 6 }}
                sx={{
                  justifyContent: "center",
                }}
              >
                <Form>
                  <Field
                    component={TextField}
                    name="identifier"
                    type="text"
                    label={t("auth:login.label.identifier")}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <AccountCircle />
                          </InputAdornment>
                        ),
                      },
                    }}
                  ></Field>
                  <br />
                  <br />
                  <Field
                    component={TextField}
                    name="password"
                    type="password"
                    label={t("auth:login.label.password")}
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
                  <ColumnGrid container spacing={1}>
                    <Grid>
                      <LinkNoDecoration to="/user/forgot">
                        <Typography variant="caption" color="textPrimary">
                          {t("auth:forgot-password")}
                        </Typography>
                      </LinkNoDecoration>
                    </Grid>
                  </ColumnGrid>
                  <br />
                  <SubmitButtonRow
                    label={t("auth:common.loginButton")}
                    disabled={isSubmitting || !dirty || !isValid}
                    isSubmitting={isSubmitting}
                    onClick={submitForm}
                    spacing={1}
                  />
                </Form>
              </Grid>
              <Grid size={{ xs: 12, md: 1 }}>
                <Divider
                  orientation={matchMdUp ? "vertical" : "horizontal"}
                  style={{ margin: matchMdUp ? "0 1rem" : "1rem 0" }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <ColumnGrid
                  container
                  // alignItems="center"
                  spacing={1}
                >
                  <Grid>
                    <Typography>{t("auth:login.connect.desc")}</Typography>
                  </Grid>
                  <Grid>
                    <Button
                      component={Link}
                      href={getRedirectConnectLoginUrl("discord")}
                      // variant="contained"
                      startIcon={<Discord />}
                    >
                      {t("auth:login.connect.discord")}
                    </Button>
                  </Grid>
                  <Grid>
                    <Button
                      component={Link}
                      href={getRedirectConnectLoginUrl("twitter")}
                      // variant="contained"
                      startIcon={<Twitter />}
                    >
                      {t("auth:login.connect.twitter")}
                    </Button>
                  </Grid>
                </ColumnGrid>
              </Grid>
            </Grid>
          )}
        </Formik>
      </ContainerContent>
    </Fragment>
  );
});

export default Login;
