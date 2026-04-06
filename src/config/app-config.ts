import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "Lumos",
  version: packageJson.version,
  copyright: `© ${currentYear}, Lumos Technologies.`,
  meta: {
    title: "Lumos — Intelligent portfolio intelligence",
    description:
      "Lumos helps you monitor and rebalance your investments with AI-assisted insights, risk diagnostics, and a clear view of your portfolio.",
  },
};
