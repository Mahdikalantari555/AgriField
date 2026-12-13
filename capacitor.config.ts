import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.agrifield.app",
  appName: "AgriField",
  webDir: "dist",
  android: {
    allowMixedContent: false
  }
};

export default config;
