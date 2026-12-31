function configureApp(config, standalone = process.env.HERDR_STANDALONE_APK === "1") {
  if (!standalone) return config;
  return {
    ...config,
    scheme: "herdrmobile-standalone",
    android: {
      ...config.android,
      package: "dev.juanibiapina.herdrmobile.standalone",
    },
    updates: {
      ...config.updates,
      enabled: false,
    },
  };
}

module.exports = ({ config }) => configureApp(config);
module.exports.configureApp = configureApp;
