import { readFile } from "node:fs/promises";
import { writeFile } from "node:fs/promises";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
let manifest;

try {
  manifest = await readFile(manifestPath, "utf8");
} catch (error) {
  throw new Error(`Android manifest not found at ${manifestPath}. Run "npx cap add android" first.`, { cause: error });
}

if (!/<manifest\\b/.test(manifest) || !/<application\\b/.test(manifest)) {
  throw new Error("Generated Android manifest has an unexpected structure; refusing to modify it.");
}

if (!/xmlns:tools=/.test(manifest)) {
  manifest = manifest.replace(/<manifest\\b/, '<manifest xmlns:tools="http://schemas.android.com/tools"');
}

// Keep the Android app fully offline, including permissions merged from plugins.
const internetPermission = /<uses-permission\\b(?=[^>]*android:name=["']android\\.permission\\.INTERNET["'])[^>]*\\/?\\s*>/g;
manifest = manifest.replace(internetPermission, "");
const removeInternetPermission = '    <uses-permission android:name="android.permission.INTERNET" tools:node="remove" />';

if (!/android\\.permission\\.INTERNET["'][^>]*tools:node=["']remove/.test(manifest)) {
  manifest = manifest.replace(/(<application\\b)/, `${removeInternetPermission}\\n    $1`);
}

// Capacitor's Geolocation plugin does not add runtime location permissions
// to the host app manifest. Declare both so Android can grant precise or
// approximate location according to the user's choice.
const locationPermissions = [
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION"
];
for (const permission of locationPermissions) {
  const declaration = `    <uses-permission android:name="${permission}" />`;
  if (!manifest.includes(`android:name="${permission}"`)) {
    manifest = manifest.replace(/(<application\\b)/, `${declaration}\\n    $1`);
  }
}

await writeFile(manifestPath, manifest);
console.log("Android manifest configured: INTERNET removed; coarse and fine location enabled.");
